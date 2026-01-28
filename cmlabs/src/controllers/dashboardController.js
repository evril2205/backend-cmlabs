const prisma = require("../utils/prisma");

const getDashboardStats = async (req, res) => {
  try {
    // 1. Ambil filter dari Query Params (Contoh: ?month=12&year=2025)
    const { month, year } = req.query;

    let dateFilter = {};

    // Jika user mengirimkan filter bulan dan tahun
    if (month && year) {
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);

      dateFilter = {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      };
    }

    // 2. Agregasi Summary Cards dengan Filter [cite: 413-424]
    const summaryAggr = await prisma.lead.aggregate({
      _sum: { dealValue: true },
      _avg: { dealValue: true },
      _count: { id: true },
      where: dateFilter,
    });

    const statusCounts = await prisma.lead.groupBy({
      by: ["status"],
      _count: { id: true },
      where: dateFilter,
    });

    const counts = statusCounts.reduce((acc, curr) => {
      acc[curr.status] = curr._count.id;
      return acc;
    }, {});

    // 3. Lead Source Breakdown (Untuk Pie Chart) [cite: 476]
    const sourceBreakdown = await prisma.lead.groupBy({
      by: ["sourceOrigin"],
      _count: { id: true },
      where: dateFilter,
    });

    // 4. Pipeline Overview [cite: 484]
    const pipelineOverview = await prisma.lead.groupBy({
      by: ["status"],
      _count: { id: true },
      where: {
        ...dateFilter,
        NOT: [{ status: "WON" }, { status: "LOST" }],
      },
    });

    res.status(200).json({
      filterApplied: month && year ? `${month}-${year}` : "All Time",
      summaryCards: {
        totalPipelineValue: summaryAggr._sum.dealValue || 0,
        averageDealSize: summaryAggr._avg.dealValue || 0,
        totalLeads: summaryAggr._count.id || 0,
        activeDeals:
          (summaryAggr._count.id || 0) -
          (counts["WON"] || 0) -
          (counts["LOST"] || 0),
        totalWon: counts["WON"] || 0,
        totalLost: counts["LOST"] || 0,
      },
      charts: {
        leadSource: sourceBreakdown,
        pipelineStages: pipelineOverview,
      },
    });
  } catch (error) {
    console.error("DASHBOARD FILTER ERROR:", error);
    res.status(500).json({ message: "Gagal memuat statistik dashboard" });
  }
};

module.exports = { getDashboardStats };
