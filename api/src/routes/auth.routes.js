import { Router } from 'express';
import { authGuru } from '../middleware/authGuru.js';
import * as ctrl from '../controllers/auth.controller.js';

const router = Router();
router.post('/login', ctrl.login);
router.get('/pairing-aktif', ctrl.pairingAktif);
router.post('/pairing', ctrl.pairing);

router.put('/profil', authGuru, ctrl.ubahProfil);
router.get('/smartboard', authGuru, ctrl.ambilSmartboard);
router.post('/smartboard', authGuru, ctrl.tambahSmartboard);
router.delete('/smartboard/:id', authGuru, ctrl.hapusSmartboard);

export default router;
