const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn } = require("../middleware.js");
const dashboardController = require("../controllers/dashboard.js");

// Main Dashboard
router.get("/dashboard", isLoggedIn, wrapAsync(dashboardController.showDashboard));

// Host Listings
router.get("/dashboard/listings", isLoggedIn, wrapAsync(dashboardController.showHostListings));

// Booking Details
router.get("/dashboard/bookings/:bookingId", isLoggedIn, wrapAsync(dashboardController.showBookingDetails));

module.exports = router;