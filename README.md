# HomeBound — Stay. Explore. Belong.

HomeBound is a full-stack vacation rental and travel stay platform built for travelers who want more than just a place to sleep. Whether it's a quiet mountain cabin, a backwater houseboat, or a sunlit beach villa, HomeBound connects guests directly with hosts—complete with real-time pricing, interactive maps, and a built-in host dashboard.

---

## Live Website

- **Live App (Vercel):** https://homebound-gules.vercel.app
- **Backend Service (Render):** https://homebound-bs5w.onrender.com
- **Health Check:** https://homebound-bs5w.onrender.com/health

---

## What You Can Do

- **Dedicated Landing Page & Marketplace:** Brand landing page at `/` with featured destinations and previews, plus the full marketplace at `/explore` (and `/listings`).
- **Discover, Filter & Sort Stays:** Browse 18 curated categories (*Trending, Mountains, Beach, Houseboats, Castles, Camping,* and more), search by destination/title/country, filter by min/max price, sort by price or rating, and navigate paginated results.
- **Interactive Maps:** Every listing pins its location on an interactive OpenStreetMap powered by Leaflet and Nominatim geocoding.
- **Smart Booking & Trip Management:** Select check-in/checkout dates to see live availability checks, night calculations, seasonal/day-of-week pricing rules, minimum-stay checks, and 18% GST breakdown—followed by a UPI QR checkout modal. Guests can view and cancel bookings from **My Trips** (`/bookings`).
- **Host Dashboard & Availability Manager:** Hosts can track total revenue, occupancy rate, average ratings, monthly earnings, and manage blocked dates or custom pricing rules per property.
- **Direct Guest–Host Messaging:** Built-in inbox and conversation threads with live unread message counts.
- **Wishlist, Profile & Reviews:** Instant AJAX wishlist toggling persisted in MongoDB, user profile settings (`/profile`), and star-rated reviews.
- **Light & Dark Mode:** Switch seamlessly between light and dark themes from the navbar, persisted across sessions.

---

## Tech Stack

- **Backend:** Node.js, Express 5, Mongoose (MongoDB)
- **Authentication:** Passport.js (`passport-local`, `passport-local-mongoose`), `express-session`, `connect-mongo`
- **Frontend:** EJS (`ejs-mate`), Bootstrap 5, custom CSS design tokens, Font Awesome
- **Maps & Media:** Leaflet + OpenStreetMap, Multer + Cloudinary (with local upload fallback)
- **Validation:** Joi schemas & custom Express error handling

---

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/Souvik28232105/Homebound.git
cd Homebound
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```
Key variables:
- `ATLASDB_URL` — MongoDB connection string (falls back to `mongodb://127.0.0.1:27017/homebound` in development)
- `SECRET` — Session secret key
- `PORT` — Server port (defaults to `8080`)
- `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET` — Optional Cloudinary credentials for image uploads

### 4. Seed sample data (optional)
```bash
npm run seed:homebound
```

### 5. Start the server
```bash
npm start
```
Then open **http://localhost:8080** in your browser.

---

## Project Structure

```text
HomeBound/
├── app.js              # Express app setup, session store, and route mounting
├── cloudConfig.js      # Cloudinary & local Multer storage config
├── middleware.js       # Auth, ownership, and Joi validation middleware
├── schema.js           # Joi validation schemas
├── controllers/        # Route handlers (listings, dashboard, availability, messages, wishlist, reviews, users)
├── models/             # Mongoose schemas (Listing, Booking, Review, User, Availability, Conversation, Wishlist)
├── routes/             # Express routers
├── views/              # EJS templates (landing, listings, bookings, dashboard, availability, messages, wishlist, users, about)
└── public/             # Static assets (CSS, client JS, uploaded images)
```

---

## Author

**Souvik Dey** — [GitHub](https://github.com/Souvik28232105)
