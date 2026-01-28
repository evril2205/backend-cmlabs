const prisma = require("../utils/prisma");

const getLeadTimeline = async (req, res) => {
  try {
    const { leadId } = req.params;
    const id = parseInt(leadId);

    // ✅ Ambil Notes
    const notes = await prisma.note.findMany({
      where: { leadId: id },
      orderBy: { createdAt: 'desc' }
    });

    // ✅ Ambil Meetings
    const meetings = await prisma.meeting.findMany({
      where: { leadId: id },
      orderBy: { createdAt: 'desc' },
      include: {
        attendees: {
          select: {
            id: true,
            fullname: true,
            email: true
          }
        }
      }
    });

    // ✅ Ambil Calls
    const calls = await prisma.call.findMany({
      where: { leadId: id },
      orderBy: { date: 'desc' }
    });

    // ✅ Format sesuai frontend (EXACT MATCH)
    const timeline = [
      ...notes.map(n => ({
        id: n.id,
        type: "note",
        author: "By System User", // Bisa disesuaikan dengan user
        date: new Date(n.createdAt).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        }),
        time: new Date(n.createdAt).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        title: n.title || "",
        content: n.content || "",
        thumbnails: [], // Bisa ditambahkan kalau ada field attachments
        createdAt: n.createdAt, // Untuk sorting
      })),
      ...meetings.map(m => ({
        id: m.id,
        type: "meeting",
        author: "By System User",
        date: new Date(m.createdAt).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        }),
        time: new Date(m.createdAt).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        title: m.title || "",
        content: m.description || "",
        thumbnails: [],
        createdAt: m.createdAt,
      })),
      ...calls.map(c => ({
        id: c.id,
        type: "call",
        author: "By System User",
        date: new Date(c.date).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        }),
        time: c.time || "",
        title: c.title || "",
        content: c.notes || "",
        thumbnails: [],
        createdAt: c.date,
      })),
    ];

    // ✅ Sort by createdAt (newest first)
    timeline.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // ✅ Hapus createdAt dari response (ga perlu di frontend)
    const cleanTimeline = timeline.map(({ createdAt, ...rest }) => rest);

    return res.status(200).json({
      success: true,
      data: cleanTimeline
    });

  } catch (error) {
    console.error("❌ Timeline Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch timeline: " + error.message
    });
  }
};

module.exports = { getLeadTimeline };