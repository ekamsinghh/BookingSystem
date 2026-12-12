
const eventService = require("../services/event.service");

const {
  createEventSchema,
  updateEventSchema,
  addSeatsSchema,
  listEventsSchema,
} = require("../validators/event.validator");

const validate = (schema, data) => {
  const result = schema.safeParse(data);

  if (!result.success) {
    const error = new Error(
      result.error.issues.map((issue) => issue.message).join(", ")
    );
    error.statusCode = 400;
    throw error;
  }

  return result.data;
};

const createEvent = async (req, res) => {
  const data = validate(createEventSchema, req.body);
  const event = await eventService.createEvent(data);

  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: { event },
  });
};

const getEvents = async (req, res) => {
  const filters = validate(listEventsSchema, req.query);
  const result = await eventService.getEvents(filters);

  res.status(200).json({
    success: true,
    data: result,
  });
};

const getEventById = async (req, res) => {
  const event = await eventService.getEventById(req.params.id);

  res.status(200).json({
    success: true,
    data: { event },
  });
};

const updateEvent = async (req, res) => {
  const updates = validate(updateEventSchema, req.body);

  const event = await eventService.updateEvent(
    req.params.id,
    updates
  );

  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: { event },
  });
};

const addSeats = async (req, res) => {
  const { seats } = validate(addSeatsSchema, req.body);

  const event = await eventService.addSeats(
    req.params.id,
    seats
  );

  res.status(200).json({
    success: true,
    message: "Seats added successfully",
    data: { event },
  });
};

const deleteEvent = async (req, res) => {
  const result = await eventService.deleteEvent(req.params.id);

  res.status(200).json({
    success: true,
    message: result.message,
    data: {
      event: result.event,
      action: result.action,
    },
  });
};

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  addSeats,
  deleteEvent,
};
