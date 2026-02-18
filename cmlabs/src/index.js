// src/index.js
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
const passport = require("passport");

// Routes
const authRoutes = require("./routes/authRoutes");
const leadRoutes = require("./routes/leadRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const teamRoutes = require("./routes/teamRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");
const reportRoutes = require("./routes/reportRoutes");
const userRoutes = require("./routes/userRoutes");
const optionsRoutes = require("./routes/optionsRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

require("./utils/passport");
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(passport.initialize());

// Test Route
app.get("/", (req, res) => {
  res.send("CRM API is running...");
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/team", teamRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/reports", reportRoutes);

// 🔥 WAJIB DI ATAS
app.use("/api/profile/notifications", notificationRoutes);

// BARU USER ROUTES
app.use("/api/profile", userRoutes);

app.use("/api/options", optionsRoutes);
app.use("/uploads", express.static(path.join(__dirname, "../public/uploads")));
app.use((req, res, next) => {
  console.log("HIT:", req.method, req.originalUrl);
  next();
});


app.use((req, res) => {
  res.status(404).json({ message: "Endpoint tidak ditemukan" });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
