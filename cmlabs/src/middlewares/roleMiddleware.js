const ROLE_HIERARCHY = {
  SALES: 1,
  ADMIN: 2,
  SUPERADMIN: 3,
};

const allowRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userRoleLevel = ROLE_HIERARCHY[req.user.role];
    const allowedLevels = allowedRoles.map(r => ROLE_HIERARCHY[r]);

    if (!allowedLevels.some(level => userRoleLevel >= level)) {
      return res.status(403).json({
        message: "Akses ditolak (role tidak diizinkan)",
      });
    }

    next();
  };
};

module.exports = { allowRoles };
