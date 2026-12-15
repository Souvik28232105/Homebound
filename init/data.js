const BATHROOM_LUX = "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=3840&q=95";
const BATHROOM_MOD = "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=3840&q=95";
const KITCHEN_MOD = "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=3840&q=95";
const KITCHEN_WARM = "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=3840&q=95";

function buildGallery(coverUrl, bathroomUrl, kitchenUrl, viewUrl) {
  return {
    image: { filename: "listingimage", url: coverUrl },
    images: [
      { filename: "listingimage-cover", url: coverUrl },
      { filename: "listingimage-bathroom", url: bathroomUrl },
      { filename: "listingimage-kitchen", url: kitchenUrl },
      { filename: "listingimage-view", url: viewUrl },
    ],
  };
}

const sampleListings = [
  {
    title: "Cozy Beachfront Villa",
    description: "Escape to this sunlit beachfront villa in Goa with private beach access, airy bedrooms, a modern spa-style bathroom, a fully equipped coastal kitchen, and panoramic ocean sunset views.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_LUX,
      KITCHEN_MOD,
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 4500,
    location: "Goa",
    country: "India",
    category: "beach",
    geometry: { type: "Point", coordinates: [73.8567, 15.2993] },
  },
  {
    title: "Serene Mountain Cottage",
    description: "Enjoy peaceful pine forest views and crisp mountain air in this charming Manali wooden cottage featuring a heated stone bathroom, warm timber kitchen, and snow-dusted valley vistas.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_MOD,
      KITCHEN_WARM,
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 3200,
    location: "Manali",
    country: "India",
    category: "mountains",
    geometry: { type: "Point", coordinates: [77.1887, 32.2432] },
  },
  {
    title: "Heritage Haveli Experience",
    description: "Step back in time in Jaipur with traditional Rajasthani architecture, courtyard dining, regal suites, marble-clad bathrooms, a curated chef's kitchen, and palace terrace views.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_LUX,
      KITCHEN_WARM,
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 6000,
    location: "Jaipur",
    country: "India",
    category: "castles",
    geometry: { type: "Point", coordinates: [75.7873, 26.9124] },
  },
  {
    title: "Luxury Houseboat Stay",
    description: "Float through tranquility on the Alleppey backwaters with private deck dining, an ensuite wooden-finish bathroom, onboard Kerala kitchen, and lush palm-lined canal views.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_MOD,
      KITCHEN_WARM,
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 5500,
    location: "Alleppey",
    country: "India",
    category: "houseboats",
    geometry: { type: "Point", coordinates: [76.3388, 9.4981] },
  },
  {
    title: "Modern City Apartment",
    description: "Located in the heart of Bangalore with easy access to cafes and metro, featuring a sleek rain-shower bathroom, modular kitchen, and an open balcony overlooking the skyline.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_LUX,
      KITCHEN_MOD,
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 2800,
    location: "Bangalore",
    country: "India",
    category: "iconic cities",
    geometry: { type: "Point", coordinates: [77.5946, 12.9716] },
  },
  {
    title: "Charming Tea Garden Bungalow",
    description: "Wake up to endless green tea plantations and cool Darjeeling mist right outside your balcony, with a bright soaking-tub bathroom, cozy kitchen, and Himalayan sunrise views.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_MOD,
      KITCHEN_WARM,
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 3800,
    location: "Darjeeling",
    country: "India",
    category: "farms",
    geometry: { type: "Point", coordinates: [88.2627, 27.041] },
  },
  {
    title: "Desert Glamping Luxury Tent",
    description: "Experience Jaisalmer desert safaris, cultural evenings, and stargazing in luxury Swiss tents with private ensuite bathrooms, outdoor dining prep, and golden dune views.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_MOD,
      KITCHEN_WARM,
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 4200,
    location: "Jaisalmer",
    country: "India",
    category: "deserts",
    geometry: { type: "Point", coordinates: [70.9126, 26.9157] },
  },
  {
    title: "Riverside Wooden Chalet",
    description: "Relax by the rushing Rishikesh river with a private bonfire setup, clean modern bathroom, kitchenette for fresh meals, and serene foothills scenery.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_MOD,
      KITCHEN_WARM,
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 3500,
    location: "Rishikesh",
    country: "India",
    category: "camping",
    geometry: { type: "Point", coordinates: [78.2676, 30.0869] },
  },
  {
    title: "French Quarter Heritage Stay",
    description: "A sunlit Pondicherry colonial villa with French windows, vintage decor, a spa-inspired bathroom, full kitchen, and breezy promenade views minutes from the beach.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_LUX,
      KITCHEN_MOD,
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 4800,
    location: "Pondicherry",
    country: "India",
    category: "rooms",
    geometry: { type: "Point", coordinates: [79.8083, 11.9416] },
  },
  {
    title: "Scenic Lakeview Resort Suite",
    description: "Panoramic views of Udaipur's Lake Pichola with luxury poolside lounging, marble bathroom, gourmet kitchenette, and romantic water-facing terraces.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_LUX,
      KITCHEN_MOD,
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 7000,
    location: "Udaipur",
    country: "India",
    category: "pools",
    geometry: { type: "Point", coordinates: [73.6821, 24.5854] },
  },
  {
    title: "Minimalist Studio Loft",
    description: "Compact, design-forward Mumbai studio loft ideal for solo travelers and remote workers, with a crisp modern bathroom, fully stocked kitchen, and city skyline views.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_MOD,
      KITCHEN_MOD,
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 2500,
    location: "Mumbai",
    country: "India",
    category: "trending",
    geometry: { type: "Point", coordinates: [72.8777, 19.076] },
  },
  {
    title: "Rustic Wooden Treehouse",
    description: "Stay elevated above Wayanad's forest canopy with natural greenery, birdsong, a private modern bathroom, cozy kitchen nook, and misty valley overlooks.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_MOD,
      KITCHEN_WARM,
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 5000,
    location: "Wayanad",
    country: "India",
    category: "farms",
    geometry: { type: "Point", coordinates: [76.132, 11.6854] },
  },
  {
    title: "Snowview Himalayan Homestay",
    description: "Cozy Shimla home surrounded by apple orchards with a warm modern bathroom, homestyle kitchen, and unobstructed views of snow-capped Himalayan peaks.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_LUX,
      KITCHEN_WARM,
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 3000,
    location: "Shimla",
    country: "India",
    category: "mountains",
    geometry: { type: "Point", coordinates: [77.1734, 31.1048] },
  },
  {
    title: "Peaceful Coffee Estate Stay",
    description: "Nestled inside a private Coorg coffee plantation, complete with estate walks, ensuite bathroom, country kitchen, and lush misty hill views.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_MOD,
      KITCHEN_WARM,
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 3600,
    location: "Coorg",
    country: "India",
    category: "farms",
    geometry: { type: "Point", coordinates: [75.7382, 12.3375] },
  },
  {
    title: "Tropical Island Villa",
    description: "Private Andaman Islands villa with turquoise water views, coral reef diving nearby, a sunlit luxury bathroom, open kitchen, and white-sand shorefront.",
    ...buildGallery(
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=3840&q=95",
      BATHROOM_LUX,
      KITCHEN_MOD,
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=3840&q=95"
    ),
    price: 8500,
    location: "Andaman Islands",
    country: "India",
    category: "islands",
    geometry: { type: "Point", coordinates: [92.6586, 11.6233] },
  },
];

module.exports = { data: sampleListings };
