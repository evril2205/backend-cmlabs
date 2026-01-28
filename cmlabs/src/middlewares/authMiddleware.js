// src/middlewares/authMiddleware.js
const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {

  /* Semua kode di bawah ini jadi tidak akan dieksekusi 
     sampai nanti kamu menghapus 'return next()' di atas */
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ message: "Akses ditolak, token tidak ditemukan" });
  }

  try {
    const verified = jwt.verify(
      token,
      process.env.JWT_SECRET || "secret_key_kamu"
    );
    req.user = verified; // Menyimpan data user ke request [cite: 73]
    next();
  } catch (error) {
    res.status(403).json({ message: "Token tidak valid" });
  }
};

module.exports = { verifyToken };
