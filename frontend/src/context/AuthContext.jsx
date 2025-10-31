import React, { createContext, useState, useEffect } from "react";
import { setAuthToken } from "../api/api"; // ✅ import this

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("token");
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
      setAuthToken(savedToken); // ✅ load token into axios headers
    }
    setLoading(false);
  }, []);

  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", jwtToken);
    setAuthToken(jwtToken); // ✅ very important
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.clear();
    setAuthToken(null); // ✅ remove token from axios headers
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
