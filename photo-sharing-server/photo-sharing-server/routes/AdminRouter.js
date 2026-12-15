const express = require("express");
const User = require("../db/userModel");
const router = express.Router();

// POST /admin/login
router.post("/login", async (req, res) => {
  try {
    const { login_name, password } = req.body;
    if (!login_name || !password) {
      return res.status(400).send("login_name and password are required");
    }

    const user = await User.findOne({ login_name });
    if (!user || user.password !== password) {
      return res.status(400).send("Invalid login_name or password");
    }

    // Store user info in session (exclude password)
    req.session.user = {
      _id: user._id,
      login_name: user.login_name,
      first_name: user.first_name,
      last_name: user.last_name,
      location: user.location,
      description: user.description,
      occupation: user.occupation,
    };

    res.status(200).json(req.session.user);
  } catch (error) {
    res.status(400).send("Login failed");
  }
});

// POST /admin/logout
router.post("/logout", (req, res) => {
  if (!req.session.user) {
    return res.status(400).send("User is not logged in");
  }
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).send("Logout failed");
    }
    res.status(200).send("Logged out successfully");
  });
});

module.exports = router;