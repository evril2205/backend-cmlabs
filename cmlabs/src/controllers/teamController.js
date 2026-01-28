const prisma = require("../utils/prisma");
const bcrypt = require("bcryptjs");

// 1. Ambil Semua Anggota Tim (Untuk tampilan kartu di Page 38)
const getAllTeamMembers = async (req, res) => {
  try {
    const team = await prisma.user.findMany({
      select: {
        id: true,
        fullname: true,
        email: true,
        role: true,
        departement: true,
        isActive: true,
        joinedDate: true,
        location: true,
        skills: true,
      },
      orderBy: { joinedDate: "desc" },
    });
    res.status(200).json(team);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data tim" });
  }
};

// 2. Tambah Anggota Tim Baru (Modal Add Team Page 38)
const addTeamMember = async (req, res) => {
  try {
    const {
      fullname,
      email,
      password,
      role,
      departement,
      joinedDate,
      location,
      skills,
    } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser)
      return res.status(400).json({ message: "Email sudah digunakan" });

    const hashedPassword = await bcrypt.hash(password || "cmlabs123", 10); // Default password jika tidak diisi

    const newMember = await prisma.user.create({
      data: {
        fullname,
        email,
        password: hashedPassword,
        role: role || "SALES",
        departement,
        location,
        skills,
        joinedDate: joinedDate ? new Date(joinedDate) : new Date(),
      },
    });

    res
      .status(201)
      .json({ message: "Anggota tim berhasil ditambahkan", data: newMember });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menambahkan anggota tim" });
  }
};

// 3. Toggle Status Aktif/Nonaktif (Requirement Hal 13)
const toggleMemberStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({ where: { id: parseInt(id) } });

    const updatedUser = await prisma.user.update({
      where: { id: parseInt(id) },
      data: { isActive: !user.isActive },
    });

    res.status(200).json({
      message: `User sekarang ${updatedUser.isActive ? "Aktif" : "Non-aktif"}`,
      data: updatedUser,
    });
  } catch (error) {
    res.status(500).json({ message: "Gagal mengubah status user" });
  }
};

module.exports = { getAllTeamMembers, addTeamMember, toggleMemberStatus };
