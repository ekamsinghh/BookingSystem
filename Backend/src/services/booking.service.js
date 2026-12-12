
const mongoose = require("mongoose");
const Booking = require("../models/booking.model");
const Event = require("../models/event.model");

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const validateId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createError("Invalid booking ID", 400);
  }
};

const createBooking = async ({ userId, eventId, ticketCount }) => {
  const session = await mongoose.startSession();
  let createdBooking;

  try {
    await session.withTransaction(async () => {
      const now = new Date();

      const event = await Event.findOne({
        _id: eventId,
        isArchived: false,
      }).session(session);

      if (!event) {
        throw createError("Event not found", 404);
      }

      if (event.startsAt <= now) {
        throw createError("Cannot book tickets for an event that has started", 400);
      }

      // Conditional atomic update prevents two users from booking
      // more seats than are available.
      const updatedEvent = await Event.findOneAndUpdate(
        {
          _id: eventId,
          isArchived: false,
          startsAt: { $gt: now },
          availableSeats: { $gte: ticketCount },
        },
        {
          $inc: { availableSeats: -ticketCount },
        },
        {
          session,
          returnDocument: "after",
        }
      );

      if (!updatedEvent) {
        throw createError("Not enough seats available", 409);
      }

      const totalPrice = Number(
        (event.price * ticketCount).toFixed(2)
      );

      const [booking] = await Booking.create(
        [
          {
            user: userId,
            event: eventId,
            ticketCount,
            totalPrice,
            bookingDate: now,
            status: "confirmed",
          },
        ],
        { session }
      );

      createdBooking = booking;
    });
  } finally {
    await session.endSession();
  }

  return createdBooking;
};

const getMyBookings = async (userId) => {
  return Booking.find({ user: userId })
    .populate(
      "event",
      "eventCode title category venue location startsAt endsAt price"
    )
    .sort({ bookingDate: -1 });
};

const cancelBooking = async ({ bookingId, userId }) => {
  validateId(bookingId);

  const session = await mongoose.startSession();
  let cancelledBooking;

  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: bookingId,
        user: userId,
      }).session(session);

      if (!booking) {
        throw createError("Booking not found", 404);
      }

      if (booking.status !== "confirmed") {
        throw createError("Booking has already been cancelled", 409);
      }

      const event = await Event.findById(booking.event).session(session);

      if (!event) {
        throw createError("Associated event not found", 404);
      }

      if (event.startsAt <= new Date()) {
        throw createError("Bookings cannot be cancelled after the event starts", 400);
      }

      // Conditional update prevents duplicate cancellation.
      const updatedBooking = await Booking.findOneAndUpdate(
        {
          _id: bookingId,
          user: userId,
          status: "confirmed",
        },
        {
          $set: { status: "cancelled" },
        },
        {
          session,
          returnDocument: "after",
        }
      );

      if (!updatedBooking) {
        throw createError("Booking has already been cancelled", 409);
      }

      await Event.updateOne(
        { _id: event._id },
        { $inc: { availableSeats: booking.ticketCount } },
        { session }
      );

      cancelledBooking = updatedBooking;
    });
  } finally {
    await session.endSession();
  }

  return cancelledBooking;
};

module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
