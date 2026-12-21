// DNS lookup error correction
const dns = require("dns");
const crypto = require("crypto");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

if (process.env.NODE_ENV != "production") {
    require('dotenv').config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");

// Safe MongoStore Import (CommonJS / v5+ Fix)
const connectMongo = require("connect-mongo");
const MongoStore = connectMongo.default || connectMongo;

const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const bookingRouter = require("./routes/booking.js");
const bookingsRouter = require("./routes/bookings.js");
const wishlistRouter = require("./routes/wishlist.js");
const dashboardRouter = require("./routes/dashboard.js");
const availabilityRouter = require("./routes/availability.js");
const messagesRouter = require("./routes/messages.js");

const isProduction = process.env.NODE_ENV === "production";

// Fallback logic for local development database
const dbUrl = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/homebound";

if (isProduction && !process.env.ATLASDB_URL) {
    throw new Error("ATLASDB_URL must be set in production.");
}

if (isProduction && !process.env.SECRET) {
    throw new Error("SECRET must be set in production.");
}

main()
    .then(async () => {
        console.log("Connected to DB successfully!");
        // Allow duplicate display names by dropping any legacy unique index on username
        try {
            await User.collection.dropIndex("username_1");
            console.log("Dropped legacy unique username index so email is the sole unique identifier.");
        } catch (err) {
            // Index already removed or doesn't exist - safe to ignore
        }
        await syncSeedGalleries();
    })
    .catch((err) => {
        console.log("DB Connection Error:", err);
    });

async function main() {
    await mongoose.connect(dbUrl);
}

// Upgrade existing seed listings with destination-focused names and 5-photo galleries
async function syncSeedGalleries() {
    try {
        const ListingModel = require("./models/listing.js");
        const { data: seedData } = require("./init/data.js");
        let updated = 0;
        for (const item of seedData) {
            const matchTitles = Array.isArray(item.legacyTitles)
                ? [...new Set([item.title, ...item.legacyTitles])]
                : [item.title];
            const res = await ListingModel.updateMany(
                {
                    title: { $in: matchTitles },
                    $or: [
                        { title: { $ne: item.title } },
                        { images: { $exists: false } },
                        { "images.4": { $exists: false } },
                        { "image.url": { $regex: "w=900" } }
                    ]
                },
                {
                    $set: {
                        title: item.title,
                        location: item.location,
                        country: item.country,
                        category: item.category,
                        price: item.price,
                        geometry: item.geometry,
                        image: item.image,
                        images: item.images,
                        description: item.description
                    }
                }
            );
            updated += res.modifiedCount || 0;
        }
        if (updated > 0) {
            console.log(`Synced destination names & 5-photo galleries for ${updated} seed listing(s).`);
        }

        // Ensure every listing in the database has 5 default photos so bento grids are always full
        const defaultGalleryPool = [
            { url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1600&q=85", filename: "default-bedroom", section: "Bedroom" },
            { url: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1600&q=85", filename: "default-kitchen", section: "Kitchen" },
            { url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1600&q=85", filename: "default-bathroom", section: "Bathroom" },
            { url: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1600&q=85", filename: "default-view", section: "Scenic View" },
            { url: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1600&q=85", filename: "default-living", section: "" }
        ];
        const shortListings = await ListingModel.find({
            $or: [
                { images: { $exists: false } },
                { "images.4": { $exists: false } }
            ]
        });
        let padded = 0;
        for (const doc of shortListings) {
            const existing = Array.isArray(doc.images) && doc.images.length
                ? [...doc.images]
                : (doc.image && doc.image.url ? [{ url: doc.image.url, filename: doc.image.filename || "cover", section: "Cover" }] : []);
            const seenUrls = new Set(existing.map(i => i.url));
            for (const fallback of defaultGalleryPool) {
                if (existing.length >= 5) break;
                if (!seenUrls.has(fallback.url)) {
                    existing.push(fallback);
                    seenUrls.add(fallback.url);
                }
            }
            doc.images = existing;
            if (!doc.image || !doc.image.url) {
                doc.image = { url: existing[0].url, filename: existing[0].filename };
            }
            await doc.save();
            padded++;
        }
        if (padded > 0) {
            console.log(`Filled 5 default photos for ${padded} listing(s).`);
        }
    } catch (err) {
        console.warn("Seed gallery sync skipped:", err.message);
    }
}

// Configuration & Basic Middleware
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

// Basic Security Headers
app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
});

// Lightweight Health Check Endpoint (before session/passport middleware so pings are instant & stateless)
app.get("/health", (req, res) => {
    const dbConnected = mongoose.connection.readyState === 1;
    res.status(200).json({
        ok: true,
        db: dbConnected ? "connected" : "connecting",
        uptime: Math.round(process.uptime())
    });
});

// Session Store Setup
// An ephemeral secret is acceptable for local development only. Production
// requires a stable, private SECRET so sessions remain secure across restarts.
const secretKey = process.env.SECRET || crypto.randomBytes(32).toString("hex");

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: secretKey,
    },
    touchAfter: 24 * 3600,
});

store.on("error", (err) => {
    console.log("ERROR in MONGO SESSION STORE:", err);
});

// Session Configuration
const sessionOptions = {
    store: store,
    secret: secretKey,
    resave: false,
    saveUninitialized: false,
    cookie: {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: "lax",
        secure: isProduction,
    }
};

app.use(session(sessionOptions));
app.use(flash());

// Passport Middleware
app.use(passport.initialize());
app.use(passport.session());
passport.use(User.createStrategy());

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Flash & Local Variables Middleware
app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    res.locals.mapToken = process.env.MAP_TOKEN;
    res.locals.currentPath = req.path;
    next();
});

const Listing = require("./models/listing.js");
const listingController = require("./controllers/listings.js");
const wrapAsync = require("./utils/wrapAsync.js");

// Root Route -> Dedicated Landing Page
app.get("/", wrapAsync(async (req, res) => {
    const featuredListings = await Listing.find({})
        .sort({ _id: -1 })
        .limit(3)
        .select("title price location country category image")
        .lean();
    res.render("landing.ejs", { featuredListings });
}));

// Main Marketplace Application Route
app.get("/explore", wrapAsync(listingController.index));

// About Route
app.get("/about", (req, res) => {
    res.render("about.ejs");
});

// Router Mounting
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/listings/:id/book", bookingRouter);
app.use("/bookings", bookingsRouter);
app.use("/listings/:id/availability", availabilityRouter);
app.use("/", userRouter);
app.use("/", wishlistRouter);
app.use("/", dashboardRouter);
app.use("/", messagesRouter);

// 404 Catch-All Route
app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found"));
});

// Global Error Handler
app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }
    if (err.name === "CastError") {
        err = new ExpressError(404, "The requested resource could not be found.");
    } else if (err.name === "ValidationError") {
        err = new ExpressError(400, err.message);
    }
    let { statusCode = 500, message = "Something went wrong!" } = err;
    res.status(statusCode).render("error.ejs", { statusCode, message });
});

// Port setup
const port = process.env.PORT || 8080;
app.listen(port, () => {
    console.log(`Server is listening on port ${port}`);
});
