const Listing = require("../models/listing");
const { cloudinary, useCloudinary } = require("../cloudConfig.js");
const Wishlist = require("../models/wishlist");
const { Country, City } = require("country-state-city");

const ALL_COUNTRIES = Country.getAllCountries().map((c) => ({
    isoCode: c.isoCode,
    name: c.name
}));

const countryByName = new Map(ALL_COUNTRIES.map((c) => [c.name.toLowerCase(), c]));
const countryByIso = new Map(ALL_COUNTRIES.map((c) => [c.isoCode.toLowerCase(), c]));
const citiesCache = new Map();

function getCitiesForCountry(isoCode) {
    if (citiesCache.has(isoCode)) return citiesCache.get(isoCode);
    const seen = new Set();
    const list = [];
    for (const city of City.getCitiesOfCountry(isoCode) || []) {
        const key = city.name.toLowerCase();
        if (!seen.has(key)) {
            seen.add(key);
            list.push(city.name);
        }
    }
    list.sort((a, b) => a.localeCompare(b));
    citiesCache.set(isoCode, list);
    return list;
}

// Geo API: Searchable Countries
module.exports.getCountries = (req, res) => {
    const q = (req.query.q || "").trim().toLowerCase();
    let results = ALL_COUNTRIES;
    if (q) {
        const starts = [];
        const contains = [];
        for (const c of ALL_COUNTRIES) {
            const nameL = c.name.toLowerCase();
            const isoL = c.isoCode.toLowerCase();
            if (nameL.startsWith(q) || isoL.startsWith(q)) starts.push(c);
            else if (nameL.includes(q)) contains.push(c);
        }
        results = [...starts, ...contains];
    }
    res.json({ countries: results.slice(0, 60), total: results.length });
};

// Geo API: Dynamic Dependent Cities for Selected Country
module.exports.getCities = (req, res) => {
    const rawCountry = (req.query.country || "").trim().toLowerCase();
    if (!rawCountry) return res.json({ cities: [], total: 0 });
    const countryObj = countryByIso.get(rawCountry) || countryByName.get(rawCountry);
    if (!countryObj) return res.json({ cities: [], total: 0 });

    const allCities = getCitiesForCountry(countryObj.isoCode);
    const q = (req.query.q || "").trim().toLowerCase();
    let results = allCities;
    if (q) {
        const starts = [];
        const contains = [];
        for (const name of allCities) {
            const lower = name.toLowerCase();
            if (lower.startsWith(q)) starts.push(name);
            else if (lower.includes(q)) contains.push(name);
        }
        results = [...starts, ...contains];
    }
    res.json({ country: countryObj.name, isoCode: countryObj.isoCode, cities: results.slice(0, 80), total: results.length });
};

async function uploadFile(file) {
    const localImage = { url: `/uploads/${file.filename}`, filename: file.filename };
    if (!useCloudinary) return localImage;

    try {
        const result = await cloudinary.uploader.upload(file.path, {
            folder: "homebound_DEV",
            resource_type: "image"
        });
        return { url: result.secure_url, filename: result.public_id };
    } catch (error) {
        console.warn("Cloudinary upload failed; using local image storage instead.", error.message);
        return localImage;
    }
}

