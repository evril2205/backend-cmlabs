const prisma = require("../utils/prisma");

const addCallLog = async (req, res) => {
  try {
    const { leadId } = req.params;
    const {
      title,
      date,
      time, // Wajib ada (Required di Schema)
      direction, // Incoming / Outgoing [cite: 1006]
      duration,
      status, // e.g., Connected, Busy [cite: 1007]
      result, // e.g., Success, No Answer [cite: 1008]
      notes,
    } = req.body;

    const call = await prisma.call.create({
      data: {
        title,
        date: new Date(date),
        time, // Pastikan data ini dikirim dari Postman/Frontend
        direction: direction || "OUTGOING",
        duration: duration ? parseInt(duration) : null,
        status,
        result,
        notes,
        leadId: parseInt(leadId),
      },
    });

    res
      .status(201)
      .json({ message: "Log telepon berhasil disimpan", data: call });
  } catch (error) {
    // Membantu proses debug di terminal VS Code
    console.error("DEBUG CALL ERROR:", error);
    res.status(500).json({ message: "Gagal menyimpan log telepon" });
  }
};

const getCallsByLead = async (req, res) => {
  try {
    const { leadId } = req.params;
    const calls = await prisma.call.findMany({
      where: { leadId: parseInt(leadId) },
      orderBy: { date: "desc" },
    });
    res.json(calls);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil log telepon" });
  }
};

module.exports = { addCallLog, getCallsByLead };
