const prisma = require("../utils/prisma");

// ==========================================
// 1. CREATE LEAD
// ==========================================
const createLead = async (req, res) => {
  try {
    const { sourceOrigin, sourceChannel, ...otherData } = req.body;

    const originPart = (sourceOrigin || "XX").substring(0, 2).toUpperCase();
    const channelPart = (sourceChannel || "XX").substring(0, 2).toUpperCase();
    const uniqueNum = Math.floor(1000 + Math.random() * 9000);
    const autoChannelId = `${originPart}-${channelPart}-${uniqueNum}`;

    const newLead = await prisma.lead.create({
      data: {
        ...otherData,
        sourceOrigin,
        sourceChannel,
        sourceChannelId: autoChannelId,
        pipelineStatus: "NEW" // default untuk Kanban
      }
    });

    return res.status(201).json({ success: true, data: newLead });
  } catch (error) {
    console.error("❌ Create Lead Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 2. GET ALL LEADS
// ==========================================
const getAllLeads = async (req, res) => {
  try {
    const leads = await prisma.lead.findMany({
      include: {
        pic: {
          select: {
            id: true,
            fullname: true,
            role: true,
            profilePicture: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({ success: true, data: leads });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// ==========================================
// 3. GET LEAD BY ID
// ==========================================
const getLeadById = async (req, res) => {
  try {
    const lead = await prisma.lead.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        pic: {
          select: {
            id: true,
            fullname: true,
            profilePicture: true,
            email: true,
          },
        },
        notes: true,
        histories: true,
      },
    });

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: lead,
    });
  } catch (error) {
    console.error("❌ Get Lead By ID Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ==========================================
// 4. UPDATE LEAD (general update)
// ==========================================
const updateLead = async (req, res) => {
  try {
    const updated = await prisma.lead.update({
      where: { id: parseInt(req.params.id) },
      data: req.body
    });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateLeadPipeline = async (req, res) => {
  try {
    const { status } = req.body; // Frontend kirim { status: "WON" }
    const id = parseInt(req.params.id);

    // Update field pipelineStatus di database
    const updated = await prisma.lead.update({
      where: { id },
      data: { pipelineStatus: status } 
    });

    return res.json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// controllers/leadController.js

const updateLeadStatusSequential = async (req, res) => {
  try {
    const { status } = req.body; // Contoh: "DEMO_SCHEDULED"
    const id = parseInt(req.params.id);

    const lead = await prisma.lead.findUnique({ where: { id } });
    if (!lead) return res.status(404).json({ success: false, message: "Lead not found" });

    // ✅ URUTAN RESMI (Harus sama persis dengan Enum di Prisma)
    const flow = [
      "QUALIFIED", 
      "DEMO_SCHEDULED", 
      "NEGOTIATION", 
      "CONTRACT_SENT", 
      "WON"
    ];

    const currentStatus = lead.pipelineStatus;
    const currentIndex = flow.indexOf(currentStatus);
    const nextIndex = flow.indexOf(status);

    // 1. Jika status yang diklik tidak ada dalam flow sequential (misal "NEW")
    if (nextIndex === -1) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid status for sequential update." 
      });
    }

    // 2. Jika status yang diklik sudah lewat atau sama, biarkan saja (idempotent)
    if (nextIndex <= currentIndex) {
      return res.json({ success: true, message: "Already at or past this stage", data: lead });
    }

    // 3. VALIDASI: Harus urut (tidak boleh lompat > 1 step)
    // Contoh: Dari QUALIFIED (index 0) mau ke NEGOTIATION (index 2) -> ERROR
    if (nextIndex > currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Maaf, Anda harus melewati tahap ${flow[currentIndex + 1]} terlebih dahulu.`
      });
    }

    // 4. Update Database
    const updated = await prisma.lead.update({
      where: { id },
      data: { pipelineStatus: status }
    });

    return res.json({ success: true, data: updated });
  } catch (error) {
    console.error("❌ Sequential Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
// ==========================================
// 7. DELETE
// ==========================================
// controllers/leadController.js

const deleteLead = async (req, res) => {
  try {
    const { id } = req.params;
    const leadId = parseInt(id);

    if (isNaN(leadId)) {
      return res.status(400).json({ success: false, message: "ID tidak valid" });
    }

    // 1. Hapus SEMUA relasi terlebih dahulu
    // Pastikan nama tabel (note, leadHistory) sesuai dengan schema.prisma kamu
    await prisma.note.deleteMany({ where: { leadId } });
    await prisma.leadHistory.deleteMany({ where: { leadId } });
    
    // 2. Hapus Lead utamanya
    await prisma.lead.delete({
      where: { id: leadId },
    });

    return res.status(200).json({ success: true, message: "Lead berhasil dihapus" });
  } catch (error) {
    console.error("❌ Backend Delete Error:", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createLead,
  getAllLeads,
  getLeadById,
  updateLead,
  updateLeadPipeline,
  updateLeadStatusSequential,
  deleteLead
};
