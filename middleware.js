






const mongoose = require("mongoose");
const Listing = require("./models/listing");
const Review = require("./models/review"); //review model import
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");

// Validate MongoDB ObjectId params cleanly
module.exports.validateObjectId = (paramName = "id") => (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params[paramName])) {
        return next(new ExpressError(404, "Requested resource not found!"));
    }
    next();
};

// 1. Is Logged In Middleware
module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        const wantsJson = req.xhr || (req.headers.accept && req.headers.accept.includes("application/json"));
        if (wantsJson) {
            return res.status(401).json({ error: "Authentication required" });
        }
        if (req.method === "GET") {
            req.session.redirectUrl = req.originalUrl;
        }
        req.flash("error", "You must be logged in to do that!");
        return res.redirect("/login");
    }
    next();
};

// 2. Save Redirect URL Middleware
module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
        delete req.session.redirectUrl;
    }
    next();
};

// 3. Is Listing Owner Middleware (Safer Version)
module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    let listing = await Listing.findById(id);
    
    // Safety check: if the listing doesn't exist, redirect to listings page with an error message
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    if (!listing.owner || !listing.owner.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not the owner of this listing");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

// 4. Validate Listing Middleware
module.exports.validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};

// 5. Validate Review Middleware
module.exports.validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
};

// 6. Is Review Author Middleware (review author check)
module.exports.isReviewAuthor = async (req, res, next) => {
    let { id, reviewId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
        req.flash("error", "Review does not exist!");
        return res.redirect(`/listings/${id}`);
    }
    let review = await Review.findById(reviewId);

    if (!review) {
        req.flash("error", "Review does not exist!");
        return res.redirect(`/listings/${id}`);
    }

    if (!review.author || !review.author.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not the author of this review");
        return res.redirect(`/listings/${id}`);
    }
    next();
};