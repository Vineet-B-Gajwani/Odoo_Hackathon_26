import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

const mockUser = {
  id: '1',
  name: 'James Anderson',
  email: 'james.anderson@assetflow.com',
  role: 'Administrator',
  avatar: null,
  department: 'IT Operations',
  phone: '+1 (555) 234-5678',
  joinDate: '2023-01-15',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(mockUser);
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const login = (email, password) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        setUser(mockUser);
        setIsAuthenticated(true);
        resolve({ success: true });
      }, 800);
    });
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
