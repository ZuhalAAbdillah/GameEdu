import * as Siswa from '../models/siswa.model.js';

const TIM_VALID = ['A', 'B', 'C', 'D'];

export async function ubah(req, res) {
  const body = req.body ?? {};
  if (body.timDefault && !TIM_VALID.includes(body.timDefault)) {
    return res.status(400).json({ data: null, pesan: 'Tim harus A, B, C, atau D.' });
  }
  const siswa = await Siswa.ubah(req.params.id, req.guru.id, body);
  if (!siswa) {
    return res.status(404).json({ data: null, pesan: 'Siswa tidak ditemukan.' });
  }
  return res.json({ data: siswa, pesan: 'Data siswa diperbarui.' });
}

export async function hapus(req, res) {
  const terhapus = await Siswa.hapus(req.params.id, req.guru.id);
  if (!terhapus) {
    return res.status(404).json({ data: null, pesan: 'Siswa tidak ditemukan.' });
  }
  return res.json({ data: null, pesan: 'Siswa dihapus.' });
}
