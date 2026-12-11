import { Router } from 'express';
import { authGuru } from '../middleware/authGuru.js';
import * as ctrl from '../controllers/laporan.controller.js';

const router = Router();
router.use(authGuru);
router.get('/kelas/:id', ctrl.ambilLaporanKelas);

export default router;
