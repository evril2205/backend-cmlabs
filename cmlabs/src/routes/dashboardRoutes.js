const express = require("express");
const router = express.Router();
const { getDashboardStats } = require("../controllers/dashboardController");
const { verifyToken } = require("../middlewares/authMiddleware");

// Endpoint Dashboard dilindungi oleh token login
router.get("/stats", verifyToken, getDashboardStats);

module.exports = router;