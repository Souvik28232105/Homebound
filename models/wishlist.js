const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const wishlistSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    listing: {
        type: Schema.Types.ObjectId,
        ref: "Listing",
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    }
});

// Ensure a user can only have one wishlist entry per listing
wishlistSchema.index({ user: 1, listing: 1 }, { unique: true });

module.exports = mongoose.model("Wishlist", wishlistSchema);