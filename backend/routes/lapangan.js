const express = require("express");
const { asyncHandler } = require("../middleware/errorHandler");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");
const lap = require("../controllers/lapanganController");

const router = express.Router();

// Publik (tanpa login): gambar dimuat langsung oleh komponen gambar di aplikasi
router.get("/:id/foto", asyncHandler(lap.tampilFoto));

router.use(verifyToken); // semua rute di bawah ini butuh login

router.get("/", asyncHandler(lap.daftar));
router.get("/:id/jadwal", asyncHandler(lap.jadwal));
router.get("/:id", asyncHandler(lap.detail));

router.post("/", requireRole("pemilik"), asyncHandler(lap.tambah));
router.put("/:id/foto", requireRole("pemilik"), asyncHandler(lap.simpanFoto));
router.put("/:id", requireRole("pemilik"), asyncHandler(lap.ubah));
router.delete("/:id", requireRole("pemilik"), asyncHandler(lap.hapus));

module.exports = router;
