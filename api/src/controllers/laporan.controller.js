import * as Laporan from '../models/laporan.model.js';

export async function ambilLaporanKelas(req, res) {
  const data = await Laporan.ambilLaporanKelas(req.guru.id, req.params.id, {
    kuisId: req.query.kuisId,
    periode: req.query.periode,
  });
  res.json({ data, pesan: 'Laporan kelas berhasil diambil.' });
}
