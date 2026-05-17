import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const loginAsResident = (name, phone) => {
    setUser({ role: 'resident', name, phone });
  };

  const loginAsAdmin = (username, password) => {
    if (username === 'admin' && password === 'pcmc123') {
      setUser({ role: 'admin', name: 'Administrator' });
      return true;
    }
    return false;
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, loginAsResident, loginAsAdmin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
