const Event = require('../models/Event');
const User = require('../models/User');

exports.getMyEvents = async (req, res) => {
  try {
   
    const events = await Event.find({ owner: req.user.id }).sort({ startTime: 1 }); // Sort by start time

    res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};


exports.createEvent = async (req, res) => {
  try {
    const { title, startTime, endTime } = req.body;

   
    const event = await Event.create({
      title,
      startTime,
      endTime,
      owner: req.user.id,
      status: 'BUSY', // All new events start as 'BUSY'
    });

    res.status(201).json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.error(error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ success: false, message: messages });
    }
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};


exports.updateEvent = async (req, res) => {
  try {
    let event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.owner.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this event' });
    }

   
    const { title, status } = req.body;

    // Only allow changing status to SWAPPABLE or BUSY
    if (status && !['BUSY', 'SWAPPABLE'].includes(status)) {
         return res.status(400).json({ 
           success: false, 
           message: 'Invalid status update. Can only set to BUSY or SWAPPABLE.' 
         });
    }

    // Only update fields that were provided
    const updateData = {};
    if (title) updateData.title = title;
    if (status) updateData.status = status;


    event = await Event.findByIdAndUpdate(req.params.id, updateData, {
      new: true, // Return the modified document
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};


exports.deleteEvent = async (req, res) => {
   try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    // --- Security Check ---
    if (event.owner.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this event' });
    }

  
    if (event.status === 'SWAP_PENDING') {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot delete an event that is pending a swap.' 
      });
    }

    await event.deleteOne(); // Use deleteOne() Mongoose document method

    res.status(200).json({
      success: true,
      data: {},
      message: 'Event removed',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};