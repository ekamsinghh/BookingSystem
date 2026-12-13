
const { z } = require("zod");

const objectIdSchema = z.string().regex(
  /^[a-f\d]{24}$/i,
  "Invalid event ID"
);

const createBookingSchema = z
  .object({
    eventId: objectIdSchema,
    ticketCount: z.number().int().min(
      1,
      "At least one ticket is required"
    ),
  })
  .strict();

const bookEventSchema = z
  .object({
    eventId: objectIdSchema,
    tickets: z.number().int().min(
      1,
      "At least one ticket is required"
    ),
  })
  .strict();

module.exports = {
  createBookingSchema,
  bookEventSchema,
};
