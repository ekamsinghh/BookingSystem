
require("dotenv").config();

const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

const { connectDatabase } = require("../src/config/database");
const User = require("../src/models/user.model");
const Event = require("../src/models/event.model");

const requiredEnv = [
  "MONGODB_URI",
  "ADMIN_NAME",
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`${key} is required to run the seed script`);
  }
}

const createAdmin = async () => {
  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    if (existingUser.role !== "admin") {
      throw new Error(
        `An account already exists for ${email}, but it is not an admin.`
      );
    }

    console.log(`Admin already exists: ${email}`);
    return;
  }

  const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);

  await User.create({
    name: process.env.ADMIN_NAME.trim(),
    email,
    password,
    role: "admin",
  });

  console.log(`Admin created: ${email}`);
};

const createSampleEvents = async () => {
  const now = Date.now();

  const events = [
    {
      eventCode: "TECH-CONF-2027",
      title: "Technology Conference 2027",
      description: "Explore modern software engineering and technology.",
      category: "technology",
      venue: "Convention Centre",
      location: "Bangalore",
      startsAt: new Date(now + 30 * 24 * 60 * 60 * 1000),
      endsAt: new Date(now + 30 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000),
      price: 799,
      totalSeats: 200,
      availableSeats: 200,
    },
    {
      eventCode: "AI-SUMMIT-2027",
      title: "AI and Innovation Summit",
      description: "A summit covering artificial intelligence and innovation.",
      category: "technology",
      venue: "Tech Park Auditorium",
      location: "Hyderabad",
      startsAt: new Date(now + 45 * 24 * 60 * 60 * 1000),
      endsAt: new Date(now + 45 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000),
      price: 999,
      totalSeats: 150,
      availableSeats: 150,
    },
    {
      eventCode: "MUSIC-FEST-2027",
      title: "Live Music Festival",
      description: "An evening of live performances and music.",
      category: "music",
      venue: "Open Air Arena",
      location: "Mumbai",
      startsAt: new Date(now + 60 * 24 * 60 * 60 * 1000),
      endsAt: new Date(now + 60 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000),
      price: 599,
      totalSeats: 500,
      availableSeats: 500,
    },
  ];

  for (const event of events) {
    const result = await Event.updateOne(
      { eventCode: event.eventCode },
      { $setOnInsert: event },
      { upsert: true, runValidators: true }
    );

    console.log(
      result.upsertedCount
        ? `Created event: ${event.eventCode}`
        : `Event already exists: ${event.eventCode}`
    );
  }
};

const seed = async () => {
  try {
    await connectDatabase();

    await createAdmin();
    await createSampleEvents();

    console.log("Database seeding completed successfully.");
  } catch (error) {
    console.error("Database seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
