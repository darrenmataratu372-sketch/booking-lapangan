// Koneksi MySQL (TiDB Cloud) memakai mysql2/promise dengan connection pool.
// Semua kredensial dibaca dari environment variable, tidak ada yang ditulis di kode.
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 4000,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // TiDB Cloud mewajibkan koneksi terenkripsi (TLS). Set DB_SSL=false hanya untuk MySQL lokal.
  ssl:
    process.env.DB_SSL === 'false'
      ? undefined
      : { minVersion: 'TLSv1.2', rejectUnauthorized: true },
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  // DATE/TIME/TIMESTAMP dikembalikan sebagai string ('2026-12-01', '08:00:00'),
  // supaya tidak bergeser zona waktu saat dijadikan objek Date JavaScript.
  dateStrings: true,
});

// Menjalankan beberapa query dalam satu transaksi (commit jika sukses, rollback jika error).
async function withTransaction(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const hasil = await fn(conn);
    await conn.commit();
    return hasil;
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { pool, withTransaction };