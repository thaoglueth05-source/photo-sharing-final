import './App.css';

import React, { useState, useEffect } from "react";
import { Grid, Paper } from "@mui/material";
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import LoginRegister from "./components/LoginRegister";

function AppContent() {
  const [loggedInUser, setLoggedInUser] = useState(null);
  const location = useLocation();

  // Try to restore session on load (optional, since we use cookies, but for simplicity we rely on login)
  useEffect(() => {
    // Could check /admin/status or similar, but for now start logged out
    const saved = localStorage.getItem("loggedInUser");
    if (saved) {
      try {
        setLoggedInUser(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const handleLoginSuccess = (user) => {
    setLoggedInUser(user);
    localStorage.setItem("loggedInUser", JSON.stringify(user));
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    localStorage.removeItem("loggedInUser");
  };

  const isLoggedIn = !!loggedInUser;

  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TopBar loggedInUser={loggedInUser} onLogout={handleLogout} />
        </Grid>
        <div className="main-topbar-buffer" />
        <Grid item sm={3}>
          <Paper className="main-grid-item">
            <UserList isLoggedIn={isLoggedIn} />
          </Paper>
        </Grid>
        <Grid item sm={9}>
          <Paper className="main-grid-item">
            {!isLoggedIn ? (
              <LoginRegister onLoginSuccess={handleLoginSuccess} />
            ) : (
              <Routes>
                <Route path="/users/:userId" element={<UserDetail />} />
                <Route path="/photos/:userId" element={<UserPhotos loggedInUser={loggedInUser} />} />
                <Route path="/users" element={<UserList isLoggedIn={isLoggedIn} />} />
                <Route path="/comments/:userId" element={<UserComments />} />
                <Route path="/" element={<Navigate to={`/users/${loggedInUser._id}`} replace />} />
                <Route path="*" element={<Navigate to={`/users/${loggedInUser._id}`} replace />} />
              </Routes>
            )}
          </Paper>
        </Grid>
      </Grid>
    </div>
  );
}

const App = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;