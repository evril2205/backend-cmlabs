// eslint-disable-next-line no-undef
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
// eslint-disable-next-line no-undef
const nodemailer = require("nodemailer");
// eslint-disable-next-line no-undef, no-unused-vars
const { v4: uuidv4 } = require("uuid");
// eslint-disable-next-line no-undef
const bcrypt = require("bcrypt");
// eslint-disable-next-line no-undef
const crypto = require("crypto");
// eslint-disable-next-line no-undef
const { accountActivationTemplate } = require("../utils/accountActivationTemplate");

// =====================
// ADMIN CREATE USER
// =====================
 const createUser = async (req, res) => {
  try {

    const creatorId = req.user.id; // 🔑 yang create

    const {
      fullname,
      email,
     role,
      location,
      phone,
      bio,
      departmentId,
      skillsIds,
    } = req.body;

    // 🔐 ROLE CONTROL
let finalRole = "SALES";

if (req.user.role === "SUPERADMIN") {
  finalRole = role || "ADMIN";
}


    /* ================= EMAIL DUPLICATE ================= */
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "Email sudah terdaftar" });
    }

    /* ================= STATUS ONBOARDING ================= */
    const onboardingStatus = await prisma.status.findFirst({
  where: {
    name: {
      equals: "On Boarding",
      mode: "insensitive",
    },
  },
});

