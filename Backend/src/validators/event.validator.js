
const { z } = require("zod");

const createEventSchema = z
  .object({
    eventCode: z.string().trim().min(2).max(30),
    title: z.string().trim().min(3).max(150),
    description: z.string().trim().min(10).max(5000),
    category: z.string().trim().min(2).max(60),
    venue: z.string().trim().min(2).max(150),
    location: z.string().trim().min(2).max(150),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date(),
    price: z.number().finite().min(0),
    totalSeats: z.number().int().min(1),
  })
  .strict()
  .refine((data) => data.endsAt > data.startsAt, {
    message: "Event end time must be after start time",
    path: ["endsAt"],
  })
  .refine((data) => data.startsAt > new Date(), {
    message: "Event must be scheduled in the future",
    path: ["startsAt"],
  });

const updateEventSchema = z
  .object({
    title: z.string().trim().min(3).max(150).optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    category: z.string().trim().min(2).max(60).optional(),
    venue: z.string().trim().min(2).max(150).optional(),
    location: z.string().trim().min(2).max(150).optional(),
    startsAt: z.coerce.date().optional(),
    endsAt: z.coerce.date().optional(),
    price: z.number().finite().min(0).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

const addSeatsSchema = z
  .object({
    seats: z.number().int().min(1),
  })
  .strict();

const listEventsSchema = z.object({
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sort: z.enum(["date", "price", "-date", "-price"]).default("date"),
});

module.exports = {
  createEventSchema,
  updateEventSchema,
  addSeatsSchema,
  listEventsSchema,
};
