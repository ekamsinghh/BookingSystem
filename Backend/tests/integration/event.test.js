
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
import Booking from "../../src/models/booking.model.js";
import app from "../../src/app.js";
import User from "../../src/models/user.model.js";
import Event from "../../src/models/event.model.js";

describe("Event API", () => {
  let user;
  let admin;
  let userToken;
  let adminToken;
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
        eventCode: "TECH-2027",
        title: "Technology Conference",
        description: "A conference about modern software technology.",
        category: "Technology",
        venue: "Convention Centre",
        location: "Bangalore",
        startsAt: startsAt.toISOString(),
        endsAt: endsAt.toISOString(),
        price: 500,
        totalSeats: 100,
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
    await Booking.deleteMany({})
    await User.deleteMany({
      email: { $in: ["event-user@example.com", "event-admin@example.com"] },
    });

    await Event.deleteMany({});

    const password = await bcrypt.hash("password123", 12);

    user = await User.create({
      name: "Event User",
      email: "event-user@example.com",
      password,
      role: "user",
    });

    admin = await User.create({
      name: "Event Admin",
      email: "event-admin@example.com",
      password,
      role: "admin",
    });

    userToken = jwt.sign(
      { sub: user._id.toString(), role: "user" },
      process.env.JWT_SECRET
    );

    adminToken = jwt.sign(
      { sub: admin._id.toString(), role: "admin" },
      process.env.JWT_SECRET
    );

    event = await Event.create({
      ...eventPayload(),
      availableSeats: 100,
    });
  });

  afterAll(async () => {
    await Booking.deleteMany({})
    await User.deleteMany({
      email: { $in: ["event-user@example.com", "event-admin@example.com"] },
    });

    await Event.deleteMany({});
    await mongoose.disconnect();
  });

  describe("GET /api/events", () => {
    it("should list upcoming events publicly", async () => {
      const response = await request(app).get("/api/events");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.events).toHaveLength(1);
      expect(response.body.data.events[0].eventCode).toBe("TECH-2027");
    });

    it("should filter events by category", async () => {
      const response = await request(app)
        .get("/api/events")
        .query({ category: "technology" });

      expect(response.status).toBe(200);
      expect(response.body.data.events).toHaveLength(1);
    });

    it("should search events by title", async () => {
      const response = await request(app)
        .get("/api/events")
        .query({ search: "Technology Conference" });

      expect(response.status).toBe(200);
      expect(response.body.data.events).toHaveLength(1);
    });

    it("should support pagination", async () => {
      const response = await request(app)
        .get("/api/events")
        .query({ page: 1, limit: 5 });

      expect(response.status).toBe(200);
      expect(response.body.data.pagination.page).toBe(1);
      expect(response.body.data.pagination.limit).toBe(5);
    });
  });

  describe("GET /api/events/:id", () => {
    it("should return event details", async () => {
      const response = await request(app).get(
        `/api/events/${event._id}`
      );

      expect(response.status).toBe(200);
      expect(response.body.data.event.title).toBe("Technology Conference");
    });

    it("should return 404 for an unknown event", async () => {
      const unknownId = new mongoose.Types.ObjectId();

      const response = await request(app).get(
        `/api/events/${unknownId}`
      );

      expect(response.status).toBe(404);
    });

    it("should reject malformed event IDs", async () => {
      const response = await request(app).get("/api/events/invalid-id");

      expect(response.status).toBe(400);
    });
  });

  describe("POST /api/events", () => {
    it("should allow admins to create events", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          ...eventPayload(),
          eventCode: "NEW-2027",
        });
      expect(response.status).toBe(201);
      expect(response.body.data.event.eventCode).toBe("NEW-2027");
      expect(response.body.data.event.availableSeats).toBe(100);
    });

    it("should reject unauthenticated event creation", async () => {
      const response = await request(app)
        .post("/api/events")
        .send(eventPayload());

      expect(response.status).toBe(401);
    });

    it("should reject event creation by regular users", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${userToken}`)
        .send(eventPayload());

      expect(response.status).toBe(403);
    });

    it("should reject duplicate event codes", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(eventPayload());

      expect(response.status).toBe(409);
    });

    it("should reject invalid event data", async () => {
      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          ...eventPayload(),
          totalSeats: -1,
        });

      expect(response.status).toBe(400);
    });
  });

  describe("PUT /api/events/:id", () => {
    it("should allow admins to update event details", async () => {
      const response = await request(app)
        .put(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ title: "Updated Conference" });

      expect(response.status).toBe(200);
      expect(response.body.data.event.title).toBe("Updated Conference");
    });

    it("should reject updates by regular users", async () => {
      const response = await request(app)
        .put(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ title: "Unauthorized Update" });

      expect(response.status).toBe(403);
    });

    it("should reject empty updates", async () => {
      const response = await request(app)
        .put(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({});

      expect(response.status).toBe(400);
    });
  });

  describe("POST /api/events/:id/add-seats", () => {
    it("should increase total and available seats", async () => {
      const response = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 20 });

      expect(response.status).toBe(200);
      expect(response.body.data.event.totalSeats).toBe(120);
      expect(response.body.data.event.availableSeats).toBe(120);
    });

    it("should reject zero or negative seats", async () => {
      const response = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 0 });

      expect(response.status).toBe(400);
    });
  });

  
  describe("DELETE /api/events/:id", () => {
    it("should permanently delete an event without booking history", async () => {
      const response = await request(app)
        .delete(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.action).toBe("deleted");

      const deletedEvent = await Event.findById(event._id);
      expect(deletedEvent).toBeNull();
    });

    it("should archive an event when booking history exists", async () => {
      await Booking.create({
        user: user._id,
        event: event._id,
        ticketCount: 2,
        totalPrice: 1000,
        status: "confirmed",
      });

      const response = await request(app)
        .delete(`/api/events/${event._id}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.action).toBe("archived");

      const archivedEvent = await Event.findById(event._id);
      expect(archivedEvent).not.toBeNull();
      expect(archivedEvent.isArchived).toBe(true);
    });

    it("should hide archived events from public listing", async () => {
      await Event.findByIdAndUpdate(event._id, { isArchived: true });

      const response = await request(app).get("/api/events");

      expect(response.status).toBe(200);
      expect(response.body.data.events).toHaveLength(0);
    });
  });

});
