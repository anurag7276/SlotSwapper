const mongoose = require('mongoose');

const SwapRequestSchema = new mongoose.Schema({

  requester: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
 
  receiver: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },

  requesterSlot: {
    type: mongoose.Schema.ObjectId,
    ref: 'Event',
    required: true,
  },

  receiverSlot: {
    type: mongoose.Schema.ObjectId,
    ref: 'Event',
    required: true,
  },
  status: {
    type: String,
    enum: ['PENDING', 'ACCEPTED', 'REJECTED'],
    default: 'PENDING',
  },
}, {
  timestamps: true,
});

SwapRequestSchema.index({ requesterSlot: 1, receiverSlot: 1 }, { unique: true });

module.exports = mongoose.model('SwapRequest', SwapRequestSchema);