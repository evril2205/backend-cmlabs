const prisma = require("../utils/prisma");

exports.getDepartments = async (req, res) => {
  const data = await prisma.department.findMany({
    select: { id: true, name: true }
  });
  res.json(data);
};

exports.getStatuses = async (req, res) => {
  const data = await prisma.status.findMany({
    select: { id: true, name: true }
  });
  res.json(data);
};

exports.getStatuse = async (req, res) => {
  try {
    const userId = req.user?.id;
    const role = req.user?.role?.toLowerCase();

    let userWhere = {};

    if (role === "project_manager") {
      // ✅ PROJECT MANAGER: lihat semua user kecuali dirinya
      userWhere = {
        NOT: { id: userId },
      };
    } 
    else {
      // ✅ ADMIN & ROLE LAIN:
      // hanya user yang report ke dirinya
      userWhere = {
        reportsToId: userId,
      };
    }

    const data = await prisma.status.findMany({
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            users: {
              where: userWhere,
            },
          },
        },
      },
    });

    res.json({
      statusCount: data.map((s) => ({
        name: s.name,
        count: s._count.users,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch statuses" });
  }
};






exports.getSkills = async (req, res) => {
  const data = await prisma.skill.findMany({
    select: { id: true, name: true }
  });
  res.json(data);
};
exports.getRoles = async (req, res) => {
  const roles = [
    "ADMIN",
    "SALES",
    "PROJECT_MANAGER",
  ];

  res.json(roles);
};


