import { Router } from 'express';
import { authSiswa } from '../middleware/authSiswa.js';
import * as ctrl from '../controllers/mobile.controller.js';

const router = Router();
router.post('/masuk', ctrl.masuk);

router.use(authSiswa);
router.get('/beranda', ctrl.beranda);
router.post('/sesi/gabung', ctrl.gabungSesi);
router.get('/sesi/:sesiId/state', ctrl.stateSesi);
router.post('/sesi/:sesiId/jawab', ctrl.jawabSesi);
router.post('/sesi/:sesiId/sawah/pilih', ctrl.pilihPetakSawah);
router.post('/sesi/:sesiId/sawah/vote', ctrl.voteSawah);
router.post('/sesi/:sesiId/sawah/klaim', ctrl.klaimSawah);
router.get('/latihan', ctrl.daftarLatihan);
router.post('/latihan/:kuisId/mulai', ctrl.mulaiLatihan);
router.post('/latihan/percobaan/:id/jawab', ctrl.jawabLatihan);
router.get('/latihan/percobaan/:id/hasil', ctrl.hasilLatihan);
router.get('/peringkat', ctrl.peringkat);

export default router;
