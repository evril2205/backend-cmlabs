const prisma = require("../utils/prisma");

const createInvoice = async (req, res) => {
  try {
    const { leadId, dueDate, items, notes } = req.body;

    // 1. Hitung Subtotal dari semua item
    // Sesuai UI Page 36: Total per item adalah Qty * Unit Price
    const subtotal = items.reduce((acc, item) => {
      return acc + item.qty * item.price;
    }, 0);

    // 2. Kalkulasi Pajak 10% dan Total Amount
    const taxRate = 10; // Default 10%
    const taxAmount = (subtotal * taxRate) / 100;
    const totalAmount = subtotal + taxAmount;

    // 3. Generate Nomor Invoice Sederhana (Contoh: INV-20251220-XXXX)
    const invoiceNumber = `INV-${new Date()
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;

    // 4. Simpan ke Database menggunakan Transaction
    const result = await prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber,
          leadId: parseInt(leadId),
          dueDate: new Date(dueDate),
          subtotal,
          taxAmount,
          totalAmount,
          notes,
          status: "DRAFT", // Default status saat pembuatan
          items: {
            create: items.map((item) => ({
              name: item.name,
              qty: parseInt(item.qty),
              price: parseFloat(item.price),
              total: item.qty * item.price,
            })),
          },
        },
        include: { items: true },
      });
      return invoice;
    });

    res.status(201).json({ message: "Invoice berhasil dibuat", data: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal membuat invoice" });
  }
};

const getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await prisma.invoice.findUnique({
      where: { id: parseInt(id) },
      include: {
        items: true,
        lead: {
          select: { title: true, companyName: true, contactPerson: true },
        },
      },
    });

    if (!invoice)
      return res.status(404).json({ message: "Invoice tidak ditemukan" });
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data invoice" });
  }
};

module.exports = { createInvoice, getInvoiceById };
