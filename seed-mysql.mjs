import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL not found in .env");
  process.exit(1);
}

const sampleRooms = [
  {
    name: "Suite Akwa Deluxe",
    description:
      "Une chambre chaleureuse inspiree des belles adresses de Douala, avec textures naturelles, grand lit king size et atmosphere lumineuse pour un sejour premium.",
    roomType: "deluxe",
    pricePerNight: "299.00",
    maxGuests: 2,
    bedType: "King",
    size: 45,
    photos: JSON.stringify(["/images/room-1.jpg", "/images/room-2.jpg"]),
    amenities: JSON.stringify([
      "WiFi",
      "Smart TV",
      "Mini Bar",
      "Climatisation",
      "Coffre-fort",
      "Petit-dejeuner",
    ]),
    isAvailable: 1,
  },
  {
    name: "Suite Bonanjo Executive",
    description:
      "Un espace elegant pense pour les voyageurs d'affaires au Cameroun, avec salon separe, salle de bain contemporaine et finition haut de gamme.",
    roomType: "suite",
    pricePerNight: "499.00",
    maxGuests: 3,
    bedType: "King + Sofa Bed",
    size: 65,
    photos: JSON.stringify(["/images/room-2.jpg", "/images/lobby.jpg"]),
    amenities: JSON.stringify([
      "WiFi",
      "Smart TV",
      "Mini Bar",
      "Machine a cafe",
      "Climatisation",
      "Salon prive",
      "Baignoire spa",
    ]),
    isAvailable: 1,
  },
  {
    name: "Suite Wouri Presidentielle",
    description:
      "Une suite signature aux volumes genereux, inspiree des hotels premium du littoral camerounais, avec terrasse privee et espace de reception.",
    roomType: "presidential",
    pricePerNight: "999.00",
    maxGuests: 4,
    bedType: "King + Queen",
    size: 120,
    photos: JSON.stringify(["/images/room-3.jpg", "/images/exterior.jpg"]),
    amenities: JSON.stringify([
      "WiFi",
      "Smart TV",
      "Cuisine equipee",
      "Service majordome",
      "Terrasse privee",
      "Salle a manger",
      "Douche vapeur",
    ]),
    isAvailable: 1,
  },
  {
    name: "Penthouse Mont Febe",
    description:
      "Le sommet de l'experience KH Hotel avec de grands panoramas, un salon de prestige et une ambiance inspiree des plus beaux sejours de Yaounde.",
    roomType: "penthouse",
    pricePerNight: "1999.00",
    maxGuests: 6,
    bedType: "2 Kings + 2 Queens",
    size: 200,
    photos: JSON.stringify(["/images/hero.jpg", "/images/lobby.jpg"]),
    amenities: JSON.stringify([
      "WiFi",
      "Smart TV",
      "Cuisine equipee",
      "Service majordome",
      "Terrasse privee",
      "Salle a manger",
      "Cinema prive",
      "Conciergerie 24h/24",
    ]),
    isAvailable: 1,
  },
  {
    name: "Chambre Bassa Signature",
    description:
      "Une chambre cosy au style contemporain africain, entre sobriete elegante, matieres chaleureuses et confort essentiel pour les courts sejours.",
    roomType: "deluxe",
    pricePerNight: "349.00",
    maxGuests: 2,
    bedType: "Queen",
    size: 40,
    photos: JSON.stringify(["/images/room-1.jpg", "/images/lobby.jpg"]),
    amenities: JSON.stringify([
      "WiFi",
      "Smart TV",
      "Mini Bar",
      "Machine a cafe",
      "Coffre-fort",
      "Climatisation",
      "Douche pluie",
    ]),
    isAvailable: 1,
  },
  {
    name: "Suite Ebano Premium",
    description:
      "Une suite chic a l'esprit tropical et business class, avec coin salon, finitions bois et confort ideal pour une escapade urbaine au Cameroun.",
    roomType: "suite",
    pricePerNight: "699.00",
    maxGuests: 2,
    bedType: "Circular King",
    size: 75,
    photos: JSON.stringify(["/images/room-2.jpg", "/images/hero.jpg"]),
    amenities: JSON.stringify([
      "WiFi",
      "Smart TV",
      "Bar prive",
      "Machine a cafe",
      "Coffre-fort",
      "Climatisation",
      "Salle de bain premium",
    ]),
    isAvailable: 1,
  },
];

async function seedRooms() {
  const connection = await mysql.createConnection(DATABASE_URL);
  console.log("Connected to database");

  try {
    const [existing] = await connection.execute(
      "SELECT COUNT(*) as count FROM rooms"
    );
    const count = existing[0].count;

    if (count > 0) {
      console.log(
        `Found ${count} existing room(s). Skipping seed to avoid duplicates.`
      );
      console.log("Delete existing rooms first if you want to re-seed.");
      return;
    }

    console.log("Seeding rooms...\n");

    for (const room of sampleRooms) {
      await connection.execute(
        `INSERT INTO rooms (name, description, roomType, pricePerNight, maxGuests, bedType, size, photos, amenities, isAvailable, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          room.name,
          room.description,
          room.roomType,
          room.pricePerNight,
          room.maxGuests,
          room.bedType,
          room.size,
          room.photos,
          room.amenities,
          room.isAvailable,
        ]
      );
      console.log(`Created: ${room.name} - ${room.pricePerNight} base/night`);
    }

    console.log(`\n${sampleRooms.length} chambres creees avec succes.`);
  } catch (error) {
    console.error("Erreur lors du seeding:", error.message);
    throw error;
  } finally {
    await connection.end();
    console.log("Connexion fermee.");
  }
}

seedRooms()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
