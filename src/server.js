/**
 * Get The Book — REST API Gateway (Node.js + Express.js)
 * ------------------------------------------------------------
 * Menyajikan:
 * 1. REST API SOA (/api/v1/...) sesuai spesifikasi Tugas 10
 * 2. Aplikasi Web Client statis (folder public/)
 */

const path = require("path");
const express = require("express");
const cors = require("cors");
const env = require("./config/env");
const pool = require("./db/pool");
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const membershipRoutes = require("./routes/membershipRoutes");
const adminRoutes = require("./routes/adminRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check (juga dipakai frontend untuk auto-detect Live API)
app.get("/api/v1/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({ status: "ok", database: "connected" });
  } catch (err) {
    res.status(500).json({
      status: "error",
      database: "disconnected",
      message: err.message,
    });
  }
});

// Mount SOA API Routes (Tugas 10 Bagian 6.1)
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/me", profileRoutes);
app.use("/api/v1/membership", membershipRoutes);
app.use("/api/v1/admin", adminRoutes);

// 404 khusus endpoint API yang tidak dikenal
app.use("/api", (_req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint API tidak ditemukan.",
  });
});

// Serve Static Web Client (HTML + CSS + Vanilla JS)
const publicDir = path.join(__dirname, "../public");
app.use(express.static(publicDir));
app.get("*", (_req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

// Centralized Error Handler
app.use(errorHandler);

app.listen(env.port, () => {
  console.log("====================================================");
  console.log(`Get The Book SOA Server berjalan di http://localhost:${env.port}`);
  console.log(`API Base URL : http://localhost:${env.port}/api/v1`);
  console.log("====================================================");
});
