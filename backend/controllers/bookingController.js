const { pool, withTransaction } = require("../config/db");
const { HttpError } = require("../middleware/errorHandler");
const { parseId, validasiSlot } = require("../utils/validasi");

const STATUS_VALID = ["menunggu", "disetujui", "ditolak", "dibatalkan"];

const SELECT_BOOKING = `
  SELECT b.id, b.user_id, b.lapangan_id, b.tanggal,
         TIME_FORMAT(b.jam_mulai, '%H:%i') AS jam_mulai,
         TIME_FORMAT(b.jam_selesai, '%H:%i') AS jam_selesai,
         b.total_harga, b.status, b.catatan, b.created_at,
         l.nama AS lapangan_nama, l.jenis AS lapangan_jenis, l.foto_url AS lapangan_foto_url,
         u.nama AS pemesan_nama, u.email AS pemesan_email
    FROM booking b
    JOIN lapangan l ON l.id = b.lapangan_id
    JOIN users u ON u.id = b.user_id`;

async function ambilBooking(id) {
  const [rows] = await pool.execute(`${SELECT_BOOKING} WHERE b.id = ?`, [id]);
  return rows[0];
}

function bersihkanCatatan(v) {
  if (v === undefined || v === null || String(v).trim() === "") return null;
  const s = String(v).trim();
  if (s.length > 255) throw new HttpError(400, "Catatan maksimal 255 karakter");
  return s;
}

// Tolak jika di lapangan + tanggal yang sama ada booking menunggu/disetujui yang jamnya beririsan:
// jam_mulai < jam_selesai_baru DAN jam_selesai > jam_mulai_baru
async function pastikanTidakBentrok(conn, lapanganId, slot, kecualiId = null) {
  let sql = `SELECT id FROM booking
              WHERE lapangan_id = ? AND tanggal = ?
                AND status IN ('menunggu', 'disetujui')
                AND jam_mulai < ? AND jam_selesai > ?`;
  const params = [lapanganId, slot.tanggal, slot.selesaiSql, slot.mulaiSql];
  if (kecualiId) {
    sql += " AND id <> ?";
    params.push(kecualiId);
  }
  const [rows] = await conn.execute(`${sql} LIMIT 1`, params);
  if (rows.length) {
    throw new HttpError(
      409,
      "Jadwal bentrok dengan booking lain pada lapangan dan tanggal tersebut",
    );
  }
}

// POST /api/booking  (pengguna)
exports.buat = async (req, res) => {
  const lapanganId = parseId(req.body.lapangan_id, "lapangan_id");
  const slot = validasiSlot(req.body);
  const catatan = bersihkanCatatan(req.body.catatan);

  const id = await withTransaction(async (conn) => {
    // FOR UPDATE: kunci baris lapangan supaya dua booking bersamaan tidak lolos cek bentrok sekaligus
    const [lap] = await conn.execute(
      "SELECT id, harga_per_jam, aktif FROM lapangan WHERE id = ? FOR UPDATE",
      [lapanganId],
    );
    if (!lap.length || !lap[0].aktif) {
      throw new HttpError(
        404,
        "Lapangan tidak ditemukan atau sedang tidak aktif",
      );
    }
    await pastikanTidakBentrok(conn, lapanganId, slot);

    const total = lap[0].harga_per_jam * slot.jumlahJam; // dihitung server
    const [hasil] = await conn.execute(
      `INSERT INTO booking (user_id, lapangan_id, tanggal, jam_mulai, jam_selesai, total_harga, status, catatan)
       VALUES (?, ?, ?, ?, ?, ?, 'menunggu', ?)`,
      [
        req.user.id,
        lapanganId,
        slot.tanggal,
        slot.mulaiSql,
        slot.selesaiSql,
        total,
        catatan,
      ],
    );
    return hasil.insertId;
  });

  res.status(201).json({
    message: "Booking berhasil dibuat, menunggu persetujuan pemilik",
    data: await ambilBooking(id),
  });
};

// GET /api/booking/saya  (pengguna)
exports.saya = async (req, res) => {
  const [rows] = await pool.execute(
    `${SELECT_BOOKING} WHERE b.user_id = ? ORDER BY b.tanggal DESC, b.jam_mulai DESC`,
    [req.user.id],
  );
  res.json({ data: rows });
};

