const express = require("express");
const { asyncHandler } = require("../middleware/errorHandler");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");
const bk = require("../controllers/bookingController");

const router = express.Router();

router.use(verifyToken); // semua rute booking butuh login

// Khusus pengguna (hanya booking miliknya sendiri)
router.post("/", requireRole("pengguna"), asyncHandler(bk.buat));
router.get("/saya", requireRole("pengguna"), asyncHandler(bk.saya));
router.put("/:id", requireRole("pengguna"), asyncHandler(bk.ubah));
router.delete("/:id", requireRole("pengguna"), asyncHandler(bk.hapus));

// Khusus pemilik
router.get("/", requireRole("pemilik"), asyncHandler(bk.semua));
router.patch(
  "/:id/status",
  requireRole("pemilik"),
  asyncHandler(bk.ubahStatus),
);

module.exports = router;
