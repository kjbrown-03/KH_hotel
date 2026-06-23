import Stripe from "stripe";
import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import * as emailService from "./email-service";

let _stripe: Stripe | null = null;
function getStripe(): Stripe {
  if (!_stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Stripe is not configured" });
    }
    _stripe = new Stripe(key);
  }
  return _stripe;
}
const XAF_EXCHANGE_RATE = 655.957;

export const stripeRouter = router({
  createCheckoutSession: protectedProcedure
    .input(z.object({
      bookingId: z.number(),
      origin: z.string().url(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Get booking details
      const booking = await db.getBookingById(input.bookingId);
      if (!booking) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
      }

      // Verify booking belongs to user
      if (booking.userId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
      }

      // Get room details
      const room = await db.getRoomById(booking.roomId);
      if (!room) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Room not found' });
      }

      const origin = input.origin;
      const stripeImages = room.photos
        .filter(photo => /^https?:\/\//.test(photo) || photo.startsWith("/"))
        .map(photo =>
          photo.startsWith("/") ? `${origin}${photo}` : photo
        )
        .slice(0, 1);
      const localizedAmount = Math.round(
        parseFloat(booking.totalPrice) * XAF_EXCHANGE_RATE
      );

      try {
        // Create Stripe checkout session
        const session = await getStripe().checkout.sessions.create({
          payment_method_types: ['card'],
          line_items: [
            {
              price_data: {
                currency: 'xaf',
                product_data: {
                  name: room.name,
                  description: `${booking.numberOfGuests} guests, Check-in: ${new Date(booking.checkInDate).toLocaleDateString()}, Check-out: ${new Date(booking.checkOutDate).toLocaleDateString()}`,
                  images: stripeImages,
                },
                unit_amount: localizedAmount,
              },
              quantity: 1,
            },
          ],
          mode: 'payment',
          success_url: `${origin}/booking-success?booking_id=${booking.id}&session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${origin}/payment/${booking.id}`,
          customer_email: booking.guestEmail,
          client_reference_id: ctx.user.id.toString(),
          metadata: {
            booking_id: booking.id.toString(),
            user_id: ctx.user.id.toString(),
            customer_email: booking.guestEmail,
            customer_name: booking.guestName,
          },
          allow_promotion_codes: true,
        });

        return { url: session.url };
      } catch (error: any) {
        console.error("[Stripe] Error creating checkout session:", error);
        throw new TRPCError({ 
          code: 'INTERNAL_SERVER_ERROR', 
          message: 'Failed to create checkout session' 
        });
      }
    }),

  simulatePayment: protectedProcedure
    .input(
      z.object({
        bookingId: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const booking = await db.getBookingById(input.bookingId);
      if (!booking) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Booking not found" });
      }

      if (booking.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
      }

      const room = await db.getRoomById(booking.roomId);
      if (!room) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Room not found" });
      }

      if (booking.paymentStatus !== "paid") {
        await db.updateBooking(booking.id, {
          status: "confirmed",
          paymentStatus: "paid",
        });

        const existingPayment = await db.getPaymentByBookingId(booking.id);
        const fakePaymentIntentId = `sim_${booking.id}_${Date.now()}`;

        if (existingPayment) {
          await db.updatePayment(existingPayment.id, {
            amount: booking.totalPrice,
            currency: "XAF",
            stripePaymentIntentId: fakePaymentIntentId,
            paymentMethod: "simulation",
            status: "succeeded",
          });
        } else {
          await db.createPayment({
            bookingId: booking.id,
            userId: ctx.user.id,
            amount: booking.totalPrice,
            currency: "XAF",
            stripePaymentIntentId: fakePaymentIntentId,
            paymentMethod: "simulation",
            status: "succeeded",
          });
        }

        await emailService.sendPaymentConfirmationEmail(
          {
            ...booking,
            status: "confirmed",
            paymentStatus: "paid",
          },
          room.name,
          booking.totalPrice
        );
      }

      return {
        success: true,
        bookingId: booking.id,
        redirectUrl: `/booking-success?booking_id=${booking.id}`,
      };
    }),

  getPaymentByBooking: protectedProcedure
    .input(z.object({ bookingId: z.number() }))
    .query(async ({ ctx, input }) => {
      const booking = await db.getBookingById(input.bookingId);
      if (!booking) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Booking not found' });
      }

      if (ctx.user.role !== 'admin' && booking.userId !== ctx.user.id) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
      }

      return await db.getPaymentByBookingId(input.bookingId);
    }),
});
