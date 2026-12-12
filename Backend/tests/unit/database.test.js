import { describe, it, expect, vi, afterEach } from "vitest";
import mongoose from "mongoose";
import database from "../../src/config/database.js";

const { connectDatabase } = database;

describe("Database Connection", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should connect using the provided MongoDB URI", async () => {
    const connectSpy = vi
      .spyOn(mongoose, "connect")
      .mockResolvedValue(mongoose);

    await connectDatabase("mongodb://localhost:27017/booking_test");

    expect(connectSpy).toHaveBeenCalledWith(
      "mongodb://localhost:27017/booking_test"
    );
  });

  it("should throw an error when MongoDB URI is missing", async () => {
    await expect(connectDatabase("")).rejects.toThrow(
      "MONGODB_URI is not defined"
    );
  });
});
