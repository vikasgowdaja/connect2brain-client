import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';

/**
 * Custom hook for automatic logout functionality
 * NOTE: Auto-logout is DISABLED by default - users stay logged in when switching tabs.
 * Logout only happens during active quiz/exam when user switches tabs (handled in Quiz.jsx).
 */
export const useAutoLogout = () => {
  const navigate = useNavigate();
  const isLoggedIn = useRef(false);

  // Check if user is logged in
  useEffect(() => {
    const navigationState = localStorage.getItem('Navigation_state');
    isLoggedIn.current = navigationState === 'true';
  }, []);

  // Function to perform logout (only used for manual logout)
  const performLogout = () => {
    if (isLoggedIn.current) {
      // Clear all authentication data
      localStorage.removeItem('Navigation_state');
      localStorage.removeItem('name');
      localStorage.removeItem('user_type_id');
      localStorage.removeItem('users_id');
      localStorage.removeItem('college_id');
      localStorage.removeItem('branch_id');
      localStorage.removeItem('email');
      localStorage.removeItem('username');
      localStorage.removeItem('user_type');
      
      // Update login state
      isLoggedIn.current = false;
      
      // Navigate to login page
      navigate('/');
    }
  };

  // No auto-logout listeners - users stay logged in by default
  // Quiz tab-switch logout is handled in Quiz.jsx itself

  // Return logout function for manual use if needed
  return { performLogout };
};
