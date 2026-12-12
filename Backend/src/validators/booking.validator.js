
const { z } = require("zod");

const createBookingSchema = z
  .object({
    eventId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid event ID"),
    ticketCount: z.number().int().min(1, "At least one ticket is required"),
  })
  .strict();

module.exports = { createBookingSchema };
