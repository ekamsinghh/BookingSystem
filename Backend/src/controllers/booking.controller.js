
const {
  createBookingSchema,
} = require("../validators/booking.validator");

const bookingService = require("../services/booking.service");

const createBooking = async (req, res) => {
  const result = createBookingSchema.safeParse(req.body);

  if (!result.success) {
    const message = result.error.issues
      .map((issue) => issue.message)
      .join(", ");

    const error = new Error(message);
    error.statusCode = 400;
    throw error;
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
  getMyBookings,
  cancelBooking,
};
