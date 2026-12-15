const express = require("express");
const router = express.Router({ mergeParams: true });
const Listing = require("../models/listing");
const Booking = require("../models/booking");
const Availability = require("../models/availability");
const { isLoggedIn } = require("../middleware");

// Create Booking Route (Always 18% GST Included)
router.post("/", isLoggedIn, async (req, res) => {
    try {
        const { id } = req.params;
        const bookingInput = req.body && req.body.booking ? req.body.booking : {};
        const { checkIn, checkOut, guests } = bookingInput;

        const listing = await Listing.findById(id);
        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        if (listing.owner && listing.owner.equals(req.user._id)) {
            req.flash("error", "You cannot book your own listing.");
            return res.redirect(`/listings/${id}`);
        }

        if (!checkIn || !checkOut) {
            req.flash("error", "Please select both check-in and checkout dates.");
            return res.redirect(`/listings/${id}`);
        }

        // 1. Calculate duration (Number of nights)
        const startDate = new Date(checkIn);
        const endDate = new Date(checkOut);
        if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
            req.flash("error", "Invalid check-in or checkout date.");
            return res.redirect(`/listings/${id}`);
        }

        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        if (startDate < today) {
            req.flash("error", "Check-in date cannot be in the past.");
            return res.redirect(`/listings/${id}`);
        }

        const timeDiff = endDate.getTime() - startDate.getTime();
        const nights = Math.ceil(timeDiff / (1000 * 3600 * 24));

        if (nights <= 0) {
            req.flash("error", "Checkout date must be after Check-in date!");
            return res.redirect(`/listings/${id}`);
        }

        const guestCount = Math.max(1, Math.min(10, Number(guests) || 1));

        // 2. Check existing confirmed bookings for overlapping dates
        const overlappingBooking = await Booking.findOne({
            listing: id,
            status: { $ne: "cancelled" },
            checkIn: { $lt: endDate },
            checkOut: { $gt: startDate }
        });

        if (overlappingBooking) {
            req.flash("error", "Those dates are already booked. Please choose different dates.");
            return res.redirect(`/listings/${id}`);
        }

        // 3. Check Availability rules (advance window, blocked dates, min stay, pricing rules)
        const availability = await Availability.findOne({ listing: id });
        if (availability) {
            const daysAhead = Math.floor((startDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
            if (availability.minAdvanceBookingDays > 0 && daysAhead < availability.minAdvanceBookingDays) {
                req.flash("error", `Bookings require at least ${availability.minAdvanceBookingDays} day(s) advance notice.`);
                return res.redirect(`/listings/${id}`);
            }
            if (availability.maxAdvanceBookingDays > 0 && daysAhead > availability.maxAdvanceBookingDays) {
                req.flash("error", `Bookings can only be made up to ${availability.maxAdvanceBookingDays} day(s) in advance.`);
                return res.redirect(`/listings/${id}`);
            }
        }

        if (availability?.blockedDates?.length) {
            const isBlocked = availability.blockedDates.some(b => {
                const bStart = new Date(b.startDate);
                const bEnd = new Date(b.endDate);
                return startDate <= bEnd && endDate >= bStart;
            });
            if (isBlocked) {
                req.flash("error", "Selected dates include unavailable/blocked dates. Please choose different dates.");
                return res.redirect(`/listings/${id}`);
            }
        }

        let basePrice = listing.price * nights;
        let totalAdjustments = 0;

        if (availability?.pricingRules?.length) {
            const checkInDay = startDate.getDay();
            for (const rule of availability.pricingRules) {
                if (!rule.isActive) continue;
                const ruleStart = new Date(rule.startDate);
                const ruleEnd = new Date(rule.endDate);
                if (startDate <= ruleEnd && endDate >= ruleStart) {
                    if (rule.daysOfWeek.length === 0 || rule.daysOfWeek.includes(checkInDay)) {
                        if (rule.adjustmentType === "percentage") {
                            totalAdjustments += basePrice * (rule.adjustmentValue / 100);
                        } else {
                            totalAdjustments += rule.adjustmentValue * nights;
                        }
                    }
                }
            }
        }

        if (availability?.minStayRules?.length) {
            const checkInDay = startDate.getDay();
            for (const rule of availability.minStayRules) {
                if (!rule.isActive) continue;
                const ruleStart = new Date(rule.startDate);
                const ruleEnd = new Date(rule.endDate);
                if (startDate <= ruleEnd && endDate >= ruleStart) {
                    if (rule.daysOfWeek.length === 0 || rule.daysOfWeek.includes(checkInDay)) {
                        if (nights < rule.minNights) {
                            req.flash("error", `Minimum stay for these dates is ${rule.minNights} night(s).`);
                            return res.redirect(`/listings/${id}`);
                        }
                    }
                }
            }
        }

        // 3. Base Price & Mandatory 18% GST Calculation
        const adjustedBase = Math.max(0, Math.round(basePrice + totalAdjustments));
        const gstAmount = Math.round(adjustedBase * 0.18); // Mandatory 18% GST
        const totalPrice = adjustedBase + gstAmount;       // Final Payable Amount

        // 4. Save Booking
        const newBooking = new Booking({
            listing: id,
            user: req.user._id,
            checkIn: startDate,
            checkOut: endDate,
            guests: guestCount,
            basePrice: adjustedBase,
            gstAmount: gstAmount,
            totalPrice: totalPrice,
            status: "confirmed"
        });

        await newBooking.save();

        req.flash("success", `Booking confirmed! Base: ₹${adjustedBase.toLocaleString("en-IN")} + GST (18%): ₹${gstAmount.toLocaleString("en-IN")} | Total: ₹${totalPrice.toLocaleString("en-IN")}`);
        res.redirect("/bookings");
    } catch (err) {
        console.log("Booking Error:", err);
        req.flash("error", "Something went wrong with your booking.");
        res.redirect(`/listings/${req.params.id}`);
    }
});

module.exports = router;
