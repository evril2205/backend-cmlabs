const express = require("express");
const router = express.Router();
const { exportLeadsReport } = require("../controllers/reportController");
const { verifyToken } = require("../middlewares/authMiddleware");

// Hanya user yang sudah login yang bisa mengekspor [cite: 73]
router.get("/leads/csv", verifyToken, exportLeadsReport);

module.exports = router;