import { drizzle } from "drizzle-orm/mysql2";
import type { MySql2Database } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { eq, and, ne, gte, lte, or, sql } from "drizzle-orm";
import {
  users,
  rooms,
  bookings,
  payments,
  type InsertUser,
  type Room,
  type InsertRoom,
  type InsertBooking,
  type Booking,
  type InsertPayment,
  type Payment,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

// Connection singleton
let _db: MySql2Database | null = null;
let _connection: mysql.Connection | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _connection = await mysql.createConnection(process.env.DATABASE_URL);
      _db = drizzle(_connection);
    } catch (error) {
      console.error("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

function requireDb(db: MySql2Database | null): MySql2Database {
  if (!db) {
    throw new Error("Database not available");
  }
  return db;
}

// Helper: get last inserted row (MySQL doesn't support RETURNING)
async function getLastInsertId(db: MySql2Database): Promise<number> {
  const result = await db.execute(sql`SELECT LAST_INSERT_ID() as id`);
  // MySQL2 execute returns [rows, fields] – first element contains our data
  const rows = (result as unknown as [Array<{ id: number }>])[0];
  return rows[0]?.id ?? 0;
}

// ============ USER OPERATIONS ============
export async function upsertUser(
  user: InsertUser & {
    name?: string | null;
    email?: string | null;
    loginMethod?: string | null;
  }
): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = requireDb(await getDb());

  try {
    const values: InsertUser = {
      openId: user.openId,
      // @ts-ignore
      role: "user",
    };

    if (user.name !== undefined) values.name = user.name;
    if (user.email !== undefined) values.email = user.email;
    if (user.password !== undefined) values.password = user.password;
    if (user.loginMethod !== undefined) values.loginMethod = user.loginMethod;
    if (user.role !== undefined) values.role = user.role;
    if (user.lastSignedIn !== undefined)
      values.lastSignedIn = user.lastSignedIn;

    if (user.role === undefined && user.openId === ENV.ownerOpenId) {
      values.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    await db
      .insert(users)
      .values(values)
      .onDuplicateKeyUpdate({
        set: {
          name: values.name,
          email: values.email,
          password: values.password,
          loginMethod: values.loginMethod,
          role: values.role,
          lastSignedIn: values.lastSignedIn,
          updatedAt: new Date(),
        },
      });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = requireDb(await getDb());

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByEmail(email: string) {
  const db = requireDb(await getDb());

  const result = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(userId: number) {
  const db = requireDb(await getDb());

  const result = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ ROOM OPERATIONS ============
export async function getAllRooms(): Promise<Room[]> {
  const db = requireDb(await getDb());

  return await db.select().from(rooms);
}

export async function getRoomById(roomId: number): Promise<Room | undefined> {
  const db = requireDb(await getDb());

  const result = await db
    .select()
    .from(rooms)
    .where(eq(rooms.id, roomId))
    .limit(1);
  return result[0];
}

export async function getAvailableRooms(
  checkIn: Date,
  checkOut: Date,
  roomType?: string
): Promise<Room[]> {
  const db = requireDb(await getDb());

  // Get bookings that overlap with the requested dates
  const overlappingBookings = await db
    .select()
    .from(bookings)
    .where(
      and(
        ne(bookings.status, "cancelled"),
        or(
          and(
            gte(bookings.checkInDate, checkIn),
            lte(bookings.checkInDate, checkOut)
          ),
          and(
            gte(bookings.checkOutDate, checkIn),
            lte(bookings.checkOutDate, checkOut)
          ),
          and(
            lte(bookings.checkInDate, checkIn),
            gte(bookings.checkOutDate, checkOut)
          )
        )
      )
    );

  const bookedRoomIds = new Set(overlappingBookings.map(b => b.roomId));

  const allRooms = await db
    .select()
    .from(rooms)
    .where(eq(rooms.isAvailable, true));

  let availableRooms = allRooms.filter(room => !bookedRoomIds.has(room.id));

  if (roomType) {
    availableRooms = availableRooms.filter(room => room.roomType === roomType);
  }

  return availableRooms;
}

export async function createRoom(room: InsertRoom): Promise<Room> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(rooms).values(room);
  const id = await getLastInsertId(db);
  const created = await getRoomById(id);
  if (!created) throw new Error("Failed to retrieve created room");
  return created;
}

export async function updateRoom(
  roomId: number,
  updates: Partial<InsertRoom>
): Promise<Room | undefined> {
  const db = requireDb(await getDb());

  // @ts-ignore
  const { id, ...safeUpdates } = updates;

  await db
    .update(rooms)
    .set({ ...safeUpdates, updatedAt: new Date() })
    .where(eq(rooms.id, roomId));

  return getRoomById(roomId);
}

export async function deleteRoom(roomId: number): Promise<boolean> {
  const db = requireDb(await getDb());

  await db.delete(rooms).where(eq(rooms.id, roomId));
  return true;
}

// ============ BOOKING OPERATIONS ============
export async function createBooking(booking: InsertBooking): Promise<Booking> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(bookings).values(booking);
  const id = await getLastInsertId(db);
  const created = await getBookingById(id);
  if (!created) throw new Error("Failed to retrieve created booking");
  return created;
}

export async function getBookingById(
  bookingId: number
): Promise<Booking | undefined> {
  const db = requireDb(await getDb());

  const result = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, bookingId))
    .limit(1);
  return result[0];
}

export async function getUserBookings(userId: number): Promise<Booking[]> {
  const db = requireDb(await getDb());

  return await db.select().from(bookings).where(eq(bookings.userId, userId));
}

export async function getAllBookings(): Promise<Booking[]> {
  const db = requireDb(await getDb());

  return await db.select().from(bookings);
}

export async function updateBooking(
  bookingId: number,
  updates: Partial<InsertBooking>
): Promise<Booking | undefined> {
  const db = requireDb(await getDb());

  await db
    .update(bookings)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(bookings.id, bookingId));

  return getBookingById(bookingId);
}

export async function cancelBooking(
  bookingId: number
): Promise<Booking | undefined> {
  return await updateBooking(bookingId, { status: "cancelled" });
}

// ============ PAYMENT OPERATIONS ============
export async function createPayment(payment: InsertPayment): Promise<Payment> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(payments).values(payment);
  const id = await getLastInsertId(db);
  const created = await getPaymentById(id);
  if (!created) throw new Error("Failed to retrieve created payment");
  return created;
}

export async function getPaymentById(
  paymentId: number
): Promise<Payment | undefined> {
  const db = requireDb(await getDb());

  const result = await db
    .select()
    .from(payments)
    .where(eq(payments.id, paymentId))
    .limit(1);
  return result[0];
}

export async function getPaymentByBookingId(
  bookingId: number
): Promise<Payment | undefined> {
  const db = requireDb(await getDb());

  const result = await db
    .select()
    .from(payments)
    .where(eq(payments.bookingId, bookingId))
    .limit(1);
  return result[0];
}

export async function updatePayment(
  paymentId: number,
  updates: Partial<InsertPayment>
): Promise<Payment | undefined> {
  const db = requireDb(await getDb());

  await db
    .update(payments)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(payments.id, paymentId));

  return getPaymentById(paymentId);
}
