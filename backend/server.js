require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { pool } = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorHandler");

if (!process.env.JWT_SECRET) {
  console.error("[FATAL] JWT_SECRET belum diisi di environment variable");
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "3mb" }));

// Tanpa login. Dipakai untuk membangunkan server Render + mengecek koneksi database.
app.get("/api/health", async (req, res) => {
  let db = "ok";
  try {
    await pool.query("SELECT 1");
  } catch (err) {
    console.error("[HEALTH] DB error:", err.message);
    db = "error";
  }
  res.json({ status: "ok", db, waktu: new Date().toISOString() });
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/lapangan", require("./routes/lapangan"));
app.use("/api/booking", require("./routes/booking"));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`[SERVER] API berjalan di port ${PORT}`);
});
