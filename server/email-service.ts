import { notifyOwner } from "./_core/notification";
import { Booking } from "../drizzle/schema";
import { format } from "date-fns";

/**
 * Email service for sending booking notifications
 * Currently uses the owner notification system
 * In production, this would be replaced with a proper email service like SendGrid, AWS SES, etc.
 */

export async function sendBookingConfirmationEmail(booking: Booking, roomName: string): Promise<boolean> {
  const checkInDate = format(new Date(booking.checkInDate), "PPP");
  const checkOutDate = format(new Date(booking.checkOutDate), "PPP");

  const content = `
**New Booking Confirmation**

Booking ID: #${booking.id}
Guest: ${booking.guestName}
Email: ${booking.guestEmail}
Phone: ${booking.guestPhone || "N/A"}

**Reservation Details:**
- Room: ${roomName}
- Check-in: ${checkInDate}
- Check-out: ${checkOutDate}
- Guests: ${booking.numberOfGuests}
- Total: $${booking.totalPrice}

${booking.specialRequests ? `**Special Requests:**\n${booking.specialRequests}\n\n` : ""}

Status: ${booking.status}
Payment Status: ${booking.paymentStatus}

---
A confirmation email has been sent to the guest at ${booking.guestEmail}.
  `.trim();

  try {
    const success = await notifyOwner({
      title: `✅ New Booking #${booking.id} - ${booking.guestName}`,
      content,
    });

    return success;
  } catch (error) {
    console.error("[Email] Failed to send booking confirmation:", error);
    return false;
  }
}

export async function sendBookingModificationEmail(booking: Booking, roomName: string, changes: string): Promise<boolean> {
  const checkInDate = format(new Date(booking.checkInDate), "PPP");
  const checkOutDate = format(new Date(booking.checkOutDate), "PPP");

  const content = `
**Booking Modified**

Booking ID: #${booking.id}
Guest: ${booking.guestName}
Email: ${booking.guestEmail}

**Updated Reservation Details:**
- Room: ${roomName}
- Check-in: ${checkInDate}
- Check-out: ${checkOutDate}
- Guests: ${booking.numberOfGuests}
- Total: $${booking.totalPrice}

**Changes Made:**
${changes}

---
A modification confirmation has been sent to ${booking.guestEmail}.
  `.trim();

  try {
    const success = await notifyOwner({
      title: `📝 Booking Modified #${booking.id}`,
      content,
    });

    return success;
  } catch (error) {
    console.error("[Email] Failed to send modification email:", error);
    return false;
  }
}

export async function sendBookingCancellationEmail(booking: Booking, roomName: string): Promise<boolean> {
  const checkInDate = format(new Date(booking.checkInDate), "PPP");
  const checkOutDate = format(new Date(booking.checkOutDate), "PPP");

  const content = `
**Booking Cancelled**

Booking ID: #${booking.id}
Guest: ${booking.guestName}
Email: ${booking.guestEmail}

**Cancelled Reservation:**
- Room: ${roomName}
- Check-in: ${checkInDate}
- Check-out: ${checkOutDate}
- Total: $${booking.totalPrice}

---
A cancellation confirmation has been sent to ${booking.guestEmail}.
  `.trim();

  try {
    const success = await notifyOwner({
      title: `❌ Booking Cancelled #${booking.id}`,
      content,
    });

    return success;
  } catch (error) {
    console.error("[Email] Failed to send cancellation email:", error);
    return false;
  }
}

export async function sendPreArrivalReminderEmail(booking: Booking, roomName: string): Promise<boolean> {
  const checkInDate = format(new Date(booking.checkInDate), "PPP");
  const checkOutDate = format(new Date(booking.checkOutDate), "PPP");

  const content = `
**Pre-Arrival Reminder**

Dear ${booking.guestName},

Your luxury stay at KH Hotel is approaching!

**Booking Details:**
- Booking ID: #${booking.id}
- Room: ${roomName}
- Check-in: ${checkInDate}
- Check-out: ${checkOutDate}
- Guests: ${booking.numberOfGuests}

**Check-in Information:**
- Check-in time: 3:00 PM
- Check-out time: 11:00 AM
- Address: 123 Luxury Avenue, New York, NY 10001

We look forward to welcoming you!

---
Reminder sent to ${booking.guestEmail}.
  `.trim();

  try {
    const success = await notifyOwner({
      title: `🔔 Pre-Arrival Reminder #${booking.id}`,
      content,
    });

    return success;
  } catch (error) {
    console.error("[Email] Failed to send pre-arrival reminder:", error);
    return false;
  }
}

export async function sendPaymentConfirmationEmail(booking: Booking, roomName: string, amount: string): Promise<boolean> {
  const checkInDate = format(new Date(booking.checkInDate), "PPP");
  const checkOutDate = format(new Date(booking.checkOutDate), "PPP");

  const content = `
**Payment Confirmed**

Booking ID: #${booking.id}
Guest: ${booking.guestName}
Email: ${booking.guestEmail}

**Payment Details:**
- Amount Paid: $${amount}
- Payment Status: Confirmed
- Room: ${roomName}
- Check-in: ${checkInDate}
- Check-out: ${checkOutDate}

Your reservation is now confirmed and your room is reserved.

---
Payment confirmation sent to ${booking.guestEmail}.
  `.trim();

  try {
    const success = await notifyOwner({
      title: `💳 Payment Confirmed #${booking.id}`,
      content,
    });

    return success;
  } catch (error) {
    console.error("[Email] Failed to send payment confirmation:", error);
    return false;
  }
}
