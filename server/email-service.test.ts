import { describe, expect, it, vi, beforeEach } from "vitest";
import type { Booking } from "../drizzle/schema";

vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

import {
  sendBookingConfirmationEmail,
  sendBookingModificationEmail,
  sendBookingCancellationEmail,
  sendPreArrivalReminderEmail,
  sendPaymentConfirmationEmail,
} from "./email-service";
import { notifyOwner } from "./_core/notification";

const mockNotifyOwner = vi.mocked(notifyOwner);

function createMockBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 42,
    userId: 1,
    roomId: 5,
    checkInDate: new Date("2025-08-01"),
    checkOutDate: new Date("2025-08-05"),
    numberOfGuests: 2,
    totalPrice: "499.00",
    status: "confirmed",
    guestName: "Jane Doe",
    guestEmail: "jane@example.com",
    guestPhone: "+1234567890",
    specialRequests: "Late check-in please",
    paymentStatus: "paid",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe("email-service", () => {
  beforeEach(() => {
    mockNotifyOwner.mockClear();
    mockNotifyOwner.mockResolvedValue(true);
  });

  describe("sendBookingConfirmationEmail", () => {
    it("calls notifyOwner with booking details", async () => {
      const booking = createMockBooking();
      const result = await sendBookingConfirmationEmail(booking, "Deluxe Suite");

      expect(result).toBe(true);
      expect(mockNotifyOwner).toHaveBeenCalledTimes(1);

      const call = mockNotifyOwner.mock.calls[0][0];
      expect(call.title).toContain("New Booking #42");
      expect(call.title).toContain("Jane Doe");
      expect(call.content).toContain("Jane Doe");
      expect(call.content).toContain("jane@example.com");
      expect(call.content).toContain("Deluxe Suite");
      expect(call.content).toContain("$499.00");
    });

    it("includes special requests when present", async () => {
      const booking = createMockBooking({ specialRequests: "Extra pillow" });
      await sendBookingConfirmationEmail(booking, "Suite Room");

      const call = mockNotifyOwner.mock.calls[0][0];
      expect(call.content).toContain("Extra pillow");
    });

    it("returns false when notifyOwner fails", async () => {
      mockNotifyOwner.mockRejectedValue(new Error("Network error"));
      const booking = createMockBooking();
      const result = await sendBookingConfirmationEmail(booking, "Room A");

      expect(result).toBe(false);
    });
  });

  describe("sendBookingModificationEmail", () => {
    it("calls notifyOwner with modification details", async () => {
      const booking = createMockBooking();
      const result = await sendBookingModificationEmail(
        booking,
        "Presidential Suite",
        "checkInDate: 2025-08-02"
      );

      expect(result).toBe(true);
      expect(mockNotifyOwner).toHaveBeenCalledTimes(1);

      const call = mockNotifyOwner.mock.calls[0][0];
      expect(call.title).toContain("Booking Modified #42");
      expect(call.content).toContain("Presidential Suite");
      expect(call.content).toContain("checkInDate: 2025-08-02");
    });

    it("returns false on failure", async () => {
      mockNotifyOwner.mockRejectedValue(new Error("fail"));
      const booking = createMockBooking();
      const result = await sendBookingModificationEmail(booking, "Room", "change");
      expect(result).toBe(false);
    });
  });

  describe("sendBookingCancellationEmail", () => {
    it("calls notifyOwner with cancellation info", async () => {
      const booking = createMockBooking({ status: "cancelled" });
      const result = await sendBookingCancellationEmail(booking, "Penthouse");

      expect(result).toBe(true);
      const call = mockNotifyOwner.mock.calls[0][0];
      expect(call.title).toContain("Booking Cancelled #42");
      expect(call.content).toContain("Penthouse");
      expect(call.content).toContain("jane@example.com");
    });

    it("returns false on failure", async () => {
      mockNotifyOwner.mockRejectedValue(new Error("fail"));
      const booking = createMockBooking();
      const result = await sendBookingCancellationEmail(booking, "Room");
      expect(result).toBe(false);
    });
  });

  describe("sendPreArrivalReminderEmail", () => {
    it("includes check-in information", async () => {
      const booking = createMockBooking();
      const result = await sendPreArrivalReminderEmail(booking, "Deluxe Room");

      expect(result).toBe(true);
      const call = mockNotifyOwner.mock.calls[0][0];
      expect(call.title).toContain("Pre-Arrival Reminder #42");
      expect(call.content).toContain("Deluxe Room");
      expect(call.content).toContain("3:00 PM");
      expect(call.content).toContain("11:00 AM");
    });

    it("returns false on failure", async () => {
      mockNotifyOwner.mockRejectedValue(new Error("fail"));
      const booking = createMockBooking();
      const result = await sendPreArrivalReminderEmail(booking, "Room");
      expect(result).toBe(false);
    });
  });

  describe("sendPaymentConfirmationEmail", () => {
    it("includes payment amount and room details", async () => {
      const booking = createMockBooking();
      const result = await sendPaymentConfirmationEmail(booking, "Suite 101", "599.00");

      expect(result).toBe(true);
      const call = mockNotifyOwner.mock.calls[0][0];
      expect(call.title).toContain("Payment Confirmed #42");
      expect(call.content).toContain("$599.00");
      expect(call.content).toContain("Suite 101");
      expect(call.content).toContain("jane@example.com");
    });

    it("returns false on failure", async () => {
      mockNotifyOwner.mockRejectedValue(new Error("fail"));
      const booking = createMockBooking();
      const result = await sendPaymentConfirmationEmail(booking, "Room", "100");
      expect(result).toBe(false);
    });
  });
});
