const prisma = require("../utils/prisma");

const addNote = async (req, res) => {
  try {
    const { leadId } = req.params;
    const { content } = req.body;

    const note = await prisma.note.create({
      data: {
        content,
        leadId: parseInt(leadId)
      }
    });

    res.status(201).json({ message: "Catatan berhasil ditambahkan", data: note });
  } catch (error) {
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