const express = require("express");
const router = express.Router();
const {
  getAllTeamMembers,
  addTeamMember,
  toggleMemberStatus,
} = require("../controllers/teamController");
const { verifyToken } = require("../middlewares/authMiddleware");

// Middleware sederhana untuk cek Admin (Bisa dikembangkan lebih lanjut)
const isAdmin = (req, res, next) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Akses ditolak: Hanya Admin" });
  }
  next();
};

router.get("/", verifyToken, getAllTeamMembers);
router.post("/", verifyToken, isAdmin, addTeamMember); // Hanya Admin yang bisa tambah
router.patch("/:id/status", verifyToken, isAdmin, toggleMemberStatus); // Hanya Admin yang bisa non-aktifkan

module.exports = router;