if (!onboardingStatus) {
  return res.status(500).json({
    message: "Status On Boarding tidak ditemukan",
  });
}


    /* ================= TOKEN ================= */
    const activationToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(activationToken)
      .digest("hex");

    const expiredAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    /* ================= CREATE USER ================= */
   const user = await prisma.user.create({
  data: {
    fullname,
    email,
    role: finalRole, // ✅ PAKAI INI
    location,
    phone,
    bio,

    departmentId: departmentId ?? null,

    statusId: onboardingStatus.id,
    reportsToId: creatorId,

    skills: skillsIds?.length
      ? { connect: skillsIds.map((id) => ({ id })) }
      : undefined,

    activationToken: hashedToken,
    activationTokenExpires: expiredAt,
    isActive: false,
  },
});


    /* ================= SMTP ================= */
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.verify();

    /* ================= SEND EMAIL ================= */
    const activationLink = `http://localhost:3000/activate/${activationToken}`;

    await transporter.sendMail({
      from: `"CRM cmlabs" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Aktivasi Akun CRM",
      html: accountActivationTemplate(activationLink, fullname),
    });

    res.status(201).json({
      message: "User berhasil dibuat & email dikirim",
      userId: user.id,
    });
  } catch (error) {
    console.error("CREATE USER ERROR:", error);
    res.status(500).json({ message: "Failed to create user" });
  }
};


const activateUser = async (req, res) => {
  try {
    const { token } = req.params;
    const { password, fullname, email, phone, location } = req.body || {};

    if (!token) {
      return res.status(400).json({ message: "Token wajib diisi" });
    }

    if (!password) {
      return res.status(400).json({ message: "Password wajib diisi" });
    }

    /* ================= HASH TOKEN ================= */
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    /* ================= FIND USER ================= */
    const user = await prisma.user.findFirst({
      where: {
        activationToken: hashedToken,
        activationTokenExpires: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      return res.status(400).json({
        message: "Token tidak valid atau sudah expired",
      });
    }

    /* ================= HASH PASSWORD ================= */
    const hashedPassword = await bcrypt.hash(password, 10);

    /* ================= FIND ACTIVE STATUS ================= */
    const activeStatus = await prisma.status.findFirst({
      where: { name: "Active" },
    });

    if (!activeStatus) {
      return res.status(500).json({
        message: "Status Active tidak ditemukan",
      });
    }

    /* ================= UPDATE USER ================= */
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,

        // 🔥 FIELD DARI FORM ACTIVATE
        fullname,
        email,
        phone,
        location,

        isActive: true,
        statusId: activeStatus.id,
        activationToken: null,
        activationTokenExpires: null,
      },
    });

    res.json({
      message: "Akun berhasil diaktifkan",
      email,
    });
  } catch (error) {
    console.error("ACTIVATE USER ERROR:", error);
    res.status(500).json({
      message: "Gagal mengaktifkan akun",
    });
  }
};


// =====================
// Activatioon account
// =====================

const getActivationUser = async (req, res) => {
  try {
    const { token } = req.params;

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await prisma.user.findFirst({
      where: {
        activationToken: hashedToken,
        activationTokenExpires: { gt: new Date() },
      },
      select: {
        fullname: true,
        email: true,
        phone: true,
        location: true,
        role: true,
        department: { select: { name: true } },
      },
    });

    if (!user) {
      return res.status(400).json({ message: "Token invalid or expired" });
    }

    res.json({
      fullname: user.fullname,
      email: user.email,
      phone: user.phone,
      location: user.location,
      role: user.role,
      department: user.department?.name || "",
    });
  // eslint-disable-next-line no-unused-vars
  } catch (err) {
    res.status(500).json({ message: "Failed to load activation data" });
  }
};


// =====================
// Update Users
// =====================

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      fullname,
      email,
      phone,
      location,
      bio,
      role,
      departmentId,
      statusId,
      skillsIds,
      reportsTo,
      isActive,
    } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: Number(id) },
      data: {
        fullname: fullname ?? undefined,
        email: email ?? undefined,
        phone: phone ?? undefined,
        location: location ?? undefined,
        bio: bio ?? undefined,
        role: role ?? undefined,
        isActive: isActive ?? undefined,
        reportsToId: reportsTo ?? undefined,
        department: departmentId ? { connect: { id: departmentId } } : undefined,
        status: statusId ? { connect: { id: statusId } } : undefined,
        skills: skillsIds ? { set: skillsIds.map((id) => ({ id })) } : undefined,
      },
      include: {
        skills: true,
        department: true,
        status: true,
        reportsTo: true,
        subordinates: true,
        picLeads: true,
        organizedMeetings: true,
        activityLogs: true,
      },
    });

    res.json(updatedUser);
  } catch (error) {
    console.error("UPDATE USER ERROR:", error);
    res.status(500).json({ message: "Failed to update user" });
  }
};

// =====================
// Get Users beradasarkan id
// =====================
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
      include: {
        department: true,
        status: true,
        skills: true,
        reportsTo: true,
        subordinates: true,
        
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    console.error("GET USER BY ID ERROR:", error);
    res.status(500).json({ message: "Failed to get user" });
  }
};

// =====================
// ADELETE USER
// =====================
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.user.delete({ where: { id: Number(id) } });
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("DELETE USER ERROR:", error);
    res.status(500).json({ message: "Failed to delete user" });
  }
};

// =====================
// PROFILE (User Self-Service)
// =====================

// Update My Profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { fullname, phone, location, bio, skillsIds, departmentId, statusId } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        fullname,
        phone,
        location,
        bio,
        department: departmentId ? { connect: { id: departmentId } } : undefined,
        status: statusId ? { connect: { id: statusId } } : undefined,
        skills: skillsIds ? { set: skillsIds.map((id) => ({ id })) } : undefined,
      },
      include: { skills: true, department: true, status: true, reportsTo: true, subordinates: true },
    });

    const { password: _, ...userWithoutPassword } = updatedUser;
    res.status(200).json({ message: "Profil berhasil diperbarui", data: userWithoutPassword });
  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error);
    res.status(500).json({ message: "Gagal memperbarui profil" });
  }
};

// Get My Profile
const getMyProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { skills: true, department: true, status: true, reportsTo: true, subordinates: true,},
    });
    
    res.json(user);
  // eslint-disable-next-line no-unused-vars
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data profil" });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const currentUser = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!currentUser) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    let whereCondition = {};

    if (currentUser.role === "ADMIN") {
      // ✅ ADMIN: hanya user yang report ke dia & exclude dirinya
      whereCondition = {
        reportsToId: currentUser.id,
        NOT: { id: currentUser.id },
      };
    } 
    else if (currentUser.role === "SUPERADMIN") {
      // ✅ SUPERADMIN: semua user kecuali dirinya
      whereCondition = {
        NOT: { id: currentUser.id },
      };
    } 
    else {
      // ❌ Role lain tidak boleh akses team
      return res.status(403).json({
        message: "Anda tidak memiliki akses ke halaman team",
      });
    }

    const users = await prisma.user.findMany({
      where: whereCondition,
      include: {
  skills: true,
  department: true,
  status: true,
  reportsTo: true,
},

    });

    res.status(200).json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal mengambil data user" });
  }
};


const updatePassword = async (req, res) => {
  try {
    const userId = req.user.id; // dapat dari middleware token
    const { current, newPass } = req.body;

    if (!current || !newPass) {
      return res.status(400).json({ error: "Current password dan new password wajib diisi" });
    }

    // Ambil user dari DB
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: "User tidak ditemukan" });

    // Cek password lama
    const isMatch = await bcrypt.compare(current, user.password);
    if (!isMatch) return res.status(400).json({ error: "Password lama salah" });

    // Hash password baru
    const hashedPassword = await bcrypt.hash(newPass, 10);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return res.status(200).json({ message: "Password berhasil diperbarui" });
  } catch (err) {
    console.error("UPDATE PASSWORD ERROR:", err);
    return res.status(500).json({ error: "Gagal memperbarui password" });
  }
};

// Update Profile Picture
const updateProfilePicture = async (req, res) => {
  try {
    const userId = req.user.id;

    const data = {};

    if (req.files?.profilePicture) {
      data.profilePicture = `/uploads/profile/${req.files.profilePicture[0].filename}`;
    }

    if (req.files?.coverPicture) {
      data.coverPicture = `/uploads/cover/${req.files.coverPicture[0].filename}`;
    }

    if (!Object.keys(data).length) {
      return res.status(400).json({ message: "File tidak ditemukan" });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data,
    });

    res.json({
      message: "Upload berhasil",
      profilePicture: user.profilePicture,
      coverPicture: user.coverPicture,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Upload gagal" });
  }
};



// userController.js
const getAdmins = async (req, res) => {
  try {
    const admins = await prisma.user.findMany({
      where: { role: "ADMIN" },
      select: { id: true, fullname: true, email: true },
    });
    res.json(admins);
  } catch (error) {
    console.error("GET ADMINS ERROR:", error);
    res.status(500).json({ message: "Failed to get admins" });
  }
};
// =====================
// Get Assignable Users (For Create Lead)
// =====================
const getAssignableUsers = async (req, res) => {
  try {
    const currentUser = req.user;

    let users = [];

    if (currentUser.role === "SUPERADMIN") {
      users = await prisma.user.findMany({
        where: { isActive: true },
        select: {
          id: true,
          fullname: true,
          role: true,
          profilePicture: true,
        },
      });
    }

    else if (currentUser.role === "ADMIN") {
      users = await prisma.user.findMany({
        where: {
          reportsToId: currentUser.id,
          isActive: true,
        },
        select: {
          id: true,
          fullname: true,
          role: true,
          profilePicture: true,
        },
      });
    }

    else if (currentUser.role === "SALES") {
      users = [{
        id: currentUser.id,
        fullname: currentUser.fullname,
        role: currentUser.role,
        profilePicture: currentUser.profilePicture,
      }];
    }

    res.json({ success: true, data: users });
  } catch (error) {
    console.error("GET ASSIGNABLE USERS ERROR:", error);
    res.status(500).json({ message: "Failed to load assignable users" });
  }
};


// eslint-disable-next-line no-undef
module.exports = {
  createUser,
  updateUser,
  getUserById,
  getAllUsers,
  deleteUser,
  updateProfile,
  getMyProfile,
  updateProfilePicture,
  getAdmins,
  activateUser,
  updatePassword,
  getActivationUser,
  getAssignableUsers,
};
