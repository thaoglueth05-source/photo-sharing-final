import React, { useState } from "react";
import { Box, TextField, Button, Typography, Paper, Divider, Alert } from "@mui/material";
import { useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

function LoginRegister({ onLoginSuccess }) {
  const navigate = useNavigate();

  // Login state
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Register state
  const [regLoginName, setRegLoginName] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [occupation, setOccupation] = useState("");
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    try {
      const user = await fetchModel("/admin/login", {
        method: "POST",
        body: JSON.stringify({ login_name: loginName, password: loginPassword }),
      });
      if (user && user._id) {
        onLoginSuccess(user);
        navigate(`/users/${user._id}`);
      } else {
        setLoginError("Login failed. Please try again.");
      }
    } catch (err) {
      setLoginError(err.message || "Invalid login name or password");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");

    if (regPassword !== regConfirmPassword) {
      setRegError("Passwords do not match");
      return;
    }
    if (!regLoginName || !regPassword || !firstName || !lastName) {
      setRegError("Login name, password, first name and last name are required");
      return;
    }

    try {
      const result = await fetchModel("/user", {
        method: "POST",
        body: JSON.stringify({
          login_name: regLoginName,
          password: regPassword,
          first_name: firstName,
          last_name: lastName,
          location,
          description,
          occupation,
        }),
      });
      if (result && result.login_name) {
        setRegSuccess("Registration successful! You can now login.");
        // Clear form
        setRegLoginName("");
        setRegPassword("");
        setRegConfirmPassword("");
        setFirstName("");
        setLastName("");
        setLocation("");
        setDescription("");
        setOccupation("");
      } else {
        setRegError("Registration failed");
      }
    } catch (err) {
      setRegError(err.message || "Registration failed");
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 600, mx: "auto" }}>
      <Typography variant="h4" gutterBottom>
        Please Login
      </Typography>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Login
        </Typography>
        {loginError && <Alert severity="error" sx={{ mb: 2 }}>{loginError}</Alert>}
        <form onSubmit={handleLogin}>
          <TextField
            fullWidth
            label="Login Name"
            value={loginName}
            onChange={(e) => setLoginName(e.target.value)}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            margin="normal"
            required
          />
          <Button type="submit" variant="contained" sx={{ mt: 2 }}>
            Login
          </Button>
        </form>
      </Paper>

      <Divider sx={{ my: 3 }} />

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Register as New User
        </Typography>
        {regError && <Alert severity="error" sx={{ mb: 2 }}>{regError}</Alert>}
        {regSuccess && <Alert severity="success" sx={{ mb: 2 }}>{regSuccess}</Alert>}
        <form onSubmit={handleRegister}>
          <TextField
            fullWidth
            label="Login Name"
            value={regLoginName}
            onChange={(e) => setRegLoginName(e.target.value)}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            value={regPassword}
            onChange={(e) => setRegPassword(e.target.value)}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Confirm Password"
            type="password"
            value={regConfirmPassword}
            onChange={(e) => setRegConfirmPassword(e.target.value)}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="First Name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Last Name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            margin="normal"
            multiline
            rows={2}
          />
          <TextField
            fullWidth
            label="Occupation"
            value={occupation}
            onChange={(e) => setOccupation(e.target.value)}
            margin="normal"
          />
          <Button type="submit" variant="contained" color="secondary" sx={{ mt: 2 }}>
            Register Me
          </Button>
        </form>
      </Paper>
    </Box>
  );
}

export default LoginRegister;