import { createContext, useContext, useState } from 'react';

const AppContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(() =>
    Boolean(sessionStorage.getItem('auth-token'))
  );
  const [userName, setUserName] = useState(() => sessionStorage.getItem('name') || '');

  const login = ({ token, name, email }) => {
    if (token) {
      sessionStorage.setItem('auth-token', token);
    }
    if (name !== undefined) {
      sessionStorage.setItem('name', name);
      setUserName(name);
    }
    if (email !== undefined) {
      sessionStorage.setItem('email', email);
    }
    setIsLoggedIn(true);
  };

  const logout = () => {
    sessionStorage.removeItem('auth-token');
    sessionStorage.removeItem('name');
    sessionStorage.removeItem('email');
    setIsLoggedIn(false);
    setUserName('');
  };

  return (
    <AppContext.Provider
      value={{ isLoggedIn, setIsLoggedIn, userName, setUserName, login, logout }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
