import { describe, it, expect } from "vitest";
import User from "../../src/models/user.model.js";

describe("User Model", () => {
  it("should create a user with valid data", () => {
    const user = new User({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
    });

    expect(user.name).toBe("Test User");
    expect(user.email).toBe("test@example.com");
    expect(user.role).toBe("user");
  });

  it("should lowercase and trim the email", () => {
    const user = new User({
      name: "Test User",
      email: "  TEST@EXAMPLE.COM  ",
      password: "password123",
    });

    expect(user.email).toBe("test@example.com");
  });

  it("should reject a user without a name", async () => {
    const user = new User({
      email: "test@example.com",
      password: "password123",
    });

    await expect(user.validate()).rejects.toThrow();
  });

  it("should reject an invalid email", async () => {
    const user = new User({
      name: "Test User",
      email: "invalid-email",
      password: "password123",
    });

    await expect(user.validate()).rejects.toThrow();
  });

  it("should reject a password shorter than 8 characters", async () => {
    const user = new User({
      name: "Test User",
      email: "test@example.com",
      password: "short",
    });

    await expect(user.validate()).rejects.toThrow();
  });

  it("should reject an invalid role", async () => {
    const user = new User({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
      role: "superadmin",
    });

    await expect(user.validate()).rejects.toThrow();
  });
});
