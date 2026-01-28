const prisma = require("../utils/prisma");

const addMeeting = async (req, res) => {
  try {
    const { leadId } = req.params;
    const { title, description, date, startTime, endTime, location, linkMeeting, outcome } = req.body;

    const meeting = await prisma.meeting.create({
      data: {
        title,
        description,
        date: new Date(date),
        startTime,
        endTime,
        location,
        linkMeeting,
        outcome,
        leadId: parseInt(leadId)
      }
    });

    res.status(201).json({ message: "Rapat berhasil dijadwalkan", data: meeting });
  } catch (error) {
    res.status(500).json({ message: "Gagal menjadwalkan rapat" });
  }
};

const getMeetingsByLead = async (req, res) => {
  try {
    const { leadId } = req.params;
    const meetings = await prisma.meeting.findMany({
      where: { leadId: parseInt(leadId) },
      orderBy: { date: 'desc' }
    });
    res.json(meetings);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data rapat" });
  }
};

module.exports = { addMeeting, getMeetingsByLead };