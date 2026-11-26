const express = require('express');
const { asyncHandler } = require('../middleware/errorHandler');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const lap = require('../controllers/lapanganController');

const router = express.Router();

router.use(verifyToken); // semua rute lapangan butuh login

router.get('/', asyncHandler(lap.daftar));
router.get('/:id/jadwal', asyncHandler(lap.jadwal));
router.get('/:id', asyncHandler(lap.detail));

router.post('/', requireRole('pemilik'), asyncHandler(lap.tambah));
router.put('/:id', requireRole('pemilik'), asyncHandler(lap.ubah));
router.delete('/:id', requireRole('pemilik'), asyncHandler(lap.hapus));

module.exports = router;