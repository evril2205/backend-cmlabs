const express = require("express");
const router = express.Router();

const {
  createUser,
  activateUser,
  updateUser,
  getUserById,
  getAllUsers,
  deleteUser,
  getAdmins,
  updateProfile,
  getMyProfile,
  updateProfilePicture,
  updatePassword,
  getActivationUser,
  getAssignableUsers,
} = require("../controllers/userController");

const { verifyToken } = require("../middlewares/authMiddleware");
const { allowRoles } = require("../middlewares/roleMiddleware");
const upload = require("../middlewares/uploadMiddleware");

/* ===============================
   PROFILE & UTILS (Statik)
=============================== */
router.get("/me", verifyToken, getMyProfile);
router.get("/assignable", verifyToken, getAssignableUsers); // ⬅️ Pindahkan ke atas agar tidak bentrok dengan :id
router.get("/admins", verifyToken, allowRoles("SUPERADMIN"), getAdmins);

/* ===============================
   ACTIONS (Statik)
=============================== */
router.put("/update", verifyToken, updateProfile);
router.put("/updatePassword", verifyToken, updatePassword);
router.post("/upload-photo", verifyToken, upload.fields([{ name: "profilePicture", maxCount: 1 }]), updateProfilePicture);

/* ===============================
   ACTIVATION
=============================== */
router.get("/activate/:token", getActivationUser);
router.post("/activate/:token", activateUser);

/* ===============================
   ADMIN / SUPERADMIN OPERATIONS
=============================== */
router.get("/all", verifyToken, allowRoles("ADMIN", "SUPERADMIN"), getAllUsers);

router.post("/", verifyToken, allowRoles("ADMIN", "SUPERADMIN"), createUser);

// Route dengan ID (Dinamis) diletakkan paling bawah
router.get("/:id", verifyToken, allowRoles("ADMIN", "SUPERADMIN"), getUserById);
router.put("/:id", verifyToken, allowRoles("ADMIN", "SUPERADMIN"), updateUser);
router.delete("/:id", verifyToken, allowRoles("SUPERADMIN"), deleteUser);

module.exports = router;