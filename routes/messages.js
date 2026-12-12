const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn } = require("../middleware.js");
const messagesController = require("../controllers/messages.js");

// Inbox
router.get("/messages", isLoggedIn, wrapAsync(messagesController.showInbox));

// Get unread count (AJAX)
router.get("/messages/unread-count", isLoggedIn, wrapAsync(messagesController.getUnreadCount));

// Start conversation from listing
router.post("/listings/:id/messages", isLoggedIn, wrapAsync(messagesController.startConversation));

// Show conversation
router.get("/messages/:conversationId", isLoggedIn, wrapAsync(messagesController.showConversation));

// Send message
router.post("/messages/:conversationId", isLoggedIn, wrapAsync(messagesController.sendMessage));

module.exports = router;