function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// 1. Index Route with Search, Category, Price Range, Sorting & Pagination
module.exports.index = async (req, res) => {
    const { category, q, minPrice, maxPrice, sort, page } = req.query;
    let filter = {};

    // Category Filter
    if (category) {
        filter.category = category.toLowerCase();
    }

    // Search Filter (Title, Location, Country)
    if (q && q.trim()) {
        const safeRegex = new RegExp(escapeRegex(q.trim()), "i");
        filter.$or = [
            { title: safeRegex },
            { location: safeRegex },
            { country: safeRegex }
        ];
    }

    // Price Range Filter
    const parsedMin = minPrice !== undefined && minPrice !== "" ? Number(minPrice) : null;
    const parsedMax = maxPrice !== undefined && maxPrice !== "" ? Number(maxPrice) : null;
    if ((parsedMin !== null && !Number.isNaN(parsedMin) && parsedMin >= 0) ||
        (parsedMax !== null && !Number.isNaN(parsedMax) && parsedMax >= 0)) {
        filter.price = {};
        if (parsedMin !== null && !Number.isNaN(parsedMin) && parsedMin >= 0) {
            filter.price.$gte = parsedMin;
        }
        if (parsedMax !== null && !Number.isNaN(parsedMax) && parsedMax >= 0) {
            filter.price.$lte = parsedMax;
        }
    }

    // Sort Order
    let sortOption = { _id: -1 }; // newest first
    if (sort === "price_asc") sortOption = { price: 1 };
    else if (sort === "price_desc") sortOption = { price: -1 };

    const totalCount = await Listing.countDocuments(filter);

    const allListings = await Listing.find(filter)
        .populate({ path: "reviews", select: "rating" })
        .sort(sortOption)
        .lean();

    const totalPages = 1;
    const safePage = 1;

    // Compute rating summary & wishlist status
    let wishlistIds = new Set();
    if (req.user) {
        const userWishlist = await Wishlist.find({ user: req.user._id }).select("listing").lean();
        wishlistIds = new Set(userWishlist.map(w => w.listing.toString()));
    }

    allListings.forEach(listing => {
        const reviews = listing.reviews || [];
        listing.reviewsCount = reviews.length;
        listing.avgRating = reviews.length > 0
            ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
            : null;
        listing.inWishlist = wishlistIds.has(listing._id.toString());
    });

    if (sort === "rating") {
        allListings.sort((a, b) => (parseFloat(b.avgRating) || 0) - (parseFloat(a.avgRating) || 0));
    }

    res.render("listings/index.ejs", {
        allListings,
        totalCount,
        currentPage: safePage,
        totalPages,
        activeCategory: category || "",
        searchQuery: q || "",
        minPrice: minPrice || "",
        maxPrice: maxPrice || "",
        activeSort: sort || "newest"
    });
};

// 2. Render New Form
module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

// 3. Show Listing
module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    // Check wishlist status
    let inWishlist = false;
    if (req.user) {
        const wishlistItem = await Wishlist.findOne({ user: req.user._id, listing: id });
        inWishlist = !!wishlistItem;
    }

    res.render("listings/show.ejs", { listing, inWishlist });
};

async function uploadSectionFiles(files, section) {
    if (!files || !files.length) return [];
    const uploaded = await Promise.all(files.map(uploadFile));
    return uploaded.map((img) => ({ ...img, section }));
}

