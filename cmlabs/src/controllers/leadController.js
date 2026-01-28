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
      include: { pic: true },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json({ success: true, data: leads });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 3. GET LEAD BY ID
// ==========================================
const getLeadById = async (req, res) => {
  try {
    const lead = await prisma.lead.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { pic: true, notes: true, histories: true }
    });

    if (!lead) return res.status(404).json({ success: false, message: "Lead not found" });
    return res.status(200).json({ success: true, data: lead });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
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

// ==========================================
// 5. PIPELINE KANBAN (bebas drag & drop)
// PATCH /leads/:id/status
// ==========================================
const updateLeadPipeline = async (req, res) => {
  try {
    const { status } = req.body;
    const id = parseInt(req.params.id);

    const allowed = [
      "NEW",
      "CONTACTED",
      "QUALIFIED",
      "PROPOSAL",
      "NEGOTIATION",
      "CONTRACT_SENT",
      "WON",
      "LOST"
    ];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid pipeline. Allowed: ${allowed.join(", ")}`
      });
    }

    const updated = await prisma.lead.update({
      where: { id },
      data: { pipelineStatus: status }
    });

    return res.json({
      success: true,
      message: "Pipeline updated",
      data: updated
    });

  } catch (error) {
    console.error("❌ Pipeline error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 6. SEQUENTIAL STATUS (Lead Management)
// PATCH /leads/:id/status-sequential
// ==========================================
const updateLeadStatusSequential = async (req, res) => {
  try {
    const { status } = req.body;
    const id = parseInt(req.params.id);

    const lead = await prisma.lead.findUnique({ where: { id } });
    if (!lead) return res.status(404).json({ success: false, message: "Lead not found" });

    const flow = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "NEGOTIATION", "CONTRACT_SENT", "WON", "LOST"];

    const current = flow.indexOf(lead.status);
    const next = flow.indexOf(status);

    if (next > current + 1) {
      return res.status(400).json({
        success: false,
        message: "Stage must be sequential"
      });
    }

    const updated = await prisma.lead.update({
      where: { id },
      data: { status }
    });

    return res.json({ success: true, data: updated });

  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// 7. DELETE
// ==========================================
const deleteLead = async (req, res) => {
  try {
    await prisma.lead.delete({ where: { id: parseInt(req.params.id) } });
    return res.json({ success: true });
  } catch (error) {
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
