const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl, isLoggedIn } = require("../middleware.js");
const userController = require("../controllers/users.js");

// Signup Route (GET & POST)
router
    .route("/signup")
    .get(userController.renderSignupForm)
    .post(wrapAsync(userController.signup));

// Login Route (GET & POST)
router
    .route("/login")
    .get(userController.renderLoginForm)
    .post(
        saveRedirectUrl,
        passport.authenticate("local", {
            failureRedirect: "/login",
            failureFlash: true,
        }),
        userController.login
    );

// Logout Route
router.get("/logout", userController.logout);

// Profile Routes
router
    .route("/profile")
    .get(isLoggedIn, wrapAsync(userController.renderProfile))
    .put(isLoggedIn, wrapAsync(userController.updateProfile));

module.exports = router;