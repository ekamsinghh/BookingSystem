
const express = require("express");

const eventController = require("../controllers/event.controller");
const bookingController = require("../controllers/booking.controller");

const { protect } = require("../middlewares/auth.middleware");
const { adminOnly } = require("../middlewares/admin.middleware");

const router = express.Router();

router.get("/search", eventController.getEvents);
router.get("/", eventController.getEvents);
router.get("/:id", eventController.getEventById);

router.post("/:id/book", protect, bookingController.bookEvent);

router.post("/", protect, adminOnly, eventController.createEvent);
router.put("/:id", protect, adminOnly, eventController.updateEvent);
router.delete("/:id", protect, adminOnly, eventController.deleteEvent);
router.post("/:id/add-seats", protect, adminOnly, eventController.addSeats);

module.exports = router;
