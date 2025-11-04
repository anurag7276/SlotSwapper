import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode'; 
import api from '../utils/api'; 

// 1. Create the Context
const AuthContext = createContext();

// 2. Create the Provider (the component that will wrap our app)
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 3. useEffect runs on app load
  useEffect(() => {
    // Check if a token exists in localStorage
    const token = localStorage.getItem('token');
    
    if (token) {
      try {
        // Decode the token to get user info (like ID)
        const decodedUser = jwtDecode(token);
        
        // Check if the token is expired
        const isExpired = decodedUser.exp * 1000 < Date.now();

        if (isExpired) {
          // Clear token and user if expired
          localStorage.removeItem('token');
          setUser(null);
        } else {
        
          setUser({ id: decodedUser.id }); 
         
          const storedUser = localStorage.getItem('user');
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }
        }
      } catch (error) {
        console.error("Error decoding token", error);
        localStorage.removeItem('token');
        setUser(null);
      }
    }
    setLoading(false); // Finished loading
  }, []);

  // 4. Login Function
  const login = async (email, password) => {
    // Our 'api' instance already has the baseURL /api
    const res = await api.post('/auth/login', { email, password });
    
    // Save token and user data
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user)); // Store user
    
    // Set user in state
    setUser(res.data.user);
    
    return res.data;
  };

  // 5. Register Function
  const register = async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user)); // Store user
    
    setUser(res.data.user);
    
    return res.data;
  };


  // 6. Logout Function
  const logout = () => {
    // Clear token and user from localStorage and state
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  // 7. Pass the values to all children
  return (
    <AuthContext.Provider value={{ user, login, logout, register, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// 8. Create a custom hook to use the context easily
export const useAuth = () => {
  return useContext(AuthContext);
};