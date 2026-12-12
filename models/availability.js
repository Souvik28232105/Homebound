const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const availabilitySchema = new Schema({
    listing: {
        type: Schema.Types.ObjectId,
        ref: "Listing",
        required: true,
    },
    // Blocked dates (maintenance, personal use, etc.)
    blockedDates: [{
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        reason: { type: String, enum: ['maintenance', 'personal', 'booked', 'other'], default: 'personal' },
        note: String,
    }],
    // Seasonal pricing rules
    pricingRules: [{
        name: { type: String, required: true }, // e.g., "Peak Season", "Weekend Premium"
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        // Price adjustment: can be percentage or fixed amount
        adjustmentType: { type: String, enum: ['percentage', 'fixed'], default: 'percentage' },
        adjustmentValue: { type: Number, required: true }, // e.g., 20 for 20% increase, or 500 for ₹500 increase
        // Days of week this rule applies (0=Sunday, 6=Saturday), empty = all days
        daysOfWeek: [{ type: Number, min: 0, max: 6 }],
        isActive: { type: Boolean, default: true },
    }],
    // Minimum stay rules
    minStayRules: [{
        name: { type: String, required: true },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        minNights: { type: Number, required: true, min: 1 },
        daysOfWeek: [{ type: Number, min: 0, max: 6 }],
        isActive: { type: Boolean, default: true },
    }],
    // Check-in/Check-out time restrictions
    checkInTime: { type: String, default: "15:00" }, // 3 PM
    checkOutTime: { type: String, default: "11:00" }, // 11 AM
    // Advance booking window
    maxAdvanceBookingDays: { type: Number, default: 365 },
    minAdvanceBookingDays: { type: Number, default: 0 }, // 0 = same day booking allowed
}, { timestamps: true });

// Index for efficient querying
availabilitySchema.index({ listing: 1 });

module.exports = mongoose.model("Availability", availabilitySchema);