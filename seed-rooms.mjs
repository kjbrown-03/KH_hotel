import { drizzle } from "drizzle-orm/mysql2";
import { rooms } from "./drizzle/schema.js";

const db = drizzle(process.env.DATABASE_URL);

const sampleRooms = [
  {
    name: "Royal Deluxe Suite",
    description: "Experience timeless elegance in our Royal Deluxe Suite. Featuring Art Deco furnishings, a king-size bed, and stunning city views, this 45m² sanctuary offers the perfect blend of classic luxury and modern comfort.",
    roomType: "deluxe",
    pricePerNight: "299.00",
    maxGuests: 2,
    bedType: "King",
    size: 45,
    photos: ["/images/room-1.jpg", "/images/room-2.jpg"],
    amenities: ["WiFi", "Smart TV", "Mini Bar", "Coffee Machine", "Safe", "Air Conditioning"],
    isAvailable: true,
  },
  {
    name: "Grand Executive Suite",
    description: "Indulge in sophistication with our Grand Executive Suite. This spacious 65m² retreat features a separate living area, marble bathroom with spa tub, and exclusive access to our executive lounge.",
    roomType: "suite",
    pricePerNight: "499.00",
    maxGuests: 3,
    bedType: "King + Sofa Bed",
    size: 65,
    photos: ["/images/room-2.jpg", "/images/room-3.jpg"],
    amenities: ["WiFi", "Smart TV", "Mini Bar", "Nespresso Machine", "Safe", "Air Conditioning", "Spa Bath", "Executive Lounge Access"],
    isAvailable: true,
  },
  {
    name: "Presidential Penthouse",
    description: "The epitome of luxury living. Our Presidential Penthouse spans 120m² across two levels, featuring a private terrace, dining room, and butler service. Every detail reflects the grandeur of the Art Deco era.",
    roomType: "presidential",
    pricePerNight: "999.00",
    maxGuests: 4,
    bedType: "King + Queen",
    size: 120,
    photos: ["/images/room-3.jpg", "/images/lobby.jpg"],
    amenities: ["WiFi", "Smart TV", "Full Kitchen", "Butler Service", "Private Terrace", "Dining Room", "Spa Bath", "Steam Shower", "Executive Lounge Access"],
    isAvailable: true,
  },
  {
    name: "Imperial Penthouse",
    description: "The crown jewel of KH Hotel. This extraordinary 200m² residence offers panoramic views, a grand piano, private cinema, and 24/7 concierge service. The ultimate expression of Art Deco opulence.",
    roomType: "penthouse",
    pricePerNight: "1999.00",
    maxGuests: 6,
    bedType: "2 Kings + 2 Queens",
    size: 200,
    photos: ["/images/hero.jpg", "/images/exterior.jpg"],
    amenities: ["WiFi", "Smart TV", "Full Kitchen", "Butler Service", "Private Terrace", "Dining Room", "Spa Bath", "Steam Shower", "Private Cinema", "Grand Piano", "Wine Cellar", "24/7 Concierge"],
    isAvailable: true,
  },
  {
    name: "Art Deco Deluxe",
    description: "A tribute to the golden age of design. This 40m² room showcases authentic Art Deco elements with geometric patterns, rich textures, and a sophisticated color palette of black and gold.",
    roomType: "deluxe",
    pricePerNight: "349.00",
    maxGuests: 2,
    bedType: "Queen",
    size: 40,
    photos: ["/images/room-1.jpg"],
    amenities: ["WiFi", "Smart TV", "Mini Bar", "Coffee Machine", "Safe", "Air Conditioning", "Rainfall Shower"],
    isAvailable: true,
  },
  {
    name: "Gatsby Suite",
    description: "Step into the roaring twenties with our Gatsby Suite. This 75m² masterpiece features a circular bed, champagne bar, and a bathroom adorned with gold fixtures and marble finishes.",
    roomType: "suite",
    pricePerNight: "699.00",
    maxGuests: 2,
    bedType: "Circular King",
    size: 75,
    photos: ["/images/room-2.jpg"],
    amenities: ["WiFi", "Smart TV", "Champagne Bar", "Nespresso Machine", "Safe", "Air Conditioning", "Gold Fixtures", "Marble Bath", "Executive Lounge Access"],
    isAvailable: true,
  },
];

async function seedRooms() {
  try {
    console.log("Seeding rooms...");
    
    for (const room of sampleRooms) {
      await db.insert(rooms).values(room);
      console.log(`✓ Added: ${room.name}`);
    }
    
    console.log("\n✅ Successfully seeded all rooms!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding rooms:", error);
    process.exit(1);
  }
}

seedRooms();
