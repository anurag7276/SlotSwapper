const Event = require('../models/Event');
const SwapRequest = require('../models/SwapRequest');
const mongoose = require('mongoose');


exports.getSwappableSlots = async (req, res) => {
  try {
    const swappableSlots = await Event.find({
      status: 'SWAPPABLE',
      owner: { $ne: req.user.id } // $ne = "not equal" to the logged-in user
    })
    .populate('owner', 'name email') // Populate owner's name and email
    .sort({ startTime: 1 });

    res.status(200).json({
      success: true,
      count: swappableSlots.length,
      data: swappableSlots,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};


exports.createSwapRequest = async (req, res) => {
  const { mySlotId, theirSlotId } = req.body;
  const session = await mongoose.startSession(); // Start a transaction

  try {
    session.startTransaction();

    // 1. Find both slots and lock them for this transaction
    const mySlot = await Event.findOne({ _id: mySlotId }).session(session);
    const theirSlot = await Event.findOne({ _id: theirSlotId }).session(session);
    
    // --- Validation ---
    if (!mySlot || !theirSlot) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: 'One or both slots not found.' });
    }
    
    // Check ownership and status
    if (mySlot.owner.toString() !== req.user.id) {
      await session.abortTransaction();
      return res.status(401).json({ success: false, message: 'You do not own the slot you are offering.' });
    }
    if (theirSlot.owner.toString() === req.user.id) {
       await session.abortTransaction();
      return res.status(400).json({ success: false, message: 'You cannot swap with yourself.' });
    }
    if (mySlot.status !== 'SWAPPABLE' || theirSlot.status !== 'SWAPPABLE') {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: 'Both slots must be "SWAPPABLE" to initiate a request.' });
    }

    // 2. Create the SwapRequest
    const swapRequest = (await SwapRequest.create([{
      requester: req.user.id,
      receiver: theirSlot.owner,
      requesterSlot: mySlotId,
      receiverSlot: theirSlotId,
    }], { session: session }))[0];

    // 3. Update both slots' status to 'SWAP_PENDING'
    mySlot.status = 'SWAP_PENDING';
    theirSlot.status = 'SWAP_PENDING';
    
    await mySlot.save({ session });
    await theirSlot.save({ session });
    
    // 4. Commit the transaction
    await session.commitTransaction();

    res.status(201).json({
      success: true,
      data: swapRequest,
      message: 'Swap request created successfully.'
    });

  } catch (error) {
    await session.abortTransaction();
    console.error(error);
    if (error.code === 11000) { // Duplicate key error
       return res.status(400).json({ success: false, message: 'A swap request for these slots already exists.' });
    }
    res.status(500).json({ success: false, message: 'Server Error' });
  } finally {
    session.endSession();
  }
};


exports.respondToSwapRequest = async (req, res) => {
  const { requestId } = req.params;
  const { accepted } = req.body; // 'accepted' should be true or false
  const session = await mongoose.startSession();

  try {
    session.startTransaction();
    
    // 1. Find the swap request
    const swapRequest = await SwapRequest.findById(requestId).session(session);

    if (!swapRequest) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: 'Swap request not found.' });
    }

    // 2. Security Check: Only the 'receiver' can respond
    if (swapRequest.receiver.toString() !== req.user.id) {
      await session.abortTransaction();
      return res.status(401).json({ success: false, message: 'You are not authorized to respond to this request.' });
    }
    
    // 3. Check if already handled
    if (swapRequest.status !== 'PENDING') {
       await session.abortTransaction();
       return res.status(400).json({ success: false, message: 'This swap request has already been handled.' });
    }

    // 4. Find the two slots
    const mySlot = await Event.findById(swapRequest.receiverSlot).session(session);
    const theirSlot = await Event.findById(swapRequest.requesterSlot).session(session);

    if (!mySlot || !theirSlot) {
       await session.abortTransaction();
       return res.status(404).json({ success: false, message: 'One or both events involved no longer exist.' });
    }

    if (accepted === true) {
    
      
      // 5a. The key transaction: Swap the owners
      const myOriginalOwner = mySlot.owner;
      mySlot.owner = theirSlot.owner;
      theirSlot.owner = myOriginalOwner;
      
      // 5b. Set status back to 'BUSY'
      mySlot.status = 'BUSY';
      theirSlot.status = 'BUSY';
      
      // 5c. Update swap request status
      swapRequest.status = 'ACCEPTED';

    } else {
      // --- Handle REJECTION ---
      
      // 5a. Set status back to 'SWAPPABLE'
      mySlot.status = 'SWAPPABLE';
      theirSlot.status = 'SWAPPABLE';
      
      // 5b. Update swap request status
      swapRequest.status = 'REJECTED';
    }
    
    // 6. Save all changes
    await mySlot.save({ session });
    await theirSlot.save({ session });
    await swapRequest.save({ session });

    // 7. Commit transaction
    await session.commitTransaction();
    
    res.status(200).json({
      success: true,
      message: `Swap request ${accepted ? 'accepted' : 'rejected'}.`,
      data: swapRequest,
    });

  } catch (error) {
    await session.abortTransaction();
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  } finally {
    session.endSession();
  }
};


exports.getIncomingRequests = async (req, res) => {
  try {
    const requests = await SwapRequest.find({
      receiver: req.user.id,
      status: 'PENDING'
    })
    .populate('requester', 'name')
    .populate('requesterSlot', 'title startTime endTime')
    .populate('receiverSlot', 'title startTime endTime');
    
    res.status(200).json({ success: true, data: requests });
  } catch (error) {
     console.error(error);
     res.status(500).json({ success: false, message: 'Server Error' });
  }
};


exports.getOutgoingRequests = async (req, res) => {
    try {
    const requests = await SwapRequest.find({
      requester: req.user.id,
      status: 'PENDING'
    })
    .populate('receiver', 'name')
    .populate('requesterSlot', 'title startTime endTime')
    .populate('receiverSlot', 'title startTime endTime');
    
    res.status(200).json({ success: true, data: requests });
  } catch (error) {
     console.error(error);
     res.status(500).json({ success: false, message: 'Server Error' });
  }
};