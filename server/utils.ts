import { TRPCError } from "@trpc/server";
import Stripe from "stripe";
import * as db from "./db";
import type { Booking, User } from "../drizzle/schema";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { sdk } from "./_core/sdk";
import type { Request, Response } from "express";

/**
 * Fetch a booking and verify the requesting user has access.
 * Throws NOT_FOUND when the booking doesn't exist and FORBIDDEN
 * when the user is neither the owner nor an admin.
 */
export async function fetchBookingForUser(
  bookingId: number,
  user: User
): Promise<Booking> {
  const booking = await db.getBookingById(bookingId);
  if (!booking) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Booking not found" });
  }
  if (user.role !== "admin" && booking.userId !== user.id) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
  }
  return booking;
}

/**
 * Sign and set the session cookie after login or signup.
 */
export async function setSessionCookie(
  user: User,
  req: Request,
  res: Response
): Promise<void> {
  const token = await sdk.signSession({
    openId: user.openId,
    appId: process.env.VITE_APP_ID || "local-app",
    name: user.name || user.email || user.openId,
  });
  const cookieOptions = getSessionCookieOptions(req);
  res.cookie(COOKIE_NAME, token, cookieOptions);
}

let _stripe: Stripe | null = null;

/** Shared Stripe client singleton. */
export function getStripeClient(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");
  }
  return _stripe;
}
