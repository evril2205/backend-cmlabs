const prisma = require("../utils/prisma");

// backend/controllers/noteController.js
const addNote = async (req, res) => {
  try {
    const { leadId } = req.params;
    const { content, title } = req.body; // Ambil title juga

    const note = await prisma.note.create({
      data: {
        title: title || "Untitled Note",
        content,
        leadId: parseInt(leadId),
        // Jika ada user login, tambahkan authorId: req.user.id
      }
    });

    res.status(201).json(note);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal menambahkan catatan" });
  }
};

const getNotesByLead = async (req, res) => {
  try {
    const { leadId } = req.params;
    const notes = await prisma.note.findMany({
      where: { leadId: parseInt(leadId) },
      orderBy: { createdAt: 'desc' }
    });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil catatan" });
  }
};

module.exports = { addNote, getNotesByLead };