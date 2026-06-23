import { Request, Response } from "express";
import Stripe from "stripe";
import * as db from "./db";
import * as emailService from "./email-service";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

export async function handleStripeWebhook(req: Request, res: Response) {
  const sig = req.headers["stripe-signature"];

  if (!sig) {
    console.error("[Webhook] Missing stripe-signature header");
    return res.status(400).send("Missing signature");
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || ""
    );
  } catch (err: any) {
    console.error("[Webhook] Signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle test events
  if (event.id.startsWith("evt_test_")) {
    console.log(
      "[Webhook] Test event detected, returning verification response"
    );
    return res.json({
      verified: true,
    });
  }

  console.log(`[Webhook] Received event: ${event.type} (${event.id})`);

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log("[Webhook] Checkout session completed:", session.id);

        // Extract booking ID from metadata
        const bookingId = session.metadata?.booking_id;
        if (!bookingId) {
          console.error(
            "[Webhook] No booking_id in session metadata for session:",
            session.id
          );
          return res
            .status(400)
            .json({ error: "Missing booking_id in session metadata" });
        }

        // Update booking status to confirmed and payment status to paid
        await db.updateBooking(parseInt(bookingId), {
          status: "confirmed",
          paymentStatus: "paid",
        });

        // Create payment record
        const userId = session.metadata?.user_id;
        if (!userId) {
          console.error(
            "[Webhook] No user_id in session metadata for session:",
            session.id
          );
          return res
            .status(400)
            .json({ error: "Missing user_id in session metadata" });
        }

        await db.createPayment({
          bookingId: parseInt(bookingId),
          userId: parseInt(userId),
          amount: ((session.amount_total || 0) / 100).toFixed(2),
          currency: session.currency?.toUpperCase() || "USD",
          stripePaymentIntentId: session.payment_intent as string,
          paymentMethod: session.payment_method_types?.[0] || "card",
          status: "succeeded",
        });

        console.log(
          `[Webhook] Booking ${bookingId} confirmed and payment recorded`
        );

        // Send payment confirmation email
        const updatedBooking = await db.getBookingById(parseInt(bookingId));
        const room = await db.getRoomById(updatedBooking?.roomId || 0);
        if (updatedBooking && room) {
          await emailService.sendPaymentConfirmationEmail(
            updatedBooking,
            room.name,
            ((session.amount_total || 0) / 100).toFixed(2)
          );
        }

        break;
      }

      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log("[Webhook] Payment succeeded:", paymentIntent.id);
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.error(
          "[Webhook] Payment failed:",
          paymentIntent.id,
          "| Last error:",
          paymentIntent.last_payment_error?.message
        );

        const failedBookingId = paymentIntent.metadata?.booking_id;
        if (!failedBookingId) {
          console.warn(
            "[Webhook] No booking_id in failed payment intent metadata:",
            paymentIntent.id
          );
          break;
        }

        const payment = await db.getPaymentByBookingId(
          parseInt(failedBookingId)
        );
        if (payment) {
          await db.updatePayment(payment.id, { status: "failed" });
        } else {
          console.warn(
            `[Webhook] No payment record found for booking #${failedBookingId}`
          );
        }
        break;
      }

      default:
        console.log(`[Webhook] Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error: any) {
    console.error("[Webhook] Error processing event:", error);
    res.status(500).json({ error: error.message });
  }
}
