import { Router } from 'express';
import { authGuru } from '../middleware/authGuru.js';
import * as ctrl from '../controllers/siswa.controller.js';

const router = Router();
router.use(authGuru);
router.put('/:id', ctrl.ubah);
router.delete('/:id', ctrl.hapus);

export default router;
