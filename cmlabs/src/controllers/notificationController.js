const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

/* GET notification setting */
const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        notifDealUpdate: true,
        notifReminder: true,
        notifMarketing: true,
      },
    });

    res.json(user);
  } catch (error) {
    console.error("GET NOTIFICATION ERROR:", error);
    res.status(500).json({ message: "Gagal mengambil pengaturan notifikasi" });
  }
};


/* UPDATE notification setting */
const updateNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { notifDealUpdate, notifReminder, notifMarketing } = req.body;

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        notifDealUpdate:
          typeof notifDealUpdate === "boolean"
            ? notifDealUpdate
            : undefined,

        notifReminder:
          typeof notifReminder === "boolean"
            ? notifReminder
            : undefined,

        notifMarketing:
          typeof notifMarketing === "boolean"
            ? notifMarketing
            : undefined,
      },
      select: {
        notifDealUpdate: true,
        notifReminder: true,
        notifMarketing: true,
      },
    });

    res.json({
      message: "Notifikasi berhasil diperbarui",
      data: updated,
    });
  } catch (error) {
    console.error("UPDATE NOTIFICATION ERROR:", error);
    res.status(500).json({ message: "Gagal memperbarui notifikasi" });
  }
};


module.exports = {
  getNotifications,
  updateNotifications,
};
