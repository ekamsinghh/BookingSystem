
const {
  createBookingSchema,
  bookEventSchema,
} = require("../validators/booking.validator");

const bookingService = require("../services/booking.service");

const sendValidationError = (res, validation) => {
  const message = validation.error.issues
    .map((issue) => issue.message)
    .join(", ");

  return res.status(400).json({
    success: false,
    message,
  });
};

// Original endpoint: POST /api/bookings
const createBooking = async (req, res) => {
  const result = createBookingSchema.safeParse(req.body);

  if (!result.success) {
    return sendValidationError(res, result);
  }

  const booking = await bookingService.createBooking({
    userId: req.user._id,
    eventId: result.data.eventId,
    ticketCount: result.data.ticketCount,
  });

  res.status(201).json({
    success: true,
    message: "Tickets booked successfully",
    data: { booking },
  });
};

// Assessment endpoint:
// POST /api/events/:id/book
// Body: { tickets: 2 }
const bookEvent = async (req, res) => {
  const result = bookEventSchema.safeParse({
    eventId: req.params.id,
    tickets: req.body?.tickets,
  });

  if (!result.success) {
    return sendValidationError(res, result);
  }

  const booking = await bookingService.createBooking({
    userId: req.user._id,
    eventId: result.data.eventId,
    ticketCount: result.data.tickets,
  });

  res.status(201).json({
    success: true,
    message: "Tickets booked successfully",
    data: { booking },
  });
};

const getMyBookings = async (req, res) => {
  const bookings = await bookingService.getMyBookings(req.user._id);

  res.status(200).json({
    success: true,
    data: { bookings },
  });
};

const cancelBooking = async (req, res) => {
  const booking = await bookingService.cancelBooking({
    bookingId: req.params.id,
    userId: req.user._id,
  });

  res.status(200).json({
    success: true,
    message: "Booking cancelled successfully",
    data: { booking },
  });
};

module.exports = {
  createBooking,
  bookEvent,
  getMyBookings,
  cancelBooking,
};
