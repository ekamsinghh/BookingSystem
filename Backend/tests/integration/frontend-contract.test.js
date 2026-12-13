
import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterAll,
} from "vitest";

import request from "supertest";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import app from "../../src/app.js";

import User from "../../src/models/user.model.js";
import Event from "../../src/models/event.model.js";
import Booking from "../../src/models/booking.model.js";

describe("Frontend API contract", () => {
  let user;
  let token;
  let event;

  const suffix = `${process.pid}-${Date.now()}`;

  const email = `pulse-test-${suffix}@example.com`;
  const eventCode = `PULSE-TEST-${suffix}`;

  beforeAll(async () => {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI);
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }
  });

  beforeEach(async () => {
    if (event?._id) {
      await Booking.deleteMany({ event: event._id });
      await Event.deleteOne({ _id: event._id });
    }

    await User.deleteOne({ email });

    const password = await bcrypt.hash("password123", 12);

    user = await User.create({
      name: "PULSE Test User",
      email,
      password,
      role: "user",
    });

    token = jwt.sign(
      {
        sub: user._id.toString(),
        role: "user",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    const startsAt = new Date(
      Date.now() + 10 * 24 * 60 * 60 * 1000
    );

    event = await Event.create({
      eventCode,
      title: "PULSE Frontend Contract Test",
      description: "An event used for frontend API testing.",
      category: "music",
      venue: "Test Arena",
      location: "Ranchi",
      startsAt,
      endsAt: new Date(startsAt.getTime() + 2 * 60 * 60 * 1000),
      price: 150,
      totalSeats: 10,
      availableSeats: 10,
    });
  });

  afterAll(async () => {
    if (event?._id) {
      await Booking.deleteMany({ event: event._id });
      await Event.deleteOne({ _id: event._id });
    }

    await User.deleteOne({ email });

    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
  });

  it("returns the authenticated user from GET /api/auth/me", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);

    expect(response.body.data.user).toMatchObject({
      id: user._id.toString(),
      name: "PULSE Test User",
      email,
      role: "user",
    });

    expect(response.body.data.user.password).toBeUndefined();
  });

  it("supports event date and price filtering", async () => {
    const date = event.startsAt.toISOString().slice(0, 10);

    const response = await request(app)
      .get("/api/events/search")
      .query({
        category: "music",
        startDate: date,
        endDate: date,
        minPrice: 100,
        maxPrice: 200,
      });

    expect(response.status).toBe(200);

    expect(response.body.data.events).toHaveLength(1);

    expect(response.body.data.events[0]._id)
      .toBe(event._id.toString());
  });

  it("books tickets using the assessment-compatible endpoint", async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);

    expect(response.body.data.booking.ticketCount).toBe(2);

    const updatedEvent = await Event.findById(event._id);

    expect(updatedEvent.availableSeats).toBe(8);
  });

  it("supports booking history and POST cancellation", async () => {
    const bookingResponse = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(bookingResponse.status).toBe(201);

    const bookingId = bookingResponse.body.data.booking._id;

    const listResponse = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${token}`);

    expect(listResponse.status).toBe(200);
    expect(listResponse.body.data.bookings).toHaveLength(1);

    const cancelResponse = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    expect(cancelResponse.status).toBe(200);

    expect(cancelResponse.body.data.booking.status)
      .toBe("cancelled");

    const updatedEvent = await Event.findById(event._id);

    expect(updatedEvent.availableSeats).toBe(10);
  });
});
