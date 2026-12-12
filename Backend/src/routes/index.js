
const express = require("express");
const healthRoutes = require("./health.routes");
const authRoutes = require("./auth.routes");
const eventRoutes = require("./event.routes");

const router = express.Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/events", eventRoutes);

module.exports = router;
