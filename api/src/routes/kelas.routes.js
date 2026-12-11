import { Router } from 'express';
import { authGuru } from '../middleware/authGuru.js';
import * as ctrl from '../controllers/kelas.controller.js';

const router = Router();
router.use(authGuru);
router.get('/', ctrl.ambilDaftar);
router.post('/', ctrl.buat);
router.put('/:id', ctrl.ubah);
router.delete('/:id', ctrl.hapus);
router.get('/:id/siswa', ctrl.ambilSiswaKelas);
router.post('/:id/siswa', ctrl.tambahSiswaKelas);

export default router;
