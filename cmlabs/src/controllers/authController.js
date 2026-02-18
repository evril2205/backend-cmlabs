const prisma = require("../utils/prisma");
const nodemailer = require("nodemailer");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto"); // PERBAIKAN: Wajib diimpor untuk token random
const { passwordResetTemplate } = require("../utils/emailTemplate"); // Hubungkan ke template HTML

// 1. Konfigurasi Transporter Email
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const register = async (req, res) => {
  try {
    const { fullname, email, password, role } = req.body;
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser)
      return res.status(400).json({ message: "Email sudah terdaftar" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        fullname,
        email,
        password: hashedPassword,
        role: role || "SALES",
        isActive: true,
      },
    });

    res.status(201).json({
      message: "Registrasi berhasil",
      data: { id: user.id, fullname: user.fullname },
    });
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.isActive)
      return res.status(401).json({ message: "Akun tidak aktif atau salah" });

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return res.status(401).json({ message: "Password salah" });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: { id: user.id, fullname: user.fullname, role: user.role },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(404).json({ message: "Email tidak terdaftar" });
    }

    // 1. Buat Token Random untuk URL dan Hash untuk Database
    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // 2. Simpan Hash Token ke DB (berlaku 1 jam)
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: hashToken,
        resetPasswordExpires: new Date(Date.now() + 3600000),
      },
    });

    // 3. Gunakan Template HTML yang sudah dibuat
    const resetUrl = `http://localhost:3000/reset-password/${resetToken}`; // URL Frontend (Vite/React)
    const emailHtml = passwordResetTemplate(resetUrl, user.fullname);

    await transporter.sendMail({
      to: user.email,
      subject: "Password Reset Request - CRM cmlabs",
      html: emailHtml, // Mengirim versi HTML yang rapi
    });

    res
      .status(200)
      .json({ message: "Link reset password telah dikirim ke email" });
  } catch (error) {
    console.error("FORGOT PASSWORD ERROR:", error);
    res.status(500).json({ message: "Gagal memproses lupa password" });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    // 1. Hash token dari URL untuk dicocokkan dengan yang ada di DB
    const hashToken = crypto.createHash("sha256").update(token).digest("hex");

    // 2. Cari user dengan token yang valid dan belum expired
    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: hashToken,
        resetPasswordExpires: { gte: new Date() },
      },
    });

    if (!user) {
      return res
        .status(400)
        .json({ message: "Token tidak valid atau telah kedaluwarsa" });
    }

    // 3. Update password baru (hashed) dan bersihkan token di DB
    const hashedPassword = await bcrypt.hash(password, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
    });

    res
      .status(200)
      .json({ message: "Password berhasil diperbarui, silakan login kembali" });
  } catch (error) {
    console.error("RESET PASSWORD ERROR:", error);
    res.status(500).json({ message: "Gagal mereset password" });
  }
};

module.exports = { register, login, forgotPassword, resetPassword };
