
const { z } = require("zod");

const dateFilterSchema = z
  .string()
  .trim()
  .refine((value) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const parsed = new Date(`${value}T00:00:00.000Z`);

      return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === value
      );
    }

    const isIsoTimestamp =
      /^\d{4}-\d{2}-\d{2}T/.test(value) &&
      /(?:Z|[+-]\d{2}:\d{2})$/i.test(value);

    return (
      isIsoTimestamp &&
      !Number.isNaN(new Date(value).getTime())
    );
  }, "Invalid date. Use YYYY-MM-DD or an ISO timestamp with timezone");

const optionalDateFilter = z.preprocess(
  (value) =>
    value === "" || value == null ? undefined : value,
  dateFilterSchema.optional()
);

const optionalNonNegativeNumber = z.preprocess(
  (value) =>
    value === "" || value == null ? undefined : value,
  z.coerce.number().finite().min(0).optional()
);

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
    eventCode: z.string().trim().min(2).max(30).optional(),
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

const parseDateFilterBoundary = (
  value,
  isEndOfDay = false
) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const time = isEndOfDay
      ? "23:59:59.999"
      : "00:00:00.000";

    return new Date(`${value}T${time}Z`);
  }

  return new Date(value);
};

const listEventsSchema = z
  .object({
    search: z.string().trim().optional(),
    category: z.string().trim().optional(),

    startDate: optionalDateFilter,
    endDate: optionalDateFilter,

    minPrice: optionalNonNegativeNumber,
    maxPrice: optionalNonNegativeNumber,

    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(100).default(10),

    sort: z
      .enum(["date", "price", "-date", "-price"])
      .default("date"),
  })
  .superRefine((filters, context) => {
    if (
      filters.startDate &&
      filters.endDate &&
      parseDateFilterBoundary(filters.startDate) >
        parseDateFilterBoundary(filters.endDate, true)
    ) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date must be on or after start date",
      });
    }

    if (
      filters.minPrice !== undefined &&
      filters.maxPrice !== undefined &&
      filters.minPrice > filters.maxPrice
    ) {
      context.addIssue({
        code: "custom",
        path: ["maxPrice"],
        message:
          "Maximum price must be greater than or equal to minimum price",
      });
    }
  });

module.exports = {
  createEventSchema,
  updateEventSchema,
  addSeatsSchema,
  listEventsSchema,
};
