// src/routes/authRoutes.js
const express = require("express");
const { register } = require("../controllers/authController");
const { login } = require("../controllers/authController");
const {
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");
const passport = require("passport");
const jwt = require("jsonwebtoken");

const router = express.Router();

// Endpoint: POST /api/auth/register
router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// Route untuk memicu login Google
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// Route Callback setelah login Google berhasil
router.get(
  "/google/callback",
  passport.authenticate("google", { session: false }),
  (req, res) => {
    // Buat JWT Token agar user tetap login di CRM
    const token = jwt.sign(
      { id: req.user.id, role: req.user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
      res.redirect(`http://localhost:3000/login-success?token=${token}`);

  }
);

module.exports = router;
