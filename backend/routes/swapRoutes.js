const express = require('express');
const router = express.Router();

const {
  getSwappableSlots,
  createSwapRequest,
  respondToSwapRequest,
  getIncomingRequests,
  getOutgoingRequests
} = require('../controllers/swapController');

const { protect } = require('../middleware/authMiddleware');


router.use(protect);




router.get('/swappable-slots', getSwappableSlots);


router.post('/request', createSwapRequest);

router.post('/response/:requestId', respondToSwapRequest);


router.get('/requests/incoming', getIncomingRequests);


router.get('/requests/outgoing', getOutgoingRequests);

module.exports = router;