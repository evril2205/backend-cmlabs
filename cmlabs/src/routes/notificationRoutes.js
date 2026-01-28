const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middlewares/authMiddleware");
const {
  getNotifications,
  updateNotifications,
} = require("../controllers/notificationController");

router.get("/", verifyToken, getNotifications);
router.put("/", verifyToken, updateNotifications);

module.exports = router;
