import { describe, expect, it, vi, beforeEach } from "vitest";

// Mock dependencies before importing the module under test
vi.mock("./db", () => ({
  updateBooking: vi.fn().mockResolvedValue(undefined),
  createPayment: vi.fn().mockResolvedValue({ id: 1 }),
  getBookingById: vi.fn().mockResolvedValue({
    id: 10,
    roomId: 5,
    guestName: "Test Guest",
    guestEmail: "guest@test.com",
  }),
  getRoomById: vi.fn().mockResolvedValue({ id: 5, name: "Deluxe Suite" }),
  getPaymentByBookingId: vi.fn().mockResolvedValue({ id: 99 }),
  updatePayment: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./email-service", () => ({
  sendPaymentConfirmationEmail: vi.fn().mockResolvedValue(true),
}));

vi.mock("stripe", () => {
  const mockConstructEvent = vi.fn();
  const MockStripe = vi.fn(() => ({
    webhooks: { constructEvent: mockConstructEvent },
  }));
  (MockStripe as any).mockConstructEvent = mockConstructEvent;
  return { default: MockStripe };
});

import { handleStripeWebhook } from "./stripe-webhook";
import * as db from "./db";
import * as emailService from "./email-service";
import Stripe from "stripe";

const mockConstructEvent = (Stripe as any).mockConstructEvent as ReturnType<typeof vi.fn>;

function createMockReq(overrides: Record<string, any> = {}) {
  return {
    headers: { "stripe-signature": "sig_test_123" },
    body: "raw-body",
    ...overrides,
  } as any;
}

function createMockRes() {
  const res: any = {};
  res.status = vi.fn().mockReturnValue(res);
  res.send = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe("handleStripeWebhook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 400 if stripe-signature header is missing", async () => {
    const req = createMockReq({ headers: {} });
    const res = createMockRes();

    await handleStripeWebhook(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.send).toHaveBeenCalledWith("Missing signature");
  });

  it("returns 400 if signature verification fails", async () => {
    mockConstructEvent.mockImplementation(() => {
      throw new Error("Invalid signature");
    });

    const req = createMockReq();
    const res = createMockRes();

    await handleStripeWebhook(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.send).toHaveBeenCalledWith("Webhook Error: Invalid signature");
  });

  it("returns verification response for test events", async () => {
    mockConstructEvent.mockReturnValue({
      id: "evt_test_abc123",
      type: "checkout.session.completed",
    });

    const req = createMockReq();
    const res = createMockRes();

    await handleStripeWebhook(req, res);

    expect(res.json).toHaveBeenCalledWith({ verified: true });
  });

  it("handles checkout.session.completed event", async () => {
    mockConstructEvent.mockReturnValue({
      id: "evt_real_abc",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_123",
          metadata: { booking_id: "10", user_id: "1" },
          amount_total: 49900,
          currency: "usd",
          payment_intent: "pi_abc",
          payment_method_types: ["card"],
        },
      },
    });

    const req = createMockReq();
    const res = createMockRes();

    await handleStripeWebhook(req, res);

    expect(db.updateBooking).toHaveBeenCalledWith(10, {
      status: "confirmed",
      paymentStatus: "paid",
    });
    expect(db.createPayment).toHaveBeenCalledWith({
      bookingId: 10,
      userId: 1,
      amount: "499.00",
      currency: "USD",
      stripePaymentIntentId: "pi_abc",
      paymentMethod: "card",
      status: "succeeded",
    });
    expect(emailService.sendPaymentConfirmationEmail).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ received: true });
  });

  it("handles checkout.session.completed without booking_id in metadata", async () => {
    mockConstructEvent.mockReturnValue({
      id: "evt_real_abc",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_123",
          metadata: {},
          amount_total: 10000,
          currency: "usd",
          payment_intent: "pi_xyz",
          payment_method_types: ["card"],
        },
      },
    });

    const req = createMockReq();
    const res = createMockRes();

    await handleStripeWebhook(req, res);

    // Should not try to update booking without booking_id
    expect(db.updateBooking).not.toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ received: true });
  });

  it("handles payment_intent.payment_failed event", async () => {
    mockConstructEvent.mockReturnValue({
      id: "evt_real_xyz",
      type: "payment_intent.payment_failed",
      data: {
        object: {
          id: "pi_fail",
          metadata: { booking_id: "5" },
        },
      },
    });

    const req = createMockReq();
    const res = createMockRes();

    await handleStripeWebhook(req, res);

    expect(db.getPaymentByBookingId).toHaveBeenCalledWith(5);
    expect(db.updatePayment).toHaveBeenCalledWith(99, { status: "failed" });
    expect(res.json).toHaveBeenCalledWith({ received: true });
  });

  it("handles unrecognized event types gracefully", async () => {
    mockConstructEvent.mockReturnValue({
      id: "evt_real_unknown",
      type: "customer.subscription.created",
      data: { object: {} },
    });

    const req = createMockReq();
    const res = createMockRes();

    await handleStripeWebhook(req, res);

    expect(res.json).toHaveBeenCalledWith({ received: true });
  });

  it("returns 500 if processing throws an error", async () => {
    mockConstructEvent.mockReturnValue({
      id: "evt_real_err",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_err",
          metadata: { booking_id: "10", user_id: "1" },
          amount_total: 10000,
          currency: "usd",
          payment_intent: "pi_err",
          payment_method_types: ["card"],
        },
      },
    });

    vi.mocked(db.updateBooking).mockRejectedValueOnce(new Error("DB crash"));

    const req = createMockReq();
    const res = createMockRes();

    await handleStripeWebhook(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "DB crash" });
  });
});
