import { Router } from 'express';
import { authGuru } from '../middleware/authGuru.js';
import * as ctrl from '../controllers/soal.controller.js';

const router = Router();
router.use(authGuru);
router.post('/', ctrl.buatSoal);
router.put('/:id', ctrl.ubahSoal);
router.delete('/:id', ctrl.hapusSoal);

export default router;
