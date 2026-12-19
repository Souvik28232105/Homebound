const User = require("../models/user.js"); // User Model Import
const Listing = require("../models/listing.js");
const Booking = require("../models/booking.js");
const Wishlist = require("../models/wishlist.js");

// 1. Render Signup Form
module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
};

// 2. Signup Logic
module.exports.signup = async (req, res, next) => {
    try {
        let { username, email, password } = req.body;
        const cleanEmail = (email || "").trim().toLowerCase();
        const cleanName = (username || "").trim();

        if (!cleanName || !cleanEmail || !cleanEmail.includes("@")) {
            req.flash("error", "Please enter a valid name and email address.");
            return res.redirect("/signup");
        }
        if (!password || password.length < 4) {
            req.flash("error", "Password must be at least 4 characters long.");
            return res.redirect("/signup");
        }

        const existingEmail = await User.findOne({ email: cleanEmail });
        if (existingEmail) {
            req.flash("error", "An account with that email already exists. Please log in instead.");
            return res.redirect("/signup");
        }

        const newUser = new User({ email: cleanEmail, username: cleanName });
        const registeredUser = await User.register(newUser, password);

        // Auto-Login
        req.login(registeredUser, (err) => {
            if (err) return next(err);
            req.flash("success", "Welcome to HomeBound!");
            res.redirect("/listings");
        });
    } catch (e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
};

// 3. Render Login Form
module.exports.renderLoginForm = (req, res) => {
    res.render("users/login.ejs");
};

// 4. Login Logic
module.exports.login = async (req, res) => {
    req.flash("success", "Welcome back to HomeBound!");
    let redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
};

// 5. Logout Logic
module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        req.flash("success", "You are logged out!");
        res.redirect("/listings");
    });
};

// 6. Render Profile
module.exports.renderProfile = async (req, res) => {
    const userId = req.user._id;
    const [listingsCount, bookingsCount, wishlistCount] = await Promise.all([
        Listing.countDocuments({ owner: userId }),
        Booking.countDocuments({ user: userId, status: { $ne: "cancelled" } }),
        Wishlist.countDocuments({ user: userId })
    ]);
    res.render("users/profile.ejs", {
        user: req.user,
        stats: { listingsCount, bookingsCount, wishlistCount }
    });
};

// 7. Update Profile
module.exports.updateProfile = async (req, res) => {
    const { email } = req.body;
    if (!email || !email.includes("@")) {
        req.flash("error", "Please enter a valid email address.");
        return res.redirect("/profile");
    }
    await User.findByIdAndUpdate(req.user._id, { email: email.trim() });
    req.flash("success", "Profile updated successfully!");
    res.redirect("/profile");
};
