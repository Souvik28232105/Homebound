const Wishlist = require("../models/wishlist");
const Listing = require("../models/listing");
const ExpressError = require("../utils/ExpressError.js");

// 1. Toggle Wishlist (Add/Remove)
module.exports.toggleWishlist = async (req, res) => {
    const { id } = req.params;
    const userId = req.user._id;

    const listing = await Listing.findById(id);
    if (!listing) {
        throw new ExpressError(404, "Listing not found!");
    }

    // Check if already in wishlist
    const existingWishlist = await Wishlist.findOne({ user: userId, listing: id });

    if (existingWishlist) {
        // Remove from wishlist
        await Wishlist.findByIdAndDelete(existingWishlist._id);
        req.flash("success", "Removed from wishlist!");
    } else {
        // Add to wishlist
        const newWishlist = new Wishlist({ user: userId, listing: id });
        await newWishlist.save();
        req.flash("success", "Added to wishlist!");
    }

    res.redirect(`/listings/${id}`);
};

// 2. Show User's Wishlist
module.exports.showWishlist = async (req, res) => {
    const userId = req.user._id;

    const wishlistItems = await Wishlist.find({ user: userId })
        .populate({
            path: "listing",
            populate: {
                path: "owner",
            }
        })
        .sort({ createdAt: -1 });

    // Filter out any deleted listings
    const validItems = wishlistItems.filter(item => item.listing !== null);

    res.render("wishlist/index.ejs", { wishlistItems: validItems });
};

// 3. Check if listing is in wishlist (for AJAX)
module.exports.checkWishlist = async (req, res) => {
    const { id } = req.params;
    const userId = req.user._id;

    const wishlistItem = await Wishlist.findOne({ user: userId, listing: id });
    res.json({ inWishlist: !!wishlistItem });
};