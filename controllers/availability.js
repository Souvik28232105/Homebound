const Availability = require("../models/availability");
const Listing = require("../models/listing");
const Booking = require("../models/booking");
const ExpressError = require("../utils/ExpressError.js");
const { isOwner } = require("../middleware.js");

// Get availability for a listing (public - for calendar display)
module.exports.getAvailability = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) throw new ExpressError(404, "Listing not found!");

    let availability = await Availability.findOne({ listing: id });

    // Return blocked dates and pricing rules for calendar
    const blockedDates = availability?.blockedDates || [];
    const pricingRules = availability?.pricingRules?.filter(r => r.isActive) || [];
    const minStayRules = availability?.minStayRules?.filter(r => r.isActive) || [];

    res.json({
        blockedDates,
        pricingRules,
        minStayRules,
        checkInTime: availability?.checkInTime || "15:00",
        checkOutTime: availability?.checkOutTime || "11:00",
        maxAdvanceBookingDays: availability?.maxAdvanceBookingDays || 365,
        minAdvanceBookingDays: availability?.minAdvanceBookingDays || 0,
        basePrice: listing.price
    });
};

// Get availability management page (host only)
module.exports.renderAvailabilityManager = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) throw new ExpressError(404, "Listing not found!");

    let availability = await Availability.findOne({ listing: id });
    if (!availability) {
        availability = new Availability({ listing: id });
        await availability.save();
    }

    // Get existing active bookings for this listing
    const bookings = await Booking.find({ listing: id, status: { $ne: "cancelled" } })
        .select("checkIn checkOut status")
        .lean();

    res.render("availability/manage.ejs", { listing, availability, bookings });
};

function isValidDateRange(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end >= start;
}

// Add blocked date
module.exports.addBlockedDate = async (req, res) => {
    const { id } = req.params;
    const { startDate, endDate, reason, note } = req.body;

    if (!isValidDateRange(startDate, endDate)) {
        req.flash("error", "End date must be on or after start date.");
        return res.redirect(`/listings/${id}/availability/manage`);
    }

    let availability = await Availability.findOne({ listing: id });
    if (!availability) {
        availability = new Availability({ listing: id });
    }

    availability.blockedDates.push({ startDate, endDate, reason, note });
    await availability.save();

    req.flash("success", "Date blocked successfully!");
    res.redirect(`/listings/${id}/availability/manage`);
};

// Remove blocked date
module.exports.removeBlockedDate = async (req, res) => {
    const { id, blockedId } = req.params;

    const availability = await Availability.findOne({ listing: id });
    if (!availability) throw new ExpressError(404, "Availability not found!");

    availability.blockedDates.id(blockedId)?.remove();
    await availability.save();

    req.flash("success", "Blocked date removed!");
    res.redirect(`/listings/${id}/availability/manage`);
};

// Add pricing rule
module.exports.addPricingRule = async (req, res) => {
    const { id } = req.params;
    const { name, startDate, endDate, adjustmentType, adjustmentValue, daysOfWeek } = req.body;

    if (!isValidDateRange(startDate, endDate)) {
        req.flash("error", "End date must be on or after start date.");
        return res.redirect(`/listings/${id}/availability/manage`);
    }

    let availability = await Availability.findOne({ listing: id });
    if (!availability) {
        availability = new Availability({ listing: id });
    }

    availability.pricingRules.push({
        name,
        startDate,
        endDate,
        adjustmentType,
        adjustmentValue,
        daysOfWeek: daysOfWeek ? (Array.isArray(daysOfWeek) ? daysOfWeek : [daysOfWeek]).map(Number) : []
    });
    await availability.save();

    req.flash("success", "Pricing rule added!");
    res.redirect(`/listings/${id}/availability/manage`);
};

// Remove pricing rule
module.exports.removePricingRule = async (req, res) => {
    const { id, ruleId } = req.params;

    const availability = await Availability.findOne({ listing: id });
    if (!availability) throw new ExpressError(404, "Availability not found!");

    availability.pricingRules.id(ruleId)?.remove();
    await availability.save();

    req.flash("success", "Pricing rule removed!");
    res.redirect(`/listings/${id}/availability/manage`);
};

// Add minimum stay rule
module.exports.addMinStayRule = async (req, res) => {
    const { id } = req.params;
    const { name, startDate, endDate, minNights, daysOfWeek } = req.body;

    if (!isValidDateRange(startDate, endDate)) {
        req.flash("error", "End date must be on or after start date.");
        return res.redirect(`/listings/${id}/availability/manage`);
    }

    let availability = await Availability.findOne({ listing: id });
    if (!availability) {
        availability = new Availability({ listing: id });
    }

    availability.minStayRules.push({
        name,
        startDate,
        endDate,
        minNights: Number(minNights),
        daysOfWeek: daysOfWeek ? (Array.isArray(daysOfWeek) ? daysOfWeek : [daysOfWeek]).map(Number) : []
    });
    await availability.save();

    req.flash("success", "Minimum stay rule added!");
    res.redirect(`/listings/${id}/availability/manage`);
};

// Remove minimum stay rule
module.exports.removeMinStayRule = async (req, res) => {
    const { id, ruleId } = req.params;

    const availability = await Availability.findOne({ listing: id });
    if (!availability) throw new ExpressError(404, "Availability not found!");

    availability.minStayRules.id(ruleId)?.remove();
    await availability.save();

    req.flash("success", "Minimum stay rule removed!");
    res.redirect(`/listings/${id}/availability/manage`);
};

