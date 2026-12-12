const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn } = require("../middleware.js");
const wishlistController = require("../controllers/wishlist.js");

// Toggle wishlist (add/remove)
router.post("/listings/:id/wishlist", isLoggedIn, wrapAsync(wishlistController.toggleWishlist));

// Show user's wishlist
router.get("/wishlist", isLoggedIn, wrapAsync(wishlistController.showWishlist));

// Check if listing is in wishlist (AJAX)
router.get("/listings/:id/wishlist/check", isLoggedIn, wrapAsync(wishlistController.checkWishlist));

module.exports = router;