const prisma = require("../utils/prisma");
const { Parser } = require("json2csv");

const exportLeadsReport = async (req, res) => {
  try {
    const { month, year } = req.query;
    let dateFilter = {};

    // 1. Logika filter periode sesuai Dashboard (Guidelines Halaman 22)
    if (month && year) {
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
      dateFilter = {
        createdAt: { gte: startDate, lte: endDate },
      };
    }

    // 2. Ambil data leads lengkap dengan nama PIC-nya sesuai skema terbaru
    const leads = await prisma.lead.findMany({
      where: dateFilter,
      include: { pic: { select: { fullname: true } } },
      orderBy: { createdAt: "desc" },
    });

    if (leads.length === 0) {
      return res
        .status(404)
        .json({ message: "Tidak ada data untuk diekspor pada periode ini" });
    }

    // 3. Format kolom CSV sesuai dengan tampilan tabel di Guidelines
    const fields = [
      { label: "Lead Title", value: "title" },
      { label: "Company Name", value: "companyName" },
      { label: "Contact Person", value: "contactPerson" },
      { label: "Deal Value", value: "dealValue" },
      { label: "Status", value: "status" },
      { label: "Source", value: "sourceOrigin" },
      { label: "PIC Name", value: "pic.fullname" },
      { label: "Created At", value: "createdAt" },
    ];

    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(leads);

    // 4. Perbaikan Utama: Tambahkan BOM agar Excel mengenali pemisah kolom secara otomatis
    const BOM = "\uFEFF";
    const fileName = `CRM_Report_${month || "All"}_${year || "Time"}.csv`;

    // 5. Set header dengan charset utf-8
    res.header("Content-Type", "text/csv; charset=utf-8");
    res.attachment(fileName);

    // Kirim BOM diikuti dengan data CSV
    res.send(BOM + csv);
  } catch (error) {
    console.error("EXPORT ERROR:", error);
    res.status(500).json({ message: "Gagal membuat laporan CSV" });
  }
};

module.exports = { exportLeadsReport };
