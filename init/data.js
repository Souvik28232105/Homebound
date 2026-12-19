const BATHROOM_LUX = "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1600&q=85";
const BATHROOM_MOD = "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1600&q=85";
const KITCHEN_MOD = "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1600&q=85";
const KITCHEN_WARM = "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1600&q=85";
const LIVING_COZY = "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1600&q=85";
const LIVING_BRIGHT = "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1600&q=85";

function buildGallery(coverUrl, livingUrl, kitchenUrl, bathroomUrl, viewUrl) {
  return {
    image: { filename: "listingimage", url: coverUrl },
    images: [
      { filename: "listingimage-cover", url: coverUrl, section: "Cover" },
      { filename: "listingimage-living", url: livingUrl, section: "Bedroom" },
      { filename: "listingimage-kitchen", url: kitchenUrl, section: "Kitchen" },
      { filename: "listingimage-bathroom", url: bathroomUrl, section: "Bathroom" },
      { filename: "listingimage-view", url: viewUrl, section: "Scenic View" },
    ],
  };
}

const sampleListings = [
  {
    legacyTitles: ["Tropical Island Villa", "Home in Santiniketan"],
    title: "Home in Santiniketan",
    description: "A tranquil brick-and-timber retreat near Sonajhuri forest and Haat. Features sunlit AC bedrooms, open verandah seating, a fully equipped kitchen, modern bathroom, and lush garden views.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85",
      LIVING_COZY,
      KITCHEN_WARM,
      BATHROOM_MOD,
      "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 4100,
    location: "Santiniketan",
    country: "India",
    category: "trending",
    geometry: { type: "Point", coordinates: [87.6852, 23.6797] },
  },
  {
    legacyTitles: ["Modern City Apartment", "Bungalow in Kolkata"],
    title: "Bungalow in Kolkata",
    description: "Elegant heritage bungalow in South Kolkata close to Park Street and Victoria Memorial. Designed with high ceilings, airy bedrooms, modular kitchen, spa bathroom, and a private courtyard.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=85",
      LIVING_BRIGHT,
      KITCHEN_MOD,
      BATHROOM_LUX,
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 3800,
    location: "Kolkata",
    country: "India",
    category: "iconic cities",
    geometry: { type: "Point", coordinates: [88.3639, 22.5726] },
  },
  {
    legacyTitles: ["Peaceful Coffee Estate Stay", "Cottage in Kalimpong"],
    title: "Cottage in Kalimpong",
    description: "Perched on a quiet pine-covered ridge in Kalimpong with panoramic valley mist. Enjoy cozy timber interiors, a warm country kitchen, modern heated bathroom, and sunrise terrace views.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1600&q=85",
      LIVING_COZY,
      KITCHEN_WARM,
      BATHROOM_MOD,
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 4600,
    location: "Kalimpong",
    country: "India",
    category: "mountains",
    geometry: { type: "Point", coordinates: [88.4695, 27.0594] },
  },
  {
    legacyTitles: ["Charming Tea Garden Bungalow", "Apartment in Darjeeling"],
    title: "Apartment in Darjeeling",
    description: "Wake up to endless tea estates and crisp Himalayan air right outside your balcony. Includes plush bedding, a bright soaking-tub bathroom, cozy kitchen, and unobstructed mountain vistas.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1600&q=85",
      LIVING_BRIGHT,
      KITCHEN_WARM,
      BATHROOM_MOD,
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 3700,
    location: "Darjeeling",
    country: "India",
    category: "mountains",
    geometry: { type: "Point", coordinates: [88.2627, 27.041] },
  },
  {
    legacyTitles: ["Cozy Beachfront Villa", "Beach Villa in Goa"],
    title: "Beach Villa in Goa",
    description: "Escape to this sunlit beachfront villa in Goa with private beach access, breezy bedrooms, a modern spa-style bathroom, fully equipped coastal kitchen, and golden sunset views.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1600&q=85",
      LIVING_BRIGHT,
      KITCHEN_MOD,
      BATHROOM_LUX,
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 5200,
    location: "Goa",
    country: "India",
    category: "beach",
    geometry: { type: "Point", coordinates: [73.8567, 15.2993] },
  },
  {
    legacyTitles: ["Rustic Wooden Treehouse", "Seaside Home in Puri"],
    title: "Seaside Home in Puri",
    description: "Just a short stroll from the golden shoreline of Puri, this breezy coastal home blends modern comfort with serene ocean views, a spacious bedroom, clean kitchen, and rain-shower bathroom.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=85",
      LIVING_COZY,
      KITCHEN_MOD,
      BATHROOM_LUX,
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 3400,
    location: "Puri",
    country: "India",
    category: "beach",
    geometry: { type: "Point", coordinates: [85.8312, 19.8135] },
  },
  {
    legacyTitles: ["Heritage Haveli Experience", "Heritage Stay in Varanasi"],
    title: "Heritage Stay in Varanasi",
    description: "Steps from the sacred ghats of Varanasi, experience timeless architecture with rooftop river views, thoughtfully restored rooms, a warm kitchenette, and modern ensuite bath.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=85",
      LIVING_COZY,
      KITCHEN_WARM,
      BATHROOM_LUX,
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 4500,
    location: "Varanasi",
    country: "India",
    category: "castles",
    geometry: { type: "Point", coordinates: [82.9739, 25.3176] },
  },
  {
    legacyTitles: ["French Quarter Heritage Stay", "Haveli in Lucknow"],
    title: "Haveli in Lucknow",
    description: "Discover Nawabi hospitality inside a restored courtyard haveli in Lucknow. Crafted with arched verandas, plush heritage suites, a full kitchen, and spa-inspired modern bathrooms.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1600&q=85",
      LIVING_BRIGHT,
      KITCHEN_WARM,
      BATHROOM_LUX,
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 4800,
    location: "Lucknow",
    country: "India",
    category: "iconic cities",
    geometry: { type: "Point", coordinates: [80.9462, 26.8467] },
  },
  {
    legacyTitles: ["Minimalist Studio Loft", "Home in Bolpur Sriniketan"],
    title: "Home in Bolpur Sriniketan",
    description: "Spacious two-story homestay surrounded by greenery in Bolpur Sriniketan. Complete with an airy balcony lounge, cozy bedrooms, private kitchen, crisp bathroom, and peaceful village ambiance.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1600&q=85",
      LIVING_BRIGHT,
      KITCHEN_WARM,
      BATHROOM_MOD,
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 5000,
    location: "Bolpur Sriniketan",
    country: "India",
    category: "rooms",
    geometry: { type: "Point", coordinates: [87.6908, 23.6687] },
  },
  {
    legacyTitles: ["Serene Mountain Cottage", "Mountain Cabin in Manali"],
    title: "Mountain Cabin in Manali",
    description: "Enjoy peaceful pine forest views and crisp mountain air in this charming Manali wooden cabin featuring a heated stone bathroom, warm timber kitchen, and snow-dusted valley vistas.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=85",
      LIVING_COZY,
      KITCHEN_WARM,
      BATHROOM_MOD,
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 3200,
    location: "Manali",
    country: "India",
    category: "mountains",
    geometry: { type: "Point", coordinates: [77.1887, 32.2432] },
  },
  {
    legacyTitles: ["Luxury Houseboat Stay", "Backwater Houseboat in Alleppey"],
    title: "Backwater Houseboat in Alleppey",
    description: "Float through tranquility on the Alleppey backwaters with private deck dining, an ensuite wooden-finish bathroom, onboard Kerala kitchen, and lush palm-lined canal views.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1600&q=85",
      LIVING_COZY,
      KITCHEN_WARM,
      BATHROOM_MOD,
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 5500,
    location: "Alleppey",
    country: "India",
    category: "houseboats",
    geometry: { type: "Point", coordinates: [76.3388, 9.4981] },
  },
  {
    legacyTitles: ["Scenic Lakeview Resort Suite", "Lakeview Suite in Udaipur"],
    title: "Lakeview Suite in Udaipur",
    description: "Panoramic views of Udaipur's Lake Pichola with luxury poolside lounging, marble bathroom, gourmet kitchenette, and romantic water-facing terraces.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1600&q=85",
      LIVING_BRIGHT,
      KITCHEN_MOD,
      BATHROOM_LUX,
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 7000,
    location: "Udaipur",
    country: "India",
    category: "pools",
    geometry: { type: "Point", coordinates: [73.6821, 24.5854] },
  },
  {
    legacyTitles: ["Snowview Himalayan Homestay", "Hilltop Stay in Shimla"],
    title: "Hilltop Stay in Shimla",
    description: "Cozy Shimla home surrounded by apple orchards with a warm modern bathroom, homestyle kitchen, and unobstructed views of snow-capped Himalayan peaks.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1600&q=85",
      LIVING_COZY,
      KITCHEN_WARM,
      BATHROOM_LUX,
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 3000,
    location: "Shimla",
    country: "India",
    category: "farms",
    geometry: { type: "Point", coordinates: [77.1734, 31.1048] },
  },
  {
    legacyTitles: ["Desert Glamping Luxury Tent", "Desert Camp in Jaisalmer"],
    title: "Desert Camp in Jaisalmer",
    description: "Experience Jaisalmer desert safaris, cultural evenings, and stargazing in luxury Swiss tents with private ensuite bathrooms, outdoor dining prep, and golden dune views.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1600&q=85",
      LIVING_COZY,
      KITCHEN_WARM,
      BATHROOM_MOD,
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 4200,
    location: "Jaisalmer",
    country: "India",
    category: "deserts",
    geometry: { type: "Point", coordinates: [70.9126, 26.9157] },
  },
  {
    legacyTitles: ["Riverside Wooden Chalet", "Riverside Cabin in Rishikesh"],
    title: "Riverside Cabin in Rishikesh",
    description: "Relax by the rushing Rishikesh river with a private bonfire setup, clean modern bathroom, kitchenette for fresh meals, and serene foothills scenery.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1600&q=85",
      LIVING_BRIGHT,
      KITCHEN_WARM,
      BATHROOM_MOD,
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1600&q=85"
    ),
    price: 3500,
    location: "Rishikesh",
    country: "India",
    category: "camping",
    geometry: { type: "Point", coordinates: [78.2676, 30.0869] },
  },
];

module.exports = { data: sampleListings };
