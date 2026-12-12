const request = require("supertest");
import { describe, it, expect } from "vitest";
const app = require("../../src/app");

describe("GET /api/health", () => {
  it("should return 200 when the API is running", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("API is running");
  });
});