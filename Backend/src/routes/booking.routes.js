const express = require("express");

const bookingController = require("../controllers/booking.controller");
const { protect } = require("../middlewares/auth.middleware");

const router = express.Router();

router.use(protect);

router.post("/", bookingController.createBooking);

router.get("/my", bookingController.getMyBookings);
router.get("/me", bookingController.getMyBookings);

router.patch("/:id/cancel", bookingController.cancelBooking);
router.post("/:id/cancel", bookingController.cancelBooking);

module.exports = router;
