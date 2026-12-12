const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const messageSchema = new Schema({
    sender: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    content: {
        type: String,
        required: true,
        maxlength: 5000,
    },
    read: {
        type: Boolean,
        default: false,
    },
    readAt: Date,
}, { timestamps: true });

const conversationSchema = new Schema({
    participants: [{
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    }],
    listing: {
        type: Schema.Types.ObjectId,
        ref: "Listing",
    },
    messages: [messageSchema],
    lastMessageAt: {
        type: Date,
        default: Date.now,
    },
    // For quick access
    host: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    guest: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
}, { timestamps: true });

// Indexes for efficient queries
conversationSchema.index({ participants: 1 });
conversationSchema.index({ listing: 1, participants: 1 });
conversationSchema.index({ lastMessageAt: -1 });

// Static method to find or create conversation between two users for a listing
conversationSchema.statics.findOrCreate = async function(guestId, hostId, listingId) {
    let conversation = await this.findOne({
        participants: { $all: [guestId, hostId] },
        listing: listingId
    });

    if (!conversation) {
        conversation = new this({
            participants: [guestId, hostId],
            listing: listingId,
            host: hostId,
            guest: guestId,
            messages: []
        });
        await conversation.save();
    }

    return conversation;
};

// Instance method to add message
conversationSchema.methods.addMessage = async function(senderId, content) {
    this.messages.push({ sender: senderId, content });
    this.lastMessageAt = new Date();
    await this.save();
    return this.messages[this.messages.length - 1];
};

// Instance method to mark as read
conversationSchema.methods.markAsRead = async function(userId) {
    let updated = false;
    this.messages.forEach(msg => {
        if (!msg.read && msg.sender.toString() !== userId.toString()) {
            msg.read = true;
            msg.readAt = new Date();
            updated = true;
        }
    });
    if (updated) await this.save();
    return this;
};

module.exports = mongoose.model("Conversation", conversationSchema);