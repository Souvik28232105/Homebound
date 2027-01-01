const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner, validateListing, validateObjectId } = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer = require('multer');
const { storage } = require("../cloudConfig.js");

// Allow 1 to 10 images per photo section (Cover, Kitchen, Bathroom, Others) plus payment QR.
const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        if (["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.mimetype)) return callback(null, true);
        callback(new Error("Please upload a JPG, JPEG, PNG, or WEBP image."));
    },
}).fields([
    { name: 'listing[coverImage]', maxCount: 10 },
    { name: 'listing[kitchenImages]', maxCount: 10 },
    { name: 'listing[bathroomImages]', maxCount: 10 },
    { name: 'listing[bedroomImages]', maxCount: 10 },
    { name: 'listing[otherImages]', maxCount: 10 },
    { name: 'listing[image]', maxCount: 10 },
    { name: 'listing[qrCode]', maxCount: 1 }
]);

function handleUpload(req, res, next) {
    upload(req, res, (err) => {
        if (err) {
            req.flash("error", err.message || "File upload failed.");
            const backUrl = req.params.id ? `/listings/${req.params.id}/edit` : "/listings/new";
            return res.redirect(backUrl);
        }
        next();
    });
}

// 1. Path: "/" (Index & Create)
router
    .route("/")
    .get(wrapAsync(listingController.index))
    .post(
        isLoggedIn, 
        handleUpload, 
        validateListing, 
        wrapAsync(listingController.createListing)
    );

// 1.5 Geo Lookup Endpoints (Countries & Dependent Cities)
router.get("/api/countries", listingController.getCountries);
router.get("/api/cities", listingController.getCities);

// 2. New Route
router.get("/new", isLoggedIn, listingController.renderNewForm);

// 3. Path: "/:id" (Show, Update & Delete)
router
    .route("/:id")
    .get(validateObjectId("id"), wrapAsync(listingController.showListing))
    .put(
        validateObjectId("id"),
        isLoggedIn, 
        isOwner, 
        handleUpload, 
        validateListing, 
        wrapAsync(listingController.updateListing)
    )
    .delete(validateObjectId("id"), isLoggedIn, isOwner, wrapAsync(listingController.destroyListing));

// 4. Edit Route
router.get("/:id/edit", validateObjectId("id"), isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm));

module.exports = router;
