const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner } = require("../middleware.js");
const availabilityController = require("../controllers/availability.js");

// Public API - Get availability for calendar display
router.get("/calendar", wrapAsync(availabilityController.getAvailability));

// Public API - Calculate price for dates
router.get("/price", wrapAsync(availabilityController.calculatePrice));

// Host-only routes - Availability Management Page
router.get("/manage", isLoggedIn, isOwner, wrapAsync(availabilityController.renderAvailabilityManager));

// Blocked Dates
router.post("/blocked", isLoggedIn, isOwner, wrapAsync(availabilityController.addBlockedDate));
router.delete("/blocked/:blockedId", isLoggedIn, isOwner, wrapAsync(availabilityController.removeBlockedDate));

// Pricing Rules
router.post("/pricing", isLoggedIn, isOwner, wrapAsync(availabilityController.addPricingRule));
router.delete("/pricing/:ruleId", isLoggedIn, isOwner, wrapAsync(availabilityController.removePricingRule));

// Minimum Stay Rules
router.post("/min-stay", isLoggedIn, isOwner, wrapAsync(availabilityController.addMinStayRule));
router.delete("/min-stay/:ruleId", isLoggedIn, isOwner, wrapAsync(availabilityController.removeMinStayRule));

// General Settings
router.post("/settings", isLoggedIn, isOwner, wrapAsync(availabilityController.updateSettings));

module.exports = router;