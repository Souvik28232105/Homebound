const express = require("express");
const router = express.Router();
const Booking = require("../models/booking");
const ExpressError = require("../utils/ExpressError");
const wrapAsync = require("../utils/wrapAsync");
const { isLoggedIn, validateObjectId } = require("../middleware");

// Show Guest's Trips / Bookings
router.get("/", isLoggedIn, wrapAsync(async (req, res) => {
    const bookings = await Booking.find({ user: req.user._id })
        .populate({
            path: "listing",
            select: "title image location country price owner",
            populate: { path: "owner", select: "username" }
        })
        .sort({ checkIn: -1 })
        .lean();

    const now = new Date();
    const upcoming = [];
    const pastOrCancelled = [];

    bookings.forEach(b => {
        if (b.status === "cancelled" || new Date(b.checkOut) < now) {
            pastOrCancelled.push(b);
        } else {
            upcoming.push(b);
        }
    });

    res.render("bookings/index.ejs", { upcoming, pastOrCancelled });
}));

// Cancel Booking (Guest or Host)
router.patch("/:bookingId/cancel", isLoggedIn, validateObjectId("bookingId"), wrapAsync(async (req, res) => {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId).populate("listing", "owner title");

    if (!booking) {
        throw new ExpressError(404, "Booking not found!");
    }

    const isGuest = booking.user.equals(req.user._id);
    const isHost = booking.listing && booking.listing.owner && booking.listing.owner.equals(req.user._id);

    if (!isGuest && !isHost) {
        throw new ExpressError(403, "You are not authorized to cancel this booking.");
    }

    if (booking.status === "cancelled") {
        req.flash("error", "This booking is already cancelled.");
        return res.redirect(isHost && !isGuest ? `/dashboard/bookings/${bookingId}` : "/bookings");
    }

    booking.status = "cancelled";
    booking.cancelledAt = new Date();
    await booking.save();

    req.flash("success", "Booking cancelled successfully.");
    res.redirect(isHost && !isGuest ? `/dashboard/bookings/${bookingId}` : "/bookings");
}));

module.exports = router;
