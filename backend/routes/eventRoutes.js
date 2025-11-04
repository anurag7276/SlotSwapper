const express = require('express');
const router = express.Router();

// Import controller functions
const {
  getMyEvents,
  createEvent,
  updateEvent,
  deleteEvent
} = require('../controllers/eventController');

// Import the authentication middleware
const { protect } = require('../middleware/authMiddleware');


router.use(protect);

// Get all of my events
router.get('/my-events', getMyEvents);

// Create a new event
router.post('/', createEvent);

// Update or Delete a specific event by its ID
router
  .route('/:id')
  .put(updateEvent)
  .delete(deleteEvent);

module.exports = router;