// Update general settings
module.exports.updateSettings = async (req, res) => {
    const { id } = req.params;
    const { checkInTime, checkOutTime, maxAdvanceBookingDays, minAdvanceBookingDays } = req.body;

    let availability = await Availability.findOne({ listing: id });
    if (!availability) {
        availability = new Availability({ listing: id });
    }

    availability.checkInTime = checkInTime || "15:00";
    availability.checkOutTime = checkOutTime || "11:00";
    availability.maxAdvanceBookingDays = Number(maxAdvanceBookingDays) || 365;
    availability.minAdvanceBookingDays = Number(minAdvanceBookingDays) || 0;

    await availability.save();

    req.flash("success", "Settings updated!");
    res.redirect(`/listings/${id}/availability/manage`);
};

// Calculate price for given dates (public API for booking form)
module.exports.calculatePrice = async (req, res) => {
    const { id } = req.params;
    const { checkIn, checkOut } = req.query;

    if (!checkIn || !checkOut) {
        return res.status(400).json({ error: "Check-in and check-out dates required" });
    }

    const listing = await Listing.findById(id);
    if (!listing) throw new ExpressError(404, "Listing not found!");

    const availability = await Availability.findOne({ listing: id });
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return res.status(400).json({ error: "Invalid dates" });
    }
    const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    if (nights <= 0) {
        return res.status(400).json({ error: "Invalid date range" });
    }

    // Check availability (past dates, advance window, blocked dates, existing bookings)
    let isAvailable = true;
    let unavailableReason = "";
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (start < today) {
        isAvailable = false;
        unavailableReason = "Check-in date cannot be in the past.";
    }

    if (isAvailable && availability) {
        const daysAhead = Math.floor((start.getTime() - today.getTime()) / (1000 * 3600 * 24));
        if (availability.minAdvanceBookingDays > 0 && daysAhead < availability.minAdvanceBookingDays) {
            isAvailable = false;
            unavailableReason = `Requires at least ${availability.minAdvanceBookingDays} day(s) advance notice.`;
        } else if (availability.maxAdvanceBookingDays > 0 && daysAhead > availability.maxAdvanceBookingDays) {
            isAvailable = false;
            unavailableReason = `Cannot book more than ${availability.maxAdvanceBookingDays} day(s) in advance.`;
        }
    }

    if (isAvailable && availability?.blockedDates?.length) {
        const blocked = availability.blockedDates.some(b => {
            const bStart = new Date(b.startDate);
            const bEnd = new Date(b.endDate);
            return start <= bEnd && end >= bStart;
        });
        if (blocked) {
            isAvailable = false;
            unavailableReason = "Selected dates are blocked by the host.";
        }
    }

    if (isAvailable) {
        const overlappingBooking = await Booking.findOne({
            listing: id,
            status: { $ne: "cancelled" },
            checkIn: { $lt: end },
            checkOut: { $gt: start }
        }).select("_id").lean();

        if (overlappingBooking) {
            isAvailable = false;
            unavailableReason = "Selected dates overlap with an existing booking.";
        }
    }

    let basePrice = listing.price * nights;
    let adjustments = [];

    // Check for pricing rules
    if (availability?.pricingRules) {
        for (const rule of availability.pricingRules) {
            if (!rule.isActive) continue;
            const ruleStart = new Date(rule.startDate);
            const ruleEnd = new Date(rule.endDate);
            const checkInDay = start.getDay();

            // Check if booking overlaps with rule period
            if (start <= ruleEnd && end >= ruleStart) {
                // Check day of week
                if (rule.daysOfWeek.length === 0 || rule.daysOfWeek.includes(checkInDay)) {
                    let adjustment = 0;
                    if (rule.adjustmentType === 'percentage') {
                        adjustment = basePrice * (rule.adjustmentValue / 100);
                    } else {
                        adjustment = rule.adjustmentValue * nights;
                    }
                    adjustments.push({
                        name: rule.name,
                        amount: adjustment
                    });
                }
            }
        }
    }

    // Check minimum stay
    let minStayMet = true;
    let minStayRequired = 1;
    if (availability?.minStayRules) {
        for (const rule of availability.minStayRules) {
            if (!rule.isActive) continue;
            const ruleStart = new Date(rule.startDate);
            const ruleEnd = new Date(rule.endDate);
            const checkInDay = start.getDay();

            if (start <= ruleEnd && end >= ruleStart) {
                if (rule.daysOfWeek.length === 0 || rule.daysOfWeek.includes(checkInDay)) {
                    if (nights < rule.minNights) {
                        minStayMet = false;
                        minStayRequired = Math.max(minStayRequired, rule.minNights);
                    }
                }
            }
        }
    }

    const totalAdjustments = adjustments.reduce((sum, a) => sum + a.amount, 0);
    const adjustedBase = Math.max(0, Math.round(basePrice + totalAdjustments));
    const gst = Math.round(adjustedBase * 0.18);
    const total = adjustedBase + gst;

    res.json({
        nights,
        basePrice,
        adjustments,
        adjustedBase,
        gst,
        total,
        minStayMet,
        minStayRequired,
        isAvailable,
        unavailableReason
    });
};