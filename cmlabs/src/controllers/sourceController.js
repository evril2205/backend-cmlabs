const prisma = require("../utils/prisma");

// ==========================================
// GET ALL SOURCE ORIGINS (Unique values dari database)
// ==========================================
const getSourceOrigins = async (req, res) => {
  try {
    const origins = await prisma.lead.findMany({
      where: {
        sourceOrigin: { not: null }
      },
      distinct: ['sourceOrigin'],
      select: {
        sourceOrigin: true
      }
    });

    const uniqueOrigins = origins
      .map(o => o.sourceOrigin)
      .filter(Boolean);

    return res.status(200).json({
      success: true,
      data: uniqueOrigins
    });
  } catch (error) {
    console.error("❌ Error fetching origins:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch source origins"
    });
  }
};

// ==========================================
// GET CHANNELS BY ORIGIN
// ==========================================
const getChannelsByOrigin = async (req, res) => {
  try {
    const { origin } = req.params;

    const channels = await prisma.lead.findMany({
      where: {
        sourceOrigin: origin,
        sourceChannel: { not: null }
      },
      distinct: ['sourceChannel'],
      select: {
        sourceChannel: true
      }
    });

    const uniqueChannels = channels
      .map(c => c.sourceChannel)
      .filter(Boolean);

    return res.status(200).json({
      success: true,
      data: uniqueChannels
    });
  } catch (error) {
    console.error("❌ Error fetching channels:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch channels"
    });
  }
};

// ==========================================
// GENERATE UNIQUE CHANNEL ID
// ==========================================
const generateChannelId = async (req, res) => {
  try {
    const { origin, channel } = req.body;

    // Format: ORIGIN-CHANNEL-XXXX
    // Contoh: WEBSITE-ORGANIC-0001
    const prefix = `${origin.toUpperCase().replace(/\s+/g, '_')}-${channel.toUpperCase().replace(/\s+/g, '_')}`;

    // Cari ID terakhir dengan prefix yang sama
    const lastLead = await prisma.lead.findFirst({
      where: {
        sourceChannelId: {
          startsWith: prefix
        }
      },
      orderBy: {
        sourceChannelId: 'desc'
      },
      select: {
        sourceChannelId: true
      }
    });

    let newNumber = 1;
    if (lastLead && lastLead.sourceChannelId) {
      // Extract number dari format: PREFIX-0001
      const lastNumber = parseInt(lastLead.sourceChannelId.split('-').pop());
      newNumber = lastNumber + 1;
    }

    // Format dengan leading zeros
    const channelId = `${prefix}-${String(newNumber).padStart(4, '0')}`;

    return res.status(200).json({
      success: true,
      data: channelId
    });
  } catch (error) {
    console.error("❌ Error generating channel ID:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate channel ID"
    });
  }
};

module.exports = {
  getSourceOrigins,
  getChannelsByOrigin,
  generateChannelId
};