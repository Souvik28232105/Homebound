const Listing = require("../models/listing");
const { cloudinary, useCloudinary } = require("../cloudConfig.js");
const Wishlist = require("../models/wishlist");

async function uploadFile(file) {
    const localImage = { url: `/uploads/${file.filename}`, filename: file.filename };
    if (!useCloudinary) return localImage;

    try {
        return await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                { folder: "homebound_DEV", resource_type: "image" },
                (error, result) => {
                    if (error) return reject(error);
                    resolve({ url: result.secure_url, filename: result.public_id });
                }
            );
            stream.end(file.buffer);
        });
    } catch (error) {
        console.warn("Cloudinary upload failed; using local image storage instead.", error.message);
        return localImage;
    }
}

// 1. Index Route with Search & Category Filter
module.exports.index = async (req, res) => {
    const { category, q } = req.query; // q = search query
    let filter = {};

    // Category Filter
    if (category) {
        filter.category = category.toLowerCase();
    }

    // Search Filter (Title, Location, Country)
    if (q) {
        filter.$or = [
            { title: { $regex: q, $options: "i" } },
            { location: { $regex: q, $options: "i" } },
            { country: { $regex: q, $options: "i" } }
        ];
    }

    const allListings = await Listing.find(filter);

    // Add wishlist status for each listing if user is logged in
    if (req.user) {
        const userWishlist = await Wishlist.find({ user: req.user._id }).select('listing');
        const wishlistIds = new Set(userWishlist.map(w => w.listing.toString()));
        allListings.forEach(listing => {
            listing.inWishlist = wishlistIds.has(listing._id.toString());
        });
    }

    res.render("listings/index.ejs", {
        allListings,
        activeCategory: category,
        searchQuery: q || ""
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

// 4. Create Listing Controller
module.exports.createListing = async (req, res) => {
    // Sanitize listing data to only allow fields we want
    const { title, description, location, country, price, category } = req.body.listing;

    const newListing = new Listing({
        title,
        description,
        location,
        country,
        price,
        category
    });

    newListing.owner = req.user._id;

    // Handle Property Image Upload (Multer req.files)
    if (req.files && req.files['listing[image]']) {
        newListing.images = await Promise.all(req.files['listing[image]'].map(uploadFile));
        newListing.image = newListing.images[0];
    }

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

    // Fetch NEW Coordinates if Location/Country was updated
    if (location || country) {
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

    // Replace only the cover photo when the owner selects a new cover.
    if (req.files && req.files['listing[coverImage]']) {
        const coverImage = await uploadFile(req.files['listing[coverImage]'][0]);
        if (galleryImages.length > 0) galleryImages[0] = coverImage;
        else galleryImages.unshift(coverImage);
    }

    // Add selected photos to the existing gallery.
    if (req.files && req.files['listing[image]']) {
        const additionalImages = await Promise.all(req.files['listing[image]'].map(uploadFile));
        galleryImages.push(...additionalImages);
    }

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
    let deleteListing = await Listing.findByIdAndDelete(id);
    console.log(deleteListing);
    req.flash("success", "Listing Deleted!");
    return res.redirect("/listings");
};