// 4. Create Listing Controller
module.exports.createListing = async (req, res) => {
    // Sanitize listing data to only allow fields we want
    const { title, description, location, country, price, category, placeType, amenities } = req.body.listing;

    const rawCoverFiles = (req.files && (req.files['listing[coverImage]'] || req.files['listing[image]'])) || [];
    if (!rawCoverFiles.length) {
        req.flash("error", "Please upload at least one Cover Image.");
        return res.redirect("/listings/new");
    }

    // Reorder cover files so the chosen primary cover image is stored first
    const coverFiles = [...rawCoverFiles];
    const requestedPrimary = parseInt(req.body.primaryCoverIndex, 10);
    if (!Number.isNaN(requestedPrimary) && requestedPrimary > 0 && requestedPrimary < coverFiles.length) {
        const [primaryFile] = coverFiles.splice(requestedPrimary, 1);
        coverFiles.unshift(primaryFile);
    }

    // Normalize amenities into a clean string array
    const normalizedAmenities = amenities
        ? (Array.isArray(amenities) ? amenities : [amenities])
            .map((item) => String(item).trim())
            .filter(Boolean)
        : [];

    const validPlaceTypes = ["entire_place", "private_room", "shared_room"];
    const safePlaceType = validPlaceTypes.includes(placeType) ? placeType : "entire_place";

    const newListing = new Listing({
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        country: country.trim(),
        price: Number(price),
        category,
        placeType: safePlaceType,
        amenities: normalizedAmenities
    });

    newListing.owner = req.user._id;

    // Upload Property Photos by Section (Cover required; Kitchen, Bathroom, Bedroom, Others optional, 1-10 each)
    const [coverUploaded, kitchenUploaded, bathroomUploaded, bedroomUploaded, otherUploaded] = await Promise.all([
        uploadSectionFiles(coverFiles, "Cover"),
        uploadSectionFiles(req.files?.['listing[kitchenImages]'], "Kitchen"),
        uploadSectionFiles(req.files?.['listing[bathroomImages]'], "Bathroom"),
        uploadSectionFiles(req.files?.['listing[bedroomImages]'], "Bedroom"),
        uploadSectionFiles(req.files?.['listing[otherImages]'], "Others")
    ]);

    newListing.images = [
        ...coverUploaded,
        ...kitchenUploaded,
        ...bathroomUploaded,
        ...bedroomUploaded,
        ...otherUploaded
    ];
    newListing.image = newListing.images[0];

    // Handle Owner Payment QR Code Upload (Multer req.files)
    if (req.files && req.files['listing[qrCode]']) {
        newListing.qrCode = await uploadFile(req.files['listing[qrCode]'][0]);
    }

    // Dynamic Location Search using OpenStreetMap Geocoding
    try {
        let locationQuery = encodeURIComponent(`${location}, ${country || ''}`);

        let geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${locationQuery}`, {
            headers: { 'User-Agent': 'HomeBoundApp/1.0' }
        });
        let geoData = await geoRes.json();

        if (geoData && geoData.length > 0) {
            let lat = parseFloat(geoData[0].lat);
            let lon = parseFloat(geoData[0].lon);

            newListing.geometry = {
                type: "Point",
                coordinates: [lon, lat]
            };
        } else {
            // Default Kolkata Coordinates
            newListing.geometry = {
                type: "Point",
                coordinates: [88.3639, 22.5726]
            };
        }
    } catch (err) {
        console.log("Geocoding Error:", err);
        newListing.geometry = {
            type: "Point",
            coordinates: [88.3639, 22.5726]
        };
    }

    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

// 5. Render Edit Form
module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image ? listing.image.url : "";
    if (originalImageUrl) {
        originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
    }

    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

// 6. Update Listing Controller
module.exports.updateListing = async (req, res) => {
    let { id } = req.params;

    let listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing does not exist!");
        return res.redirect("/listings");
    }

    // Safely assign text fields
    const { title, description, location, country, price, category } = req.body.listing;
    const locationChanged = (location && location !== listing.location) || (country && country !== listing.country);
    if (title) listing.title = title;
    if (description) listing.description = description;
    if (location) listing.location = location;
    if (country) listing.country = country;
    if (price !== undefined && price !== "") listing.price = price;
    if (category) listing.category = category;

    const removeImages = req.body.removeImages
        ? (Array.isArray(req.body.removeImages) ? req.body.removeImages : [req.body.removeImages])
        : [];
    let galleryImages = listing.images && listing.images.length
        ? [...listing.images]
        : (listing.image && listing.image.url ? [listing.image] : []);
    galleryImages = galleryImages.filter((image) => !removeImages.includes(image.url));

    // Fetch NEW Coordinates only if Location/Country was updated
    if (locationChanged) {
        try {
            let locationQuery = encodeURIComponent(`${listing.location}, ${listing.country || ''}`);
            let geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${locationQuery}`, {
                headers: { 'User-Agent': 'HomeBoundApp/1.0' }
            });
            let geoData = await geoRes.json();

            if (geoData && geoData.length > 0) {
                let lat = parseFloat(geoData[0].lat);
                let lon = parseFloat(geoData[0].lon);

                listing.geometry = {
                    type: "Point",
                    coordinates: [lon, lat]
                };
            }
        } catch (err) {
            console.log("Geocoding Update Error:", err);
        }
    }

    // Add new Cover images (1-10) at the front when uploaded
    if (req.files && req.files['listing[coverImage]']?.length) {
        const coverUploads = await uploadSectionFiles(req.files['listing[coverImage]'], "Cover");
        galleryImages = [...coverUploads, ...galleryImages];
    }

    // Append optional Kitchen, Bathroom, Bedroom, Others, or legacy extra images
    const [kitchenUploads, bathroomUploads, bedroomUploads, otherUploads, legacyUploads] = await Promise.all([
        uploadSectionFiles(req.files?.['listing[kitchenImages]'], "Kitchen"),
        uploadSectionFiles(req.files?.['listing[bathroomImages]'], "Bathroom"),
        uploadSectionFiles(req.files?.['listing[bedroomImages]'], "Bedroom"),
        uploadSectionFiles(req.files?.['listing[otherImages]'], "Others"),
        uploadSectionFiles(req.files?.['listing[image]'], "Others")
    ]);

    galleryImages.push(...kitchenUploads, ...bathroomUploads, ...bedroomUploads, ...otherUploads, ...legacyUploads);

    listing.images = galleryImages;
    listing.image = galleryImages[0] || { url: "", filename: "" };

    // Update QR Code Image if uploaded
    if (req.files && req.files['listing[qrCode]']) {
        listing.qrCode = await uploadFile(req.files['listing[qrCode]'][0]);
    }

    await listing.save();

    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

// 7. Destroy Listing
module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    return res.redirect("/listings");
};
