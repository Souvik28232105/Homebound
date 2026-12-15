const Conversation = require("../models/conversation");
const Listing = require("../models/listing");
const User = require("../models/user");
const ExpressError = require("../utils/ExpressError.js");
const { isLoggedIn } = require("../middleware.js");

// Show user's inbox (all conversations)
module.exports.showInbox = async (req, res) => {
    const userId = req.user._id;

    const conversations = await Conversation.find({ participants: userId })
        .populate({
            path: "listing",
            select: "title image location price"
        })
        .populate({
            path: "participants",
            select: "username email"
        })
        .sort({ lastMessageAt: -1 })
        .lean();

    // Add unread count and other participant info
    const conversationsWithMeta = conversations.map(conv => {
        const otherParticipant = conv.participants.find(p => p._id.toString() !== userId.toString());
        const lastMessage = conv.messages[conv.messages.length - 1];
        const unreadCount = conv.messages.filter(m => !m.read && m.sender.toString() !== userId.toString()).length;

        return {
            ...conv,
            otherParticipant,
            lastMessage,
            unreadCount,
            isHost: conv.host?.toString() === userId.toString()
        };
    });

    res.render("messages/inbox.ejs", { conversations: conversationsWithMeta });
};

// Show conversation (chat view)
module.exports.showConversation = async (req, res) => {
    const { conversationId } = req.params;
    const userId = req.user._id;

    const conversation = await Conversation.findById(conversationId)
        .populate({
            path: "listing",
            select: "title image location price owner"
        })
        .populate({
            path: "participants",
            select: "username email"
        })
        .populate({
            path: "messages.sender",
            select: "username"
        });

    if (!conversation) {
        throw new ExpressError(404, "Conversation not found!");
    }

    // Check if user is participant
    const isParticipant = conversation.participants.some(p => p._id.toString() === userId.toString());
    if (!isParticipant) {
        throw new ExpressError(403, "Access denied!");
    }

    // Mark messages as read
    await conversation.markAsRead(userId);

    // Get all conversations for sidebar
    const rawConversations = await Conversation.find({ participants: userId })
        .populate({
            path: "listing",
            select: "title image"
        })
        .populate({
            path: "participants",
            select: "username"
        })
        .sort({ lastMessageAt: -1 })
        .lean();

    const conversations = rawConversations.map(conv => ({
        ...conv,
        otherParticipant: conv.participants.find(p => p._id.toString() !== userId.toString())
    }));

    const otherParticipant = conversation.participants.find(p => p._id.toString() !== userId.toString());

    res.render("messages/conversation.ejs", {
        conversation,
        otherParticipant,
        currentUserId: userId.toString(),
        conversations
    });
};

// Start new conversation (from listing page)
module.exports.startConversation = async (req, res) => {
    const { id } = req.params; // listing ID
    const guestId = req.user._id;

    const listing = await Listing.findById(id).populate("owner");
    if (!listing) {
        throw new ExpressError(404, "Listing not found!");
    }
    if (!listing.owner) {
        req.flash("error", "Host information is unavailable for this listing.");
        return res.redirect(`/listings/${id}`);
    }

    const hostId = listing.owner._id;

    // Prevent messaging yourself
    if (guestId.toString() === hostId.toString()) {
        req.flash("error", "You cannot message yourself!");
        return res.redirect(`/listings/${id}`);
    }

    // Find or create conversation
    const conversation = await Conversation.findOrCreate(guestId, hostId, id);

    res.redirect(`/messages/${conversation._id}`);
};

// Send message
module.exports.sendMessage = async (req, res) => {
    const { conversationId } = req.params;
    const { content } = req.body;
    const senderId = req.user._id;

    if (!content || content.trim().length === 0) {
        req.flash("error", "Message cannot be empty!");
        return res.redirect(`/messages/${conversationId}`);
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
        throw new ExpressError(404, "Conversation not found!");
    }

    // Check if user is participant
    const isParticipant = conversation.participants.some(p => p.toString() === senderId.toString());
    if (!isParticipant) {
        throw new ExpressError(403, "Access denied!");
    }

    await conversation.addMessage(senderId, content.trim());

    // Redirect back to conversation
    res.redirect(`/messages/${conversationId}`);
};

// Get unread count (AJAX)
module.exports.getUnreadCount = async (req, res) => {
    const userId = req.user._id;

    const conversations = await Conversation.find({ participants: userId });
    let totalUnread = 0;

    conversations.forEach(conv => {
        totalUnread += conv.messages.filter(m => !m.read && m.sender.toString() !== userId.toString()).length;
    });

    res.json({ unreadCount: totalUnread });
};