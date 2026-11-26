const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");
const { HttpError } = require("../middleware/errorHandler");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/register  -> selalu membuat akun role "pengguna"
exports.register = async (req, res) => {
  const nama = String(req.body.nama ?? "").trim();
  const email = String(req.body.email ?? "")
    .trim()
    .toLowerCase();
  const password = String(req.body.password ?? "");

  if (!nama || nama.length > 100)
    throw new HttpError(400, "Nama wajib diisi (maksimal 100 karakter)");
  if (!EMAIL_REGEX.test(email) || email.length > 120)
    throw new HttpError(400, "Format email tidak valid");
  if (password.length < 6)
    throw new HttpError(400, "Password minimal 6 karakter");

  const [ada] = await pool.execute("SELECT id FROM users WHERE email = ?", [
    email,
  ]);
  if (ada.length) throw new HttpError(409, "Email sudah terdaftar");

  const passwordHash = await bcrypt.hash(password, 10);
  try {
    const [hasil] = await pool.execute(
      "INSERT INTO users (nama, email, password_hash) VALUES (?, ?, ?)",
      [nama, email, passwordHash],
    );
    res.status(201).json({
      message: "Registrasi berhasil, silakan login",
      data: { id: hasil.insertId, nama, email, role: "pengguna" },
    });
  } catch (err) {
    // Jaga-jaga kalau dua request dengan email sama masuk bersamaan
    if (err.code === "ER_DUP_ENTRY")
      throw new HttpError(409, "Email sudah terdaftar");
    throw err;
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const email = String(req.body.email ?? "")
    .trim()
    .toLowerCase();
  const password = String(req.body.password ?? "");
  if (!email || !password)
    throw new HttpError(400, "Email dan password wajib diisi");

  const [rows] = await pool.execute(
    "SELECT id, nama, email, password_hash, role FROM users WHERE email = ?",
    [email],
  );
  // Pesan sengaja sama untuk email salah maupun password salah
  const user = rows[0];
  const cocok = user && (await bcrypt.compare(password, user.password_hash));
  if (!cocok) throw new HttpError(401, "Email atau password salah");

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || "30d",
  });

  res.json({
    message: "Login berhasil",
    data: {
      token,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
      },
    },
  });
};

// GET /api/auth/profile
exports.profile = async (req, res) => {
  const [rows] = await pool.execute(
    "SELECT id, nama, email, role, created_at FROM users WHERE id = ?",
    [req.user.id],
  );
  if (!rows.length) throw new HttpError(404, "User tidak ditemukan");
  res.json({ data: rows[0] });
};
