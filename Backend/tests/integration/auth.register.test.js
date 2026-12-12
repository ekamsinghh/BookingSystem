import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import app from "../../src/app.js";
import User from "../../src/models/user.model.js";

describe("POST /api/auth/register", () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI);
    }
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  afterAll(async () => {
    await User.deleteMany({});
    await mongoose.disconnect();
  });

  it("should register a new user successfully", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test User",
        email: "test@example.com",
        password: "password123",
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user.email).toBe("test@example.com");
    expect(response.body.data.user.role).toBe("user");
    expect(response.body.data.user.password).toBeUndefined();
  });

  it("should hash the user's password before storing it", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test User",
        email: "test@example.com",
        password: "password123",
      });

    const user = await User.findOne({ email: "test@example.com" })
      .select("+password");

    expect(user.password).not.toBe("password123");
    expect(user.password).toBeTruthy();
  });

  it("should reject duplicate email registration", async () => {
    await User.create({
      name: "Existing User",
      email: "test@example.com",
      password: "password123",
    });

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Another User",
        email: "test@example.com",
        password: "password123",
      });

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
  });

  it("should reject invalid registration data", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test User",
        email: "invalid-email",
        password: "123",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should not allow users to register as admin", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test Admin",
        email: "admin@example.com",
        password: "password123",
        role: "admin",
      });

    expect(response.status).toBe(201);
    expect(response.body.data.user.role).toBe("user");
  });
});
