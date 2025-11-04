import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import './RequestsPage.css'; // Import the new CSS

const RequestsPage = () => {
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [outgoingRequests, setOutgoingRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Helper to format dates
  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  // 2. Fetch all requests
  const fetchRequests = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Use Promise.all to fetch both lists in parallel
      const [incomingRes, outgoingRes] = await Promise.all([
        api.get('/swap/requests/incoming'),
        api.get('/swap/requests/outgoing')
      ]);
      
      setIncomingRequests(incomingRes.data.data);
      setOutgoingRequests(outgoingRes.data.data);

    } catch (err) {
      console.error(err);
      setError('Failed to fetch swap requests.');
    }
    setIsLoading(false);
  };

  // Run fetchRequests on component load
  useEffect(() => {
    fetchRequests();
  }, []);

  // 3. Handle responding to a request (Accept/Reject)
  const handleResponse = async (requestId, accepted) => {
    try {
      await api.post(`/swap/response/${requestId}`, { accepted });
      
      // On success, refresh both lists
      fetchRequests();

    } catch (err) {
      console.error(err);
      alert(`Failed to ${accepted ? 'accept' : 'reject'} swap.`);
    }
  };

  if (isLoading) return <p>Loading your requests...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div className="requests-container">
      {/* --- INCOMING REQUESTS COLUMN --- */}
      <div className="requests-column">
        <h2>Incoming Requests</h2>
        {incomingRequests.length === 0 ? (
          <p>You have no pending incoming requests.</p>
        ) : (
          incomingRequests.map(req => (
            <div key={req._id} className="request-card">
              <p>
                <strong>{req.requester.name}</strong> wants to swap with you.
              </p>
              
              <div className="request-slot theirs">
                <span className="request-slot-title">They are offering:</span>
                {req.requesterSlot.title}
                <br />
                ({formatDateTime(req.requesterSlot.startTime)})
              </div>

              <div className="request-slot">
                <span className="request-slot-title">For your slot:</span>
                {req.receiverSlot.title}
                <br />
                ({formatDateTime(req.receiverSlot.startTime)})
              </div>
              
              <div className="request-actions">
                <button 
                  className="accept-btn"
                  onClick={() => handleResponse(req._id, true)}
                >
                  Accept
                </button>
                <button 
                  className="reject-btn"
                  onClick={() => handleResponse(req._id, false)}
                >
                  Reject
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* --- OUTGOING REQUESTS COLUMN --- */}
      <div className="requests-column">
        <h2>Outgoing Requests</h2>
        {outgoingRequests.length === 0 ? (
          <p>You have no pending outgoing requests.</p>
        ) : (
          outgoingRequests.map(req => (
            <div key={req._id} className="request-card">
              <p>
                You sent a request to <strong>{req.receiver.name}</strong>.
              </p>

              <div className="request-slot">
                <span className="request-slot-title">You offered:</span>
                {req.requesterSlot.title}
                <br />
                ({formatDateTime(req.requesterSlot.startTime)})
              </div>
              
              <div className="request-slot theirs">
                <span className="request-slot-title">For their slot:</span>
                {req.receiverSlot.title}
                <br />
                ({formatDateTime(req.receiverSlot.startTime)})
              </div>
              
              <p><strong>Status: PENDING</strong></p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RequestsPage;