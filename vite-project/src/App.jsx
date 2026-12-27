
import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./components/login";
import Homepage from "./components/Homepage";
import Admin from "./components/Admin";

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("campusChartUser");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem("campusChartUser", JSON.stringify(userData));
  };

  const handleLogout = () => {
    localStorage.removeItem("campusChartToken");
    localStorage.removeItem("campusChartUser");
    sessionStorage.removeItem("campusChartToken");
    setUser(null);
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? (
            user.role === "admin" ? (
              <Navigate to="/admin" replace />
            ) : (
              <Homepage user={user} onLogout={handleLogout} />
            )
          ) : (
            <Login onLoginSuccess={handleLoginSuccess} />
          )
        }
      />

      <Route
        path="/admin"
        element={
          user && user.role === "admin" ? (
            <Admin user={user} onLogout={handleLogout} />
          ) : user ? (
            <Navigate to="/" replace />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />

      <Route
        path="/login"
        element={
          <Login onLoginSuccess={handleLoginSuccess} />
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
