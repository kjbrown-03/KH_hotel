import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";
import { stripeRouter } from "./stripe-procedures";
import * as emailService from "./email-service";
import bcrypt from "bcryptjs";
import { sdk } from "./_core/sdk";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Admin access required",
    });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    signup: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string().min(8),
          name: z.string().min(2),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const existingUser = await db.getUserByEmail(input.email);
        if (existingUser) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "User already exists",
          });
        }

        const hashedPassword = await bcrypt.hash(input.password, 10);

        // Generate a random openId for compatibility or use nanoid
        const { nanoid } = await import("nanoid");
        const openId = nanoid();

        await db.upsertUser({
          openId,
          email: input.email,
          password: hashedPassword,
          name: input.name,
          loginMethod: "email",
          role: "user", // Default role
        });

        const user = await db.getUserByEmail(input.email);
        if (!user) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create user",
          });
        }

        // Set session cookie
        const token = await sdk.signSession({
          openId: user.openId,
          appId: process.env.VITE_APP_ID || "local-app",
          name: user.name || user.email || user.openId,
        });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, cookieOptions);

        return user;
      }),
    login: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const user = await db.getUserByEmail(input.email);
        if (!user || !user.password) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid email or password",
          });
        }

        const validPassword = await bcrypt.compare(
          input.password,
          user.password
        );
        if (!validPassword) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid email or password",
          });
        }

        // Set session cookie
        const token = await sdk.signSession({
          openId: user.openId,
          appId: process.env.VITE_APP_ID || "local-app",
          name: user.name || user.email || user.openId,
        });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, cookieOptions);

        return user;
      }),
  }),

  // ============ ROOM ROUTES ============
  rooms: router({
    list: publicProcedure.query(async () => {
      return await db.getAllRooms();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const room = await db.getRoomById(input.id);
        if (!room) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Room not found" });
        }
        return room;
      }),

    checkAvailability: publicProcedure
      .input(
        z.object({
          checkIn: z.date(),
          checkOut: z.date(),
          roomType: z
            .enum(["deluxe", "suite", "presidential", "penthouse"])
            .optional(),
        })
      )
      .query(async ({ input }) => {
        return await db.getAvailableRooms(
          input.checkIn,
          input.checkOut,
          input.roomType
        );
      }),

    create: adminProcedure
      .input(
        z.object({
          name: z.string(),
          description: z.string(),
          roomType: z.enum(["deluxe", "suite", "presidential", "penthouse"]),
          pricePerNight: z.string(),
          maxGuests: z.number(),
          bedType: z.string(),
          size: z.number(),
          photos: z.array(z.string()),
          amenities: z.array(z.string()),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createRoom(input);
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          description: z.string().optional(),
          roomType: z
            .enum(["deluxe", "suite", "presidential", "penthouse"])
            .optional(),
          pricePerNight: z.string().optional(),
          maxGuests: z.number().optional(),
          bedType: z.string().optional(),
          size: z.number().optional(),
          photos: z.array(z.string()).optional(),
          amenities: z.array(z.string()).optional(),
          isAvailable: z.boolean().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        return await db.updateRoom(id, updates);
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteRoom(input.id);
      }),
  }),

  // ============ BOOKING ROUTES ============
  bookings: router({
    create: protectedProcedure
      .input(
        z.object({
          roomId: z.number(),
          checkInDate: z.date(),
          checkOutDate: z.date(),
          numberOfGuests: z.number(),
          totalPrice: z.string(),
          guestName: z.string(),
          guestEmail: z.string(),
          guestPhone: z.string().optional(),
          specialRequests: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Check room availability before creating booking
        const availableRooms = await db.getAvailableRooms(
          input.checkInDate,
          input.checkOutDate
        );
        const isRoomAvailable = availableRooms.some(
          room => room.id === input.roomId
        );

        if (!isRoomAvailable) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Room not available for selected dates",
          });
        }

        const booking = await db.createBooking({
          ...input,
          userId: ctx.user.id,
          status: "pending",
          paymentStatus: "pending",
        });

        // Send booking confirmation email (non-blocking, but log failures)
        const room = await db.getRoomById(input.roomId);
        if (room) {
          const emailSent = await emailService.sendBookingConfirmationEmail(
            booking,
            room.name
          );
          if (!emailSent) {
            console.warn(
              `[Bookings] Confirmation email failed for booking #${booking.id}`
            );
          }
        }

        return booking;
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const booking = await db.getBookingById(input.id);
        if (!booking) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Booking not found",
          });
        }

        // Users can only view their own bookings, admins can view all
        if (ctx.user.role !== "admin" && booking.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
        }

        return booking;
      }),

    myBookings: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserBookings(ctx.user.id);
    }),

    allBookings: adminProcedure.query(async () => {
      return await db.getAllBookings();
    }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          checkInDate: z.date().optional(),
          checkOutDate: z.date().optional(),
          numberOfGuests: z.number().optional(),
          specialRequests: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const booking = await db.getBookingById(input.id);
        if (!booking) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Booking not found",
          });
        }

        // Users can only update their own bookings, admins can update all
        if (ctx.user.role !== "admin" && booking.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
        }

        // Don't allow updates to cancelled or completed bookings
        if (booking.status === "cancelled" || booking.status === "completed") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Cannot update cancelled or completed booking",
          });
        }

        const { id, ...updates } = input;
        const updatedBooking = await db.updateBooking(id, updates);

        // Send modification email (non-blocking, but log failures)
        if (updatedBooking) {
          const room = await db.getRoomById(updatedBooking.roomId);
          if (room) {
            const changes = Object.keys(updates)
              .map(key => `${key}: ${updates[key as keyof typeof updates]}`)
              .join(", ");
            const emailSent = await emailService.sendBookingModificationEmail(
              updatedBooking,
              room.name,
              changes
            );
            if (!emailSent) {
              console.warn(
                `[Bookings] Modification email failed for booking #${updatedBooking.id}`
              );
            }
          }
        }

        return updatedBooking;
      }),

    cancel: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const booking = await db.getBookingById(input.id);
        if (!booking) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Booking not found",
          });
        }

        // Users can only cancel their own bookings, admins can cancel all
        if (ctx.user.role !== "admin" && booking.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
        }

        const cancelledBooking = await db.cancelBooking(input.id);

        // Send cancellation email (non-blocking, but log failures)
        if (cancelledBooking) {
          const room = await db.getRoomById(cancelledBooking.roomId);
          if (room) {
            const emailSent = await emailService.sendBookingCancellationEmail(
              cancelledBooking,
              room.name
            );
            if (!emailSent) {
              console.warn(
                `[Bookings] Cancellation email failed for booking #${cancelledBooking.id}`
              );
            }
          }
        }

        return cancelledBooking;
      }),

    updateStatus: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "confirmed", "cancelled", "completed"]),
        })
      )
      .mutation(async ({ input }) => {
        return await db.updateBooking(input.id, { status: input.status });
      }),
  }),

  // ============ STRIPE ROUTES ============
  stripe: stripeRouter,

  // ============ PAYMENT ROUTES ============
  payments: router({
    create: protectedProcedure
      .input(
        z.object({
          bookingId: z.number(),
          amount: z.string(),
          currency: z.string().default("USD"),
          paymentMethod: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Verify booking belongs to user
        const booking = await db.getBookingById(input.bookingId);
        if (!booking || booking.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
        }

        return await db.createPayment({
          ...input,
          userId: ctx.user.id,
          status: "pending",
        });
      }),

    getByBookingId: protectedProcedure
      .input(z.object({ bookingId: z.number() }))
      .query(async ({ ctx, input }) => {
        const booking = await db.getBookingById(input.bookingId);
        if (!booking) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Booking not found",
          });
        }

        // Users can only view payments for their own bookings
        if (ctx.user.role !== "admin" && booking.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
        }

        return await db.getPaymentByBookingId(input.bookingId);
      }),

    updateStatus: protectedProcedure
      .input(
        z.object({
          paymentId: z.number(),
          status: z.enum(["pending", "succeeded", "failed", "refunded"]),
          stripePaymentIntentId: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const payment = await db.getPaymentById(input.paymentId);
        if (!payment) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Payment not found",
          });
        }

        // Verify user owns this payment
        if (ctx.user.role !== "admin" && payment.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
        }

        const { paymentId, ...updates } = input;
        return await db.updatePayment(paymentId, updates);
      }),
  }),
});

export type AppRouter = typeof appRouter;
