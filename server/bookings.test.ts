import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(role: "user" | "admin" = "user"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: { origin: "https://test.example.com" },
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("Bookings API", () => {
  let testRoomId: number;

  beforeAll(async () => {
    // Get a room ID from the database for testing
    const rooms = await db.getAllRooms();
    if (rooms && rooms.length > 0) {
      testRoomId = rooms[0].id;
    } else {
      testRoomId = 1; // Fallback if no rooms exist
    }
  });

  it("should check room availability", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() + 7); // 7 days from now
    const checkOut = new Date();
    checkOut.setDate(checkOut.getDate() + 10); // 10 days from now

    const result = await caller.rooms.checkAvailability({
      checkIn,
      checkOut,
      roomType: "deluxe",
    });

    expect(Array.isArray(result)).toBe(true);
  });

  it("should create a booking", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const checkInDate = new Date();
    checkInDate.setDate(checkInDate.getDate() + 90); // 90 days from now to avoid conflicts
    const checkOutDate = new Date();
    checkOutDate.setDate(checkOutDate.getDate() + 93); // 93 days from now

    const booking = await caller.bookings.create({
      roomId: testRoomId,
      checkInDate,
      checkOutDate,
      numberOfGuests: 2,
      guestName: "Test Guest",
      guestEmail: "guest@example.com",
      guestPhone: "+1234567890",
      totalPrice: "599.00",
      specialRequests: "Test booking",
    });

    expect(booking).toBeDefined();
    expect(booking.id).toBeGreaterThan(0);
    expect(booking.guestName).toBe("Test Guest");
    expect(booking.status).toBe("pending");
    expect(booking.paymentStatus).toBe("pending");
  });

  it("should retrieve user bookings", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const bookings = await caller.bookings.myBookings();

    expect(Array.isArray(bookings)).toBe(true);
  });

  it("should allow admin to view all bookings", async () => {
    const ctx = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);

    const bookings = await caller.bookings.allBookings();

    expect(Array.isArray(bookings)).toBe(true);
  });
});
