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
} = require("../controllers/userController");

const { verifyToken } = require("../middlewares/authMiddleware");
const { allowRoles } = require("../middlewares/roleMiddleware");
const upload = require("../middlewares/uploadMiddleware");

/* ===============================
   PROFILE (Self-Service)
=============================== */
router.get("/me", verifyToken, getMyProfile);

router.put("/update", verifyToken, updateProfile);
router.put("/updatePassword", verifyToken, updatePassword);

router.post(
  "/upload-photo",
  verifyToken,
  upload.fields([
    { name: "profilePicture", maxCount: 1 },
    { name: "coverPicture", maxCount: 1 },
  ]),
  updateProfilePicture
);

/* ===============================
   ADMIN / SUPERADMIN
=============================== */
router.get(
  "/all",
  verifyToken,
  allowRoles("ADMIN", "SUPERADMIN"),
  getAllUsers
);

router.get(
  "/admins",
  verifyToken,
  allowRoles("SUPERADMIN"), // ⬅️ biasanya cuma superadmin
  getAdmins
);

router.post(
  "/",
  verifyToken,
  allowRoles("ADMIN", "SUPERADMIN"),
  createUser
);

router.put(
  "/:id",
  verifyToken,
  allowRoles("ADMIN", "SUPERADMIN"),
  updateUser
);

router.delete(
  "/:id",
  verifyToken,
  allowRoles("SUPERADMIN"), // ⬅️ delete user biasanya superadmin
  deleteUser
);

/* ===============================
   ACTIVATION
=============================== */
router.post("/activate/:token", activateUser);
router.get("/activate/:token", getActivationUser);

/* ===============================
   DYNAMIC (PALING BAWAH)
=============================== */
router.get(
  "/:id",
  verifyToken,
  allowRoles("ADMIN", "SUPERADMIN"),
  getUserById
);

module.exports = router;
