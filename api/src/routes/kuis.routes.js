import { Router } from 'express';
import { authGuru } from '../middleware/authGuru.js';
import * as ctrl from '../controllers/kuis.controller.js';

const router = Router();
router.use(authGuru);
router.get('/', ctrl.ambilDaftar);
router.post('/', ctrl.buat);
router.get('/:id', ctrl.ambilDetail);
router.put('/:id', ctrl.ubah);
router.delete('/:id', ctrl.hapus);

export default router;
