
import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import app from "../../src/app.js";
import User from "../../src/models/user.model.js";
import Event from "../../src/models/event.model.js";
import Booking from "../../src/models/booking.model.js";

describe("Booking API", () => {
  let user;
  let anotherUser;
  let userToken;
  let anotherUserToken;
  let event;

  const futureDate = (days = 10) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date;
  };

  const eventPayload = () => {
    const startsAt = futureDate(10);
    const endsAt = new Date(startsAt.getTime() + 2 * 60 * 60 * 1000);

    return {
      eventCode: "BOOKING-2027",
      title: "Booking Test Event",
      description: "An event created for booking integration tests.",
      category: "Technology",
      venue: "Convention Centre",
      location: "Bangalore",
      startsAt,
      endsAt,
      price: 500,
      totalSeats: 20,
      availableSeats: 20,
    };
  };

  beforeAll(async () => {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI);
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }
  });

  beforeEach(async () => {
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({
      email: {
        $in: [
          "booking-user@example.com",
          "booking-another@example.com",
        ],
      },
    });

    const password = await bcrypt.hash("password123", 12);

    user = await User.create({
      name: "Booking User",
      email: "booking-user@example.com",
      password,
      role: "user",
    });

    anotherUser = await User.create({
      name: "Another Booking User",
      email: "booking-another@example.com",
      password,
      role: "user",
    });

    userToken = jwt.sign(
      { sub: user._id.toString(), role: "user" },
      process.env.JWT_SECRET
    );

    anotherUserToken = jwt.sign(
      { sub: anotherUser._id.toString(), role: "user" },
      process.env.JWT_SECRET
    );

    event = await Event.create(eventPayload());
  });

  afterAll(async () => {
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({
      email: {
        $in: [
          "booking-user@example.com",
          "booking-another@example.com",
        ],
      },
    });

    await mongoose.disconnect();
  });

  describe("POST /api/bookings", () => {
    it("should create a booking and decrease available seats", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: event._id.toString(),
          ticketCount: 3,
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.booking.ticketCount).toBe(3);
      expect(response.body.data.booking.totalPrice).toBe(1500);
      expect(response.body.data.booking.status).toBe("confirmed");

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent.availableSeats).toBe(17);
    });

    it("should reject unauthenticated booking", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .send({
          eventId: event._id.toString(),
          ticketCount: 1,
        });

      expect(response.status).toBe(401);
    });

    it("should reject invalid ticket counts", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: event._id.toString(),
          ticketCount: 0,
        });

      expect(response.status).toBe(400);
    });

    it("should reject malformed event IDs", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: "invalid-id",
          ticketCount: 1,
        });

      expect(response.status).toBe(400);
    });

    it("should reject bookings when seats are insufficient", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: event._id.toString(),
          ticketCount: 25,
        });

      expect(response.status).toBe(409);

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent.availableSeats).toBe(20);

      expect(await Booking.countDocuments()).toBe(0);
    });

    it("should preserve the booking price when event price changes", async () => {
      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: event._id.toString(),
          ticketCount: 2,
        });

      expect(response.status).toBe(201);

      await Event.findByIdAndUpdate(event._id, { price: 900 });

      const booking = await Booking.findById(
        response.body.data.booking._id
      );

      expect(booking.totalPrice).toBe(1000);
    });

    it("should reject bookings for archived events", async () => {
      await Event.findByIdAndUpdate(event._id, { isArchived: true });

      const response = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId: event._id.toString(),
          ticketCount: 1,
        });

      expect(response.status).toBe(404);
    });

it("should prevent overselling when bookings happen simultaneously", async () => {
  const payload = eventPayload();
  payload.eventCode = "CONCURRENT-BOOKING-2027";
  payload.totalSeats = 1;

  const event = await Event.create({
    ...payload,
    availableSeats: 1,
  });

  const results = await Promise.all([
    request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        eventId: event._id.toString(),
        ticketCount: 1,
      }),

    request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${anotherUserToken}`)
      .send({
        eventId: event._id.toString(),
        ticketCount: 1,
      }),
  ]);

  const successfulBookings = results.filter(
    (response) => response.status === 201
  );

  expect(successfulBookings).toHaveLength(1);

  const updatedEvent = await Event.findById(event._id);
  expect(updatedEvent.availableSeats).toBe(0);

  const bookings = await Booking.find({ event: event._id });
  expect(bookings).toHaveLength(1);
});

  });

  describe("GET /api/bookings/my", () => {
    it("should return only the current user's bookings", async () => {
      await Booking.create({
        user: user._id,
        event: event._id,
        ticketCount: 2,
        totalPrice: 1000,
      });

      const anotherEvent = await Event.create({
        ...eventPayload(),
        eventCode: "BOOKING-OTHER",
      });

      await Booking.create({
        user: anotherUser._id,
        event: anotherEvent._id,
        ticketCount: 1,
        totalPrice: 500,
      });

      const response = await request(app)
        .get("/api/bookings/my")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.bookings).toHaveLength(1);
      expect(response.body.data.bookings[0].ticketCount).toBe(2);
    });

    it("should reject unauthenticated access", async () => {
      const response = await request(app).get("/api/bookings/my");

      expect(response.status).toBe(401);
    });
  });

  describe("PATCH /api/bookings/:id/cancel", () => {
    let booking;

    beforeEach(async () => {
      booking = await Booking.create({
        user: user._id,
        event: event._id,
        ticketCount: 3,
        totalPrice: 1500,
      });

      await Event.findByIdAndUpdate(event._id, {
        $inc: { availableSeats: -3 },
      });
    });

    it("should cancel a booking and restore seats", async () => {
      const response = await request(app)
        .patch(`/api/bookings/${booking._id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.booking.status).toBe("cancelled");

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent.availableSeats).toBe(20);
    });

    it("should reject cancellation by another user", async () => {
      const response = await request(app)
        .patch(`/api/bookings/${booking._id}/cancel`)
        .set("Authorization", `Bearer ${anotherUserToken}`);

      expect(response.status).toBe(404);
    });

    it("should reject duplicate cancellation", async () => {
      await request(app)
        .patch(`/api/bookings/${booking._id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      const response = await request(app)
        .patch(`/api/bookings/${booking._id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(409);

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent.availableSeats).toBe(20);
    });

    it("should reject malformed booking IDs", async () => {
      const response = await request(app)
        .patch("/api/bookings/invalid-id/cancel")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(400);
    });
  });
});