// PUT /api/booking/:id  (pengguna, milik sendiri)
//  - Ubah jadwal/catatan : kirim tanggal, jam_mulai, jam_selesai, catatan (hanya jika status 'menunggu')
//  - Batalkan            : kirim { "status": "dibatalkan" } (jika status 'menunggu' atau 'disetujui')
exports.ubah = async (req, res) => {
  const id = parseId(req.params.id);
  const mauBatal = req.body.status !== undefined;
  if (mauBatal && req.body.status !== "dibatalkan") {
    throw new HttpError(
      400,
      "Pengguna hanya boleh mengubah status menjadi 'dibatalkan'",
    );
  }

  await withTransaction(async (conn) => {
    const [rows] = await conn.execute(
      "SELECT * FROM booking WHERE id = ? AND user_id = ? FOR UPDATE",
      [id, req.user.id],
    );
    if (!rows.length) throw new HttpError(404, "Booking tidak ditemukan");
    const b = rows[0];

    if (mauBatal) {
      if (!["menunggu", "disetujui"].includes(b.status)) {
        throw new HttpError(
          409,
          `Booking berstatus '${b.status}' tidak bisa dibatalkan`,
        );
      }
      await conn.execute(
        "UPDATE booking SET status = 'dibatalkan' WHERE id = ?",
        [id],
      );
      return;
    }

    if (b.status !== "menunggu") {
      throw new HttpError(
        409,
        "Booking hanya bisa diubah selama statusnya masih menunggu",
      );
    }

    // Field yang tidak dikirim memakai nilai lama
    const slot = validasiSlot({
      tanggal: req.body.tanggal ?? b.tanggal,
      jam_mulai: req.body.jam_mulai ?? b.jam_mulai,
      jam_selesai: req.body.jam_selesai ?? b.jam_selesai,
    });
    const catatan =
      req.body.catatan !== undefined
        ? bersihkanCatatan(req.body.catatan)
        : b.catatan;

    const [lap] = await conn.execute(
      "SELECT harga_per_jam, aktif FROM lapangan WHERE id = ? FOR UPDATE",
      [b.lapangan_id],
    );
    if (!lap.length || !lap[0].aktif) {
      throw new HttpError(
        409,
        "Lapangan sedang tidak aktif, booking tidak bisa diubah",
      );
    }
    await pastikanTidakBentrok(conn, b.lapangan_id, slot, id);

    const total = lap[0].harga_per_jam * slot.jumlahJam;
    await conn.execute(
      `UPDATE booking
          SET tanggal = ?, jam_mulai = ?, jam_selesai = ?, total_harga = ?, catatan = ?
        WHERE id = ?`,
      [slot.tanggal, slot.mulaiSql, slot.selesaiSql, total, catatan, id],
    );
  });

  res.json({
    message: mauBatal
      ? "Booking berhasil dibatalkan"
      : "Booking berhasil diubah",
    data: await ambilBooking(id),
  });
};

// DELETE /api/booking/:id  (pengguna, milik sendiri) - hanya booking ditolak/dibatalkan
exports.hapus = async (req, res) => {
  const id = parseId(req.params.id);
  const [rows] = await pool.execute(
    "SELECT status FROM booking WHERE id = ? AND user_id = ?",
    [id, req.user.id],
  );
  if (!rows.length) throw new HttpError(404, "Booking tidak ditemukan");
  if (!["ditolak", "dibatalkan"].includes(rows[0].status)) {
    throw new HttpError(
      409,
      "Batalkan booking terlebih dahulu sebelum menghapusnya",
    );
  }
  await pool.execute("DELETE FROM booking WHERE id = ? AND user_id = ?", [
    id,
    req.user.id,
  ]);
  res.json({ message: "Booking berhasil dihapus" });
};

// GET /api/booking?status=menunggu  (pemilik) - filter status opsional
exports.semua = async (req, res) => {
  const { status } = req.query;
  let where = "";
  const params = [];
  if (status !== undefined) {
    if (!STATUS_VALID.includes(status))
      throw new HttpError(400, "Nilai status tidak valid");
    where = "WHERE b.status = ?";
    params.push(status);
  }
  const [rows] = await pool.execute(
    `${SELECT_BOOKING} ${where}
      ORDER BY FIELD(b.status, 'menunggu', 'disetujui', 'ditolak', 'dibatalkan'), b.tanggal ASC, b.jam_mulai ASC`,
    params,
  );
  res.json({ data: rows });
};

// PATCH /api/booking/:id/status  (pemilik) - body: { "status": "disetujui" | "ditolak" }
exports.ubahStatus = async (req, res) => {
  const id = parseId(req.params.id);
  const { status } = req.body;
  if (!["disetujui", "ditolak"].includes(status)) {
    throw new HttpError(400, "Status harus 'disetujui' atau 'ditolak'");
  }

  const [hasil] = await pool.execute(
    "UPDATE booking SET status = ? WHERE id = ? AND status = 'menunggu'",
    [status, id],
  );
  if (hasil.affectedRows === 0) {
    const ada = await ambilBooking(id);
    if (!ada) throw new HttpError(404, "Booking tidak ditemukan");
    throw new HttpError(
      409,
      `Hanya booking berstatus menunggu yang bisa diproses (saat ini: ${ada.status})`,
    );
  }
  res.json({ message: `Booking ${status}`, data: await ambilBooking(id) });
};
