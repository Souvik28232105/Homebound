const Listing = require("../models/listing");
const Booking = require("../models/booking");
const Review = require("../models/review");
const ExpressError = require("../utils/ExpressError.js");

// Host Dashboard - Main Page
module.exports.showDashboard = async (req, res) => {
    const hostId = req.user._id;

    // Get host's listings with their reviews
    const listings = await Listing.find({ owner: hostId })
        .populate("reviews")
        .lean();

    if (listings.length === 0) {
        return res.render("dashboard/index.ejs", {
            listings: [],
            stats: {
                totalListings: 0,
                totalBookings: 0,
                totalRevenue: 0,
                avgRating: 0,
                occupancyRate: 0
            },
            recentBookings: [],
            monthlyRevenue: [],
            listingPerformance: []
        });
    }

    const listingIds = listings.map(l => l._id);

    // Get all bookings for host's listings
    const allBookings = await Booking.find({ listing: { $in: listingIds } })
        .populate("listing", "title price image location")
        .populate("user", "username email")
        .sort({ createdAt: -1 })
        .lean();

    // Flatten reviews from host's listings
    const validReviews = listings.flatMap(l =>
        (l.reviews || []).map(r => ({ ...r, listingId: l._id.toString() }))
    );

    // Calculate Stats (exclude cancelled bookings from revenue & occupancy)
    const activeBookings = allBookings.filter(b => b.status !== "cancelled");
    const totalListings = listings.length;
    const totalBookings = activeBookings.length;
    const totalRevenue = activeBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    const avgRating = validReviews.length > 0
        ? (validReviews.reduce((sum, r) => sum + r.rating, 0) / validReviews.length).toFixed(1)
        : 0;

    // Occupancy Rate (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentBookings = activeBookings.filter(b => new Date(b.checkIn) >= thirtyDaysAgo);
    const totalPossibleNights = listings.length * 30;
    const bookedNights = recentBookings.reduce((sum, b) => {
        const start = new Date(b.checkIn);
        const end = new Date(b.checkOut);
        return sum + Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    }, 0);
    const occupancyRate = totalPossibleNights > 0
        ? Math.min(100, (bookedNights / totalPossibleNights) * 100).toFixed(1)
        : 0;

    // Monthly Revenue (last 6 months)
    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

        const monthBookings = activeBookings.filter(b => {
            const checkIn = new Date(b.checkIn);
            return checkIn >= monthStart && checkIn <= monthEnd;
        });

        const revenue = monthBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
        monthlyRevenue.push({
            month: monthStart.toLocaleString('default', { month: 'short', year: 'numeric' }),
            revenue: revenue
        });
    }

    // Listing Performance
    const listingPerformance = listings.map(listing => {
        const listingBookings = activeBookings.filter(b => b.listing && b.listing._id.toString() === listing._id.toString());
        const listingReviews = validReviews.filter(r => r.listingId === listing._id.toString());
        const listingRevenue = listingBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
        const listingAvgRating = listingReviews.length > 0
            ? (listingReviews.reduce((sum, r) => sum + r.rating, 0) / listingReviews.length).toFixed(1)
            : 0;

        return {
            id: listing._id,
            title: listing.title,
            image: listing.image?.url,
            location: listing.location,
            bookings: listingBookings.length,
            revenue: listingRevenue,
            avgRating: listingAvgRating,
            reviewsCount: listingReviews.length
        };
    }).sort((a, b) => b.revenue - a.revenue);

    // Recent Bookings (last 5)
    const recentBookingsDisplay = allBookings.slice(0, 5);

    res.render("dashboard/index.ejs", {
        listings,
        stats: {
            totalListings,
            totalBookings,
            totalRevenue,
            avgRating,
            occupancyRate
        },
        recentBookings: recentBookingsDisplay,
        monthlyRevenue,
        listingPerformance
    });
};

// Host Listings Management
module.exports.showHostListings = async (req, res) => {
    const hostId = req.user._id;
    const listings = await Listing.find({ owner: hostId })
        .populate({
            path: "reviews",
            select: "rating"
        })
        .lean();

    // Add stats to each listing
    const listingsWithStats = listings.map(listing => {
        const avgRating = listing.reviews && listing.reviews.length > 0
            ? (listing.reviews.reduce((sum, r) => sum + r.rating, 0) / listing.reviews.length).toFixed(1)
            : 0;
        return { ...listing, avgRating, reviewsCount: listing.reviews?.length || 0 };
    });

    res.render("dashboard/listings.ejs", { listings: listingsWithStats });
};

// Booking Details for Host
module.exports.showBookingDetails = async (req, res) => {
    const { bookingId } = req.params;
    const hostId = req.user._id;

    const booking = await Booking.findById(bookingId)
        .populate({
            path: "listing",
            match: { owner: hostId },
            populate: { path: "owner", select: "username email" }
        })
        .populate("user", "username email");

    if (!booking || !booking.listing) {
        throw new ExpressError(404, "Booking not found or access denied!");
    }

    res.render("dashboard/booking-detail.ejs", { booking });
};