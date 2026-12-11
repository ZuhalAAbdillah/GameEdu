import * as Siswa from '../models/siswa.model.js';

export async function ubah(req, res) {
  const siswa = await Siswa.ubah(req.params.id, req.body ?? {});
  if (!siswa) {
    return res.status(404).json({ data: null, pesan: 'Siswa tidak ditemukan.' });
  }
  return res.json({ data: siswa, pesan: 'Data siswa diperbarui.' });
}

export async function hapus(req, res) {
  const terhapus = await Siswa.hapus(req.params.id);
  if (!terhapus) {
    return res.status(404).json({ data: null, pesan: 'Siswa tidak ditemukan.' });
  }
  return res.json({ data: null, pesan: 'Siswa dihapus.' });
}
