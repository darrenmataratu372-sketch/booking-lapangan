require("dotenv").config();
const { HttpError } = require("../middleware/errorHandler");

const JAM_BUKA = Number(process.env.JAM_BUKA) || 8;
const JAM_TUTUP = Number(process.env.JAM_TUTUP) || 22;
const pad = (n) => String(n).padStart(2, "0");

// Tanggal hari ini di zona waktu WITA (server Render berjalan di UTC).
function hariIni() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Makassar" }); // YYYY-MM-DD
}

function tanggalValid(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

// Menerima "09:00" atau "09:00:00" (harus jam penuh). Mengembalikan angka jam, atau null.
function parseJam(s) {
  const m = /^([01]\d|2[0-3]):00(?::00)?$/.exec(String(s ?? ""));
  return m ? Number(m[1]) : null;
}

function parseId(v, nama = "ID") {
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0)
    throw new HttpError(400, `${nama} tidak valid`);
  return n;
}

// Validasi tanggal + slot jam. Melempar HttpError(400) jika salah.
function validasiSlot({ tanggal, jam_mulai, jam_selesai }) {
  if (!tanggalValid(tanggal)) {
    throw new HttpError(
      400,
      "Tanggal harus berformat YYYY-MM-DD, contoh 2026-12-01",
    );
  }
  if (tanggal < hariIni()) {
    throw new HttpError(400, "Tanggal booking tidak boleh lampau");
  }
  const mulai = parseJam(jam_mulai);
  const selesai = parseJam(jam_selesai);
  if (mulai === null || selesai === null) {
    throw new HttpError(
      400,
      "Jam harus berupa jam penuh berformat HH:00, contoh 09:00",
    );
  }
  if (selesai <= mulai) {
    throw new HttpError(400, "Jam selesai harus lebih besar dari jam mulai");
  }
  if (mulai < JAM_BUKA || selesai > JAM_TUTUP) {
    throw new HttpError(
      400,
      `Di luar jam operasional (${pad(JAM_BUKA)}:00 - ${pad(JAM_TUTUP)}:00)`,
    );
  }
  return {
    tanggal,
    mulaiSql: `${pad(mulai)}:00:00`,
    selesaiSql: `${pad(selesai)}:00:00`,
    jumlahJam: selesai - mulai,
  };
}

module.exports = {
  JAM_BUKA,
  JAM_TUTUP,
  pad,
  hariIni,
  tanggalValid,
  parseJam,
  parseId,
  validasiSlot,
};
