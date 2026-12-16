import { Router } from 'express';
import { authGuru } from '../middleware/authGuru.js';
import * as ctrl from '../controllers/sesi.controller.js';

const router = Router();
router.use(authGuru);
router.get('/', ctrl.ambilDaftar);
router.post('/', ctrl.buat);
router.put('/:id', ctrl.ubah);
router.delete('/:id', ctrl.hapus);
router.get('/:id/papan', ctrl.ambilPapan);
router.put('/:id/papan', ctrl.ubahPapan);
router.get('/:id/status', ctrl.ambilStatus);
router.post('/:id/aksi', ctrl.aksiHost);
router.post('/:id/poin', ctrl.tambahPoin);

export default router;
