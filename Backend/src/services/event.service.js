const mongoose = require("mongoose");
const Event = require("../models/event.model");
const Booking = require("../models/booking.model");

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};
const validateId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createError("Invalid event ID", 400);
  }
};

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getDateFilterValue = (value, isEndOfDay = false) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const time = isEndOfDay
      ? "23:59:59.999"
      : "00:00:00.000";

    return new Date(`${value}T${time}Z`);
  }

  return new Date(value);
};

const createEvent = async (data) => {
  const normalizedCode = data.eventCode.toUpperCase().trim();

  const existingEvent = await Event.findOne({
    eventCode: normalizedCode,
  });

  if (existingEvent) {
    throw createError("An event with this code already exists", 409);
  }

  try {
    return await Event.create({
      ...data,
      eventCode: normalizedCode,
      category: data.category.toLowerCase(),
      availableSeats: data.totalSeats,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw createError("An event with this code already exists", 409);
    }
    throw error;
  }
};


const getEvents = async (filters) => {
  const {
    search,
    category,
    startDate,
    endDate,
    minPrice,
    maxPrice,
    page,
    limit,
    sort,
  } = filters;

  const query = {
    isArchived: false,
    startsAt: { $gt: new Date() },
  };

  if (category) {
    query.category = category.toLowerCase();
  }

  if (search) {
    const safeSearch = escapeRegex(search);

    query.$or = [
      { title: { $regex: safeSearch, $options: "i" } },
      { description: { $regex: safeSearch, $options: "i" } },
      { venue: { $regex: safeSearch, $options: "i" } },
      { location: { $regex: safeSearch, $options: "i" } },
    ];
  }

  if (startDate) {
    query.startsAt.$gte = getDateFilterValue(startDate);
  }

  if (endDate) {
    query.startsAt.$lte = getDateFilterValue(endDate, true);
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};

    if (minPrice !== undefined) {
      query.price.$gte = minPrice;
    }

    if (maxPrice !== undefined) {
      query.price.$lte = maxPrice;
    }
  }

  const sortOptions = {
    date: { startsAt: 1 },
    "-date": { startsAt: -1 },
    price: { price: 1 },
    "-price": { price: -1 },
  };

  const skip = (page - 1) * limit;

  const [events, total] = await Promise.all([
    Event.find(query)
      .sort(sortOptions[sort])
      .skip(skip)
      .limit(limit),

    Event.countDocuments(query),
  ]);

  return {
    events,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getEventById = async (id) => {
  validateId(id);
  const event = await Event.findOne({
    _id: id,
    isArchived: false,
  });

  if (!event) {
    throw createError("Event not found", 404);
  }

  return event;
};


const updateEvent = async (id, updates) => {
  validateId(id);

  const event = await Event.findOne({
    _id: id,
    isArchived: false,
  });

  if (!event) {
    throw createError("Event not found", 404);
  }

  const normalizedUpdates = { ...updates };

  if (normalizedUpdates.eventCode) {
    normalizedUpdates.eventCode = normalizedUpdates.eventCode
      .toUpperCase()
      .trim();

    const existingEvent = await Event.findOne({
      eventCode: normalizedUpdates.eventCode,
      _id: { $ne: id },
    });

    if (existingEvent) {
      throw createError(
        "An event with this code already exists",
        409
      );
    }
  }

  const startsAt = normalizedUpdates.startsAt || event.startsAt;
  const endsAt = normalizedUpdates.endsAt || event.endsAt;

  if (endsAt <= startsAt) {
    throw createError(
      "Event end time must be after start time",
      400
    );
  }

  if (
    (normalizedUpdates.startsAt || normalizedUpdates.endsAt) &&
    startsAt <= new Date()
  ) {
    throw createError(
      "Event must remain in the future",
      400
    );
  }

  Object.assign(event, normalizedUpdates);

  try {
    await event.save();
  } catch (error) {
    if (error.code === 11000) {
      throw createError(
        "An event with this code already exists",
        409
      );
    }

    throw error;
  }

  return event;
};

const addSeats = async (id, seats) => {
  validateId(id);
  const event = await Event.findOneAndUpdate(
    {
      _id: id,
      isArchived: false,
      startsAt: { $gt: new Date() },
    },
    {
      $inc: {
        totalSeats: seats,
        availableSeats: seats,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!event) {
    throw createError("Upcoming event not found", 404);
  }

  return event;
};

const deleteEvent = async (id) => {
  validateId(id);

  const session = await mongoose.startSession();
  let result;

  try {
    await session.withTransaction(async () => {
      const event = await Event.findOne({
        _id: id,
        isArchived: false,
      }).session(session);

      if (!event) {
        throw createError("Event not found", 404);
      }

      const hasBookingHistory = await Booking.exists({
        event: id,
      }).session(session);

      if (hasBookingHistory) {
        event.isArchived = true;
        await event.save({ session });

        result = {
          event,
          action: "archived",
          message: "Event archived because booking history exists",
        };
      } else {
        await Event.deleteOne({ _id: id }, { session });

        result = {
          event,
          action: "deleted",
          message: "Event permanently deleted",
        };
      }
    });

    return result;
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  addSeats,
  deleteEvent,
};
