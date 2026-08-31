import { createContext, useContext, useState, useEffect } from 'react';
import { apiPost } from '../api/client';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
      
      const checkAuth = async () => {
        try {
          const res = await fetch(`http://localhost:8080/api/auth/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: localStorage.getItem('token') })
          });
          if (!res.ok) {
            logout();
            window.location.href = "/login";
          }
        } catch (e) {}
      };
      
      checkAuth();
      const interval = setInterval(checkAuth, 3000);
      setLoading(false);
      return () => clearInterval(interval);
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (username, password) => {
    try {
      const response = await apiPost('/auth/login', { username, password });
      localStorage.setItem('token', response.token);
      const userObj = { username: response.username, role: response.role, authorId: response.authorId };
      localStorage.setItem('user', JSON.stringify(userObj));
      setUser(userObj);
      return { success: true, role: response.role };
    } catch (error) {
      return { success: false, message: error.message || 'Login failed' };
    }
  };

  const signup = async (signupData) => {
    try {
      const response = await apiPost('/auth/signup', signupData);
      localStorage.setItem('token', response.token);
      const userObj = { 
        username: response.username, 
        role: response.role,
        authorId: response.authorId 
      };
      localStorage.setItem('user', JSON.stringify(userObj));
      setUser(userObj);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message || 'Signup failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
        {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
