import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css'; // Import the styles

const Navbar = () => {
  const { user, logout } = useAuth(); 
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    // After logout, redirect to the login page
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        SlotSwapper
      </Link>

      <div className="nav-links">
        
        <NavLink to="/">My Dashboard</NavLink>
        <NavLink to="/marketplace">Marketplace</NavLink>
        <NavLink to="/requests">Requests</NavLink>
      </div>

      <div className="nav-user">
       
        <span>Welcome, {user?.name || 'User'}</span>
        <button onClick={handleLogout} className="logout-button">
          Log Out
        </button>
      </div>
    </nav>
  );
};

export default Navbar;