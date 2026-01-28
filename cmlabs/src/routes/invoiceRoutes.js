const express = require("express");
const router = express.Router();
const {
  createInvoice,
  getInvoiceById,
} = require("../controllers/invoiceController");
const { verifyToken } = require("../middlewares/authMiddleware");

router.post("/", verifyToken, createInvoice);
router.get("/:id", verifyToken, getInvoiceById);

module.exports = router;
