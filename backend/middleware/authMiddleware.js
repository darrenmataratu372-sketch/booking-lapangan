const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");
const { HttpError, asyncHandler } = require("./errorHandler");

// 1) Verifikasi JWT dari header "Authorization: Bearer <token>".
//    Role dibaca ulang dari database, jadi kalau role diubah lewat UPDATE SQL
//    (pengguna -> pemilik) langsung berlaku tanpa menunggu token lama habis.
const verifyToken = asyncHandler(async (req, res, next) => {
  const [tipe, token] = (req.headers.authorization || "").split(" ");
  if (tipe !== "Bearer" || !token) {
    throw new HttpError(401, "Token tidak ditemukan, silakan login");
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new HttpError(
      401,
      "Token tidak valid atau sudah kedaluwarsa, silakan login ulang",
    );
  }

  const [rows] = await pool.execute("SELECT id, role FROM users WHERE id = ?", [
    payload.id,
  ]);
  if (!rows.length) {
    throw new HttpError(401, "Akun tidak ditemukan, silakan login ulang");
  }

  req.user = { id: rows[0].id, role: rows[0].role };
  next();
});

// 2) Pembatas role. Contoh: requireRole('pemilik')
const requireRole =
  (...rolesDiizinkan) =>
  (req, res, next) => {
    if (!req.user || !rolesDiizinkan.includes(req.user.role)) {
      return next(new HttpError(403, "Akses ditolak untuk role Anda"));
    }
    next();
  };

module.exports = { verifyToken, requireRole };
