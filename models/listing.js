



const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  image: {
    url: String,
    filename: String,
  },
  images: [
    {
      url: String,
      filename: String,
      section: String,
    },
  ],
  // Owner Payment QR Code Scanner
  qrCode: {
    url: {
      type: String,
      default: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=Souvikbusiness@upi&pn=souvikhomebound"
    },
    filename: String,
  },
  price: Number,
  location: String,
  country: String,
  category: {
    type: String,
    enum: ['trending', 'rooms', 'iconic cities', 'mountains', 'castles', 'pools', 'camping', 'farms', 'domes', 'arctic', 'boats', 'beach', 'islands', 'tropical', 'deserts', 'golfing', 'skiing', 'houseboats']
  },
  placeType: {
    type: String,
    enum: ['entire_place', 'private_room', 'shared_room'],
    default: 'entire_place'
  },
  amenities: {
    type: [String],
    default: []
  },
  geometry: {
    type: {
      type: String,
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review",
    },
  ],
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
});

listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    const Wishlist = require("./wishlist.js");
    const Availability = require("./availability.js");
    await Promise.all([
      Review.deleteMany({ _id: { $in: listing.reviews } }),
      Wishlist.deleteMany({ listing: listing._id }),
      Availability.deleteMany({ listing: listing._id }),
    ]);
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
