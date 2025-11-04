import React, { useState, useEffect } from 'react';
import api from '../utils/api'; 
import './DashboardPage.css'; 

const DashboardPage = () => {
  // State for the user's events
  const [events, setEvents] = useState([]);
  
  // State for the new event form
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  
  // State for errors or success messages
  const [message, setMessage] = useState({ type: '', content: '' });

  // --- 1. Fetch User's Events ---
  const fetchMyEvents = async () => {
    try {
      const res = await api.get('/events/my-events');
      setEvents(res.data.data);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', content: 'Could not fetch events.' });
    }
  };

  // Run fetchMyEvents on component load
  useEffect(() => {
    fetchMyEvents();
  }, []); // Empty dependency array means this runs once on mount

  // --- 2. Handle New Event Creation ---
  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setMessage({ type: '', content: '' });

    try {
      // Create new Date objects from the local datetime strings
      const start = new Date(startTime);
      const end = new Date(endTime);

      if (end <= start) {
        setMessage({ type: 'error', content: 'End time must be after start time.' });
        return;
      }
      
      const res = await api.post('/events', { title, startTime: start, endTime: end });
      
      // Add new event to the list without a full refresh
      setEvents([...events, res.data.data]);
      
      // Clear the form
      setTitle('');
      setStartTime('');
      setEndTime('');
      setMessage({ type: 'success', content: 'Event created successfully!' });

    } catch (err) {
      const errMsg = err.response?.data?.message || 'Event creation failed.';
      setMessage({ type: 'error', content: errMsg });
    }
  };

  // --- 3. Handle Status Update ---
  const handleStatusChange = async (eventId, newStatus) => {
    try {
      const res = await api.put(`/events/${eventId}`, { status: newStatus });
      
      // Update the event in our local state
      setEvents(events.map(event => 
        event._id === eventId ? res.data.data : event
      ));
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', content: 'Could not update event status.' });
    }
  };

  // --- 4. Handle Event Deletion ---
  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }
    
    try {
      await api.delete(`/events/${eventId}`);
      
      // Remove the event from our local state
      setEvents(events.filter(event => event._id !== eventId));
      setMessage({ type: 'success', content: 'Event deleted.' });
      
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Could not delete event.';
      setMessage({ type: 'error', content: errMsg });
    }
  };
  
  // Helper to format dates
  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };


  const formatForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    // Format as 'YYYY-MM-DDTHH:MM'
    return date.toISOString().slice(0, 16);
  };

  return (
    <div className="dashboard-container">
      {/* --- CREATE EVENT FORM --- */}
      <div className="dashboard-form">
        <h3>Create New Event</h3>
        <form onSubmit={handleCreateEvent}>
          {message.content && (
            <div className={`message ${message.type}`}>
              {message.content}
            </div>
          )}
          <div className="form-group">
            <label htmlFor="title">Event Title</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="startTime">Start Time</label>
            <input
              type="datetime-local"
              id="startTime"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="endTime">End Time</label>
            <input
              type="datetime-local"
              id="endTime"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
          </div>
          <button type="submit">Create Event</button>
        </form>
      </div>

      {/* --- EVENT LIST --- */}
      <div className="dashboard-list">
        <h2>My Events</h2>
        <div className="event-list">
          {events.length === 0 ? (
            <p>You have no events. Create one to get started!</p>
          ) : (
            events.map(event => (
              <div key={event._id} className="event-card">
                <h4>{event.title}</h4>
                <p>
                  <strong>Start:</strong> {formatDateTime(event.startTime)}
                </p>
                <p>
                  <strong>End:</strong> {formatDateTime(event.endTime)}
                </p>
                <p>
                  <strong>Status:</strong> 
                  <span className={`event-status event-status-${event.status}`}>
                    {event.status}
                  </span>
                </p>
                <div className="event-actions">
                 
                  {event.status === 'BUSY' && (
                    <button 
                      onClick={() => handleStatusChange(event._id, 'SWAPPABLE')}
                    >
                      Make Swappable
                    </button>
                  )}
                 
                  {event.status === 'SWAPPABLE' && (
                    <button 
                      onClick={() => handleStatusChange(event._id, 'BUSY')}
                    >
                      Make Busy
                    </button>
                  )}
                 
                  <button 
                    className="delete-btn"
                    onClick={() => handleDeleteEvent(event._id)}
                    disabled={event.status === 'SWAP_PENDING'}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;