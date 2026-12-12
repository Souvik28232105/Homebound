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

        const timeDiff = endDate.getTime() - startDate.getTime();
        const nights = Math.ceil(timeDiff / (1000 * 3600 * 24));

        if (nights <= 0) {
            req.flash("error", "Checkout date must be after Check-in date!");
            return res.redirect(`/listings/${id}`);
        }

        const guestCount = Math.max(1, Math.min(10, Number(guests) || 1));

        // 2. Check Availability rules (blocked dates, min stay, pricing rules)
        const availability = await Availability.findOne({ listing: id });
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
            totalPrice: totalPrice
        });

        await newBooking.save();

        req.flash("success", `Booking confirmed! Base: ₹${adjustedBase.toLocaleString("en-IN")} + GST (18%): ₹${gstAmount.toLocaleString("en-IN")} | Total: ₹${totalPrice.toLocaleString("en-IN")}`);
        res.redirect(`/listings/${id}`);
    } catch (err) {
        console.log("Booking Error:", err);
        req.flash("error", "Something went wrong with your booking.");
        res.redirect(`/listings/${req.params.id}`);
    }
});

module.exports = router;
