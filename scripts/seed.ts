import postgres from "postgres";

const DATABASE_URL = process.env.DATABASE_URL || "";

async function seed() {
    console.log("🌱 Starting database seed...");

    const client = postgres(DATABASE_URL);

    try {
        // Insert sample rooms
        await client`
      INSERT INTO rooms (name, description, "roomType", "pricePerNight", "maxGuests", "bedType", size, photos, amenities, "isAvailable")
      VALUES 
        (
          'Deluxe Ocean View',
          'Experience luxury with breathtaking ocean views from your private balcony. This spacious room features modern amenities and elegant décor.',
          'deluxe',
          299.99,
          2,
          'King',
          450,
          '["https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800", "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800"]'::jsonb,
          '["WiFi", "TV", "Mini Bar", "Ocean View", "Balcony", "Air Conditioning"]'::jsonb,
          true
        ),
        (
          'Presidential Suite',
          'The pinnacle of luxury. Our Presidential Suite offers unmatched elegance with a separate living area, dining space, and panoramic city views.',
          'presidential',
          899.99,
          4,
          '2 King',
          1200,
          '["https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800", "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800"]'::jsonb,
          '["WiFi", "TV", "Mini Bar", "City View", "Jacuzzi", "Butler Service", "Kitchen", "Living Room"]'::jsonb,
          true
        ),
        (
          'Executive Suite',
          'Perfect for business travelers. Spacious work area, high-speed internet, and premium amenities ensure productivity and comfort.',
          'suite',
          499.99,
          2,
          'Queen',
          600,
          '["https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800", "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800"]'::jsonb,
          '["WiFi", "TV", "Work Desk", "Coffee Maker", "Safe", "Air Conditioning"]'::jsonb,
          true
        ),
        (
          'Penthouse Paradise',
          'Our exclusive penthouse offers 360-degree views, private terrace, and world-class amenities for the ultimate luxury experience.',
          'penthouse',
          1299.99,
          6,
          '3 King',
          2000,
          '["https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=800", "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800"]'::jsonb,
          '["WiFi", "TV", "Mini Bar", "Panoramic View", "Private Terrace", "Jacuzzi", "Full Kitchen", "Home Theater"]'::jsonb,
          true
        )
      ON CONFLICT DO NOTHING
    `;

        console.log("✅ Successfully seeded 4 rooms");
        console.log("🎉 Database seed complete!");

    } catch (error) {
        console.error("❌ Seed failed:", error);
        throw error;
    } finally {
        await client.end();
    }
}

seed()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
