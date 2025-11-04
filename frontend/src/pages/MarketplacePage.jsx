import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Modal from '../components/Modal'; 
import './MarketplacePage.css'; 

const MarketplacePage = () => {
  const [availableSlots, setAvailableSlots] = useState([]);
  const [mySwappableSlots, setMySwappableSlots] = useState([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [mySelectedSlotId, setMySelectedSlotId] = useState(''); 
  const [modalMessage, setModalMessage] = useState({ type: '', content: '' });

  // 1. Helper to format dates (from Dashboard)
  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  // 2. Fetch all available slots from other users
  const fetchAvailableSlots = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/swap/swappable-slots');
      setAvailableSlots(res.data.data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Could not fetch available slots.');
    }
    setIsLoading(false);
  };

  // 3. Fetch *my* swappable slots (for the modal)
  const fetchMySwappableSlots = async () => {
    try {
      const res = await api.get('/events/my-events');
      // Filter for only 'SWAPPABLE' slots
      const mySlots = res.data.data.filter(event => event.status === 'SWAPPABLE');
      setMySwappableSlots(mySlots);
    } catch (err) {
      console.error(err);
    }
  };

  // Run on component load
  useEffect(() => {
    fetchAvailableSlots();
  }, []);

  // 4. Handle opening the modal
  const handleOpenModal = (slot) => {
    setSelectedSlot(slot); 
    fetchMySwappableSlots(); 
    setIsModalOpen(true);
    setMySelectedSlotId(''); 
    setModalMessage({ type: '', content: '' }); 
  };

  // 5. Handle closing the modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedSlot(null);
    setModalMessage({ type: '', content: '' });
  };

  // 6. Handle the final swap request submission
  const handleSubmitSwap = async () => {
    if (!mySelectedSlotId) {
      setModalMessage({ type: 'error', content: 'Please select one of your slots to offer.' });
      return;
    }

    try {
      // The core API call
      await api.post('/swap/request', {
        mySlotId: mySelectedSlotId,
        theirSlotId: selectedSlot._id,
      });

      setModalMessage({ type: 'success', content: 'Swap request sent successfully!' });
      
      // Refresh the marketplace list (the slot is now SWAP_PENDING)
      fetchAvailableSlots();
      
      // Close the modal after a short delay
      setTimeout(() => {
        handleCloseModal();
      }, 2000);

    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to send swap request.';
      setModalMessage({ type: 'error', content: errMsg });
    }
  };


  if (isLoading) return <p>Loading available slots...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div className="marketplace-container">
      <h2>Marketplace</h2>
      <p>Here are all the slots available for swapping from other users.</p>

      <div className="event-list">
        {availableSlots.length === 0 ? (
          <p>No swappable slots available right now.</p>
        ) : (
          availableSlots.map(slot => (
            <div key={slot._id} className="event-card">
              <h4>{slot.title}</h4>
              <p>
                <strong>Owner:</strong> {slot.owner.name}
              </p>
              <p>
                <strong>Start:</strong> {formatDateTime(slot.startTime)}
              </p>
              <p>
                <strong>End:</strong> {formatDateTime(slot.endTime)}
              </p>
              <div className="event-actions">
                <button onClick={() => handleOpenModal(slot)}>
                  Request Swap
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* --- SWAP REQUEST MODAL --- */}
      <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
        <div className="swap-modal-content">
          <h3>Request a Swap</h3>
          <p>
            You are requesting <strong>{selectedSlot?.title}</strong> from{' '}
            <strong>{selectedSlot?.owner.name}</strong>.
          </p>
          <p>Please choose one of your swappable slots to offer in exchange:</p>

          {mySwappableSlots.length === 0 ? (
            <p>You have no "SWAPPABLE" slots to offer. Please go to your dashboard to mark an event as swappable first.</p>
          ) : (
            <div className="form-group">
              <label htmlFor="my-slot-select">My Available Slots:</label>
              <select 
                id="my-slot-select"
                value={mySelectedSlotId}
                onChange={(e) => setMySelectedSlotId(e.target.value)}
              >
                <option value="" disabled>-- Select your slot --</option>
                {mySwappableSlots.map(slot => (
                  <option key={slot._id} value={slot._id}>
                    {slot.title} ({formatDateTime(slot.startTime)})
                  </option>
                ))}
              </select>
            </div>
          )}
          
          {modalMessage.content && (
            <div className={`modal-message ${modalMessage.type}`}>
              {modalMessage.content}
            </div>
          )}

          <div className="modal-actions">
            <button className="cancel-btn" onClick={handleCloseModal}>Cancel</button>
            <button 
              onClick={handleSubmitSwap}
              disabled={!mySelectedSlotId || mySwappableSlots.length === 0}
            >
              Send Request
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MarketplacePage;