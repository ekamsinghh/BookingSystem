
import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from "vitest";
import request from "supertest";
import express from "express";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

import User from "../../src/models/user.model.js";
import { protect } from "../../src/middlewares/auth.middleware.js";
import { adminOnly } from "../../src/middlewares/admin.middleware.js";

const app = express();
app.use(express.json());

// Test-only protected endpoints
app.get("/protected", protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id.toString(),
      email: req.user.email,
      role: req.user.role,
      password: req.user.password,
    },
  });
});

app.get("/admin", protect, adminOnly, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Admin access granted",
  });
});

describe("Authentication and Authorization Middleware", () => {
  const testRunId = randomUUID();

  const userEmail = `user-${testRunId}@example.com`;
  const adminEmail = `admin-${testRunId}@example.com`;

  let user;
  let admin;

  const generateToken = (id, options = {}) =>
    jwt.sign(
      { sub: id.toString() },
      process.env.JWT_SECRET,
      options
    );

  beforeAll(async () => {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured for tests");
    }

    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI);
    }
  });

  beforeEach(async () => {
    await User.deleteMany({
      email: { $in: [userEmail, adminEmail] },
    });

    user = await User.create({
      name: "Test User",
      email: userEmail,
      password: "password123",
      role: "user",
    });

    admin = await User.create({
      name: "Test Admin",
      email: adminEmail,
      password: "password123",
      role: "admin",
    });
  });

  afterAll(async () => {
    await User.deleteMany({
      email: { $in: [userEmail, adminEmail] },
    });

    await mongoose.disconnect();
  });

  describe("Protect middleware", () => {
    it("should reject requests without an authorization header", async () => {
      const response = await request(app).get("/protected");

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it("should reject malformed authorization headers", async () => {
      const response = await request(app)
        .get("/protected")
        .set("Authorization", "InvalidHeader token");

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it("should reject invalid JWT tokens", async () => {
      const response = await request(app)
        .get("/protected")
        .set("Authorization", "Bearer invalid.token.value");

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it("should reject expired JWT tokens", async () => {
      const token = generateToken(user._id, {
        expiresIn: -1,
      });

      const response = await request(app)
        .get("/protected")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it("should allow requests with a valid JWT", async () => {
      const token = generateToken(user._id);

      const response = await request(app)
        .get("/protected")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.user.id).toBe(user._id.toString());
      expect(response.body.user.email).toBe(userEmail);
      expect(response.body.user.role).toBe("user");
      expect(response.body.user.password).toBeUndefined();
    });

    it("should reject tokens belonging to deleted users", async () => {
      const token = generateToken(user._id);

      await User.deleteOne({ _id: user._id });

      const response = await request(app)
        .get("/protected")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe("Admin authorization middleware", () => {
    it("should reject regular users accessing admin routes", async () => {
      const token = generateToken(user._id);

      const response = await request(app)
        .get("/admin")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });

    it("should allow admins to access admin routes", async () => {
      const token = generateToken(admin._id);

      const response = await request(app)
        .get("/admin")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Admin access granted");
    });
  });
});
