const express = require("express");
const router = express.Router();
const optionsController = require("../controllers/optionsController");
const { verifyToken } = require("../middlewares/authMiddleware");
 

router.get("/departments", optionsController.getDepartments);
router.get("/statuses", optionsController.getStatuses);
router.get("/statuse", verifyToken ,optionsController.getStatuse);
router.get("/skills", optionsController.getSkills);
router.get("/roles", optionsController.getRoles);

module.exports = router;
