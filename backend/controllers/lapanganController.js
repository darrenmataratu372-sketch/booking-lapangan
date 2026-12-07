const { pool } = require("../config/db");
const { HttpError } = require("../middleware/errorHandler");
const {
  JAM_BUKA,
  JAM_TUTUP,
  pad,
  parseId,
  tanggalValid,
} = require("../utils/validasi");

const KOLOM =
  "id, nama, jenis, harga_per_jam, deskripsi, foto_url, aktif, created_at";

function validasiLapangan(b) {
  const nama = String(b.nama ?? "").trim();
  const jenis = String(b.jenis ?? "").trim();
  const harga = Number(b.harga_per_jam);
  const deskripsi = b.deskripsi ? String(b.deskripsi).trim() : null;
  const foto = b.foto_url ? String(b.foto_url).trim() : null;

  if (!nama || nama.length > 100)
    throw new HttpError(
      400,
      "Nama lapangan wajib diisi (maksimal 100 karakter)",
    );
  if (!jenis || jenis.length > 50)
    throw new HttpError(
      400,
      "Jenis lapangan wajib diisi (maksimal 50 karakter)",
    );
  if (!Number.isInteger(harga) || harga <= 0) {
    throw new HttpError(400, "Harga per jam harus bilangan bulat lebih dari 0");
  }
  if (foto && (!/^https?:\/\//i.test(foto) || foto.length > 500)) {
    throw new HttpError(
      400,
      "foto_url harus berupa tautan http(s), maksimal 500 karakter",
    );
  }
  const aktif =
    b.aktif === undefined
      ? 1
      : [true, 1, "1", "true"].includes(b.aktif)
        ? 1
        : 0;

  return { nama, jenis, harga, deskripsi, foto, aktif };
}

// GET /api/lapangan  (pemilik melihat semua, pengguna hanya yang aktif)
exports.daftar = async (req, res) => {
  const filter = req.user.role === "pemilik" ? "" : "WHERE aktif = 1";
  const [rows] = await pool.execute(
    `SELECT ${KOLOM} FROM lapangan ${filter} ORDER BY id DESC`,
  );
  res.json({ data: rows });
};

// GET /api/lapangan/:id
exports.detail = async (req, res) => {
  const id = parseId(req.params.id);
  const [rows] = await pool.execute(
    `SELECT ${KOLOM} FROM lapangan WHERE id = ?`,
    [id],
  );
  const lap = rows[0];
  if (!lap || (req.user.role !== "pemilik" && !lap.aktif)) {
    throw new HttpError(404, "Lapangan tidak ditemukan");
  }
  res.json({ data: lap });
};

// GET /api/lapangan/:id/jadwal?tanggal=YYYY-MM-DD  -> slot yang sudah terisi
exports.jadwal = async (req, res) => {
  const id = parseId(req.params.id);
  const { tanggal } = req.query;
  if (!tanggalValid(tanggal)) {
    throw new HttpError(400, "Query tanggal wajib berformat YYYY-MM-DD");
  }

  const [lap] = await pool.execute(
    "SELECT id, aktif FROM lapangan WHERE id = ?",
    [id],
  );
  if (!lap.length || (req.user.role !== "pemilik" && !lap[0].aktif)) {
    throw new HttpError(404, "Lapangan tidak ditemukan");
  }

  const [terisi] = await pool.execute(
    `SELECT TIME_FORMAT(jam_mulai, '%H:%i') AS jam_mulai,
            TIME_FORMAT(jam_selesai, '%H:%i') AS jam_selesai,
            status
       FROM booking
      WHERE lapangan_id = ? AND tanggal = ? AND status IN ('menunggu', 'disetujui')
      ORDER BY jam_mulai`,
    [id, tanggal],
  );

  res.json({
    data: {
      lapangan_id: id,
      tanggal,
      jam_buka: `${pad(JAM_BUKA)}:00`,
      jam_tutup: `${pad(JAM_TUTUP)}:00`,
      terisi,
    },
  });
};

// POST /api/lapangan  (pemilik)
exports.tambah = async (req, res) => {
  const d = validasiLapangan(req.body);
  const [hasil] = await pool.execute(
    "INSERT INTO lapangan (nama, jenis, harga_per_jam, deskripsi, foto_url, aktif) VALUES (?, ?, ?, ?, ?, ?)",
    [d.nama, d.jenis, d.harga, d.deskripsi, d.foto, d.aktif],
  );
  const [rows] = await pool.execute(
    `SELECT ${KOLOM} FROM lapangan WHERE id = ?`,
    [hasil.insertId],
  );
  res
    .status(201)
    .json({ message: "Lapangan berhasil ditambahkan", data: rows[0] });
};

// PUT /api/lapangan/:id  (pemilik) - kirim semua field
exports.ubah = async (req, res) => {
  const id = parseId(req.params.id);
  const d = validasiLapangan(req.body);
  const [hasil] = await pool.execute(
    `UPDATE lapangan
        SET nama = ?, jenis = ?, harga_per_jam = ?, deskripsi = ?, foto_url = ?, aktif = ?
      WHERE id = ?`,
    [d.nama, d.jenis, d.harga, d.deskripsi, d.foto, d.aktif, id],
  );
  if (hasil.affectedRows === 0)
    throw new HttpError(404, "Lapangan tidak ditemukan");
  const [rows] = await pool.execute(
    `SELECT ${KOLOM} FROM lapangan WHERE id = ?`,
    [id],
  );
  res.json({ message: "Lapangan berhasil diubah", data: rows[0] });
};

// DELETE /api/lapangan/:id  (pemilik)
exports.hapus = async (req, res) => {
  const id = parseId(req.params.id);

  const [lap] = await pool.execute("SELECT id FROM lapangan WHERE id = ?", [
    id,
  ]);
  if (!lap.length) throw new HttpError(404, "Lapangan tidak ditemukan");

  // Tanpa FOREIGN KEY, kita jaga sendiri agar riwayat booking tidak yatim.
  const [pakai] = await pool.execute(
    "SELECT id FROM booking WHERE lapangan_id = ? LIMIT 1",
    [id],
  );
  if (pakai.length) {
    throw new HttpError(
      409,
      "Lapangan ini sudah punya riwayat booking sehingga tidak bisa dihapus. Nonaktifkan saja (aktif = 0).",
    );
  }

  await pool.execute("DELETE FROM lapangan WHERE id = ?", [id]);
  res.json({ message: "Lapangan berhasil dihapus" });
};

// ---- Foto lapangan: disimpan di database sebagai data URI base64 ----
const FORMAT_FOTO = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/;
const MAKS_FOTO = 2 * 1024 * 1024; // batas panjang teks base64 (sekitar 1,5 MB gambar)

function alamatFoto(req, id) {
  const proto = req.get("x-forwarded-proto") || req.protocol;
  // ?v=... berubah setiap foto diganti, supaya cache aplikasi ikut diperbarui
  return `${proto}://${req.get("host")}/api/lapangan/${id}/foto?v=${Date.now()}`;
}

// PUT /api/lapangan/:id/foto  (pemilik)
//  body: { "gambar": "data:image/jpeg;base64,..." }  -> simpan/ganti foto
//  body: { "gambar": null }                           -> hapus foto
exports.simpanFoto = async (req, res) => {
  const id = parseId(req.params.id);
  const { gambar } = req.body;

  const [lap] = await pool.execute("SELECT id FROM lapangan WHERE id = ?", [
    id,
  ]);
  if (!lap.length) throw new HttpError(404, "Lapangan tidak ditemukan");

  if (gambar === null) {
    await pool.execute(
      "UPDATE lapangan SET foto_data = NULL, foto_url = NULL WHERE id = ?",
      [id],
    );
  } else {
    if (typeof gambar !== "string") {
      throw new HttpError(
        400,
        "Field 'gambar' wajib berupa data URI gambar atau null",
      );
    }
    if (gambar.length > MAKS_FOTO) {
      throw new HttpError(
        413,
        "Ukuran foto terlalu besar (maksimal sekitar 1,5 MB)",
      );
    }
    if (!FORMAT_FOTO.test(gambar)) {
      throw new HttpError(
        400,
        "Format foto harus JPEG, PNG, atau WebP (data URI base64)",
      );
    }
    await pool.execute(
      "UPDATE lapangan SET foto_data = ?, foto_url = ? WHERE id = ?",
      [gambar, alamatFoto(req, id), id],
    );
  }

  const [rows] = await pool.execute(
    `SELECT ${KOLOM} FROM lapangan WHERE id = ?`,
    [id],
  );
  res.json({
    message:
      gambar === null ? "Foto berhasil dihapus" : "Foto berhasil disimpan",
    data: rows[0],
  });
};

// GET /api/lapangan/:id/foto  (publik, tanpa login, supaya bisa dimuat langsung oleh komponen gambar)
exports.tampilFoto = async (req, res) => {
  const id = parseId(req.params.id);
  const [rows] = await pool.execute(
    "SELECT foto_data FROM lapangan WHERE id = ?",
    [id],
  );
  const cocok = rows[0]?.foto_data ? FORMAT_FOTO.exec(rows[0].foto_data) : null;
  if (!cocok) throw new HttpError(404, "Foto tidak ditemukan");

  res.set("Content-Type", `image/${cocok[1]}`);
  res.set("Cache-Control", "public, max-age=31536000, immutable");
  res.send(Buffer.from(cocok[2], "base64"));
};
