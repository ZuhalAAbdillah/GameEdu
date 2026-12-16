import * as Kuis from '../models/kuis.model.js';

const STATUS_VALID = ['draf', 'siap'];

export async function ambilDaftar(req, res) {
  const data = await Kuis.ambilSemuaByGuru(req.guru.id);
  res.json({ data, pesan: 'Daftar kuis berhasil diambil.' });
}

export async function ambilDetail(req, res) {
  const kuis = await Kuis.cariById(req.params.id, req.guru.id);
  if (!kuis) {
    return res.status(404).json({ data: null, pesan: 'Kuis tidak ditemukan.' });
  }
  return res.json({ data: kuis, pesan: 'Detail kuis berhasil diambil.' });
}

export async function buat(req, res) {
  const { judul, mapel, bab, kelasSasaran, status } = req.body ?? {};
  if (!String(judul ?? '').trim() || !String(bab ?? '').trim()) {
    return res.status(400).json({ data: null, pesan: 'Judul kuis dan bab wajib diisi.' });
  }
  if (status && !STATUS_VALID.includes(status)) {
    return res.status(400).json({ data: null, pesan: 'Status kuis harus draf atau siap.' });
  }
  const kuis = await Kuis.simpan({
    guruId: req.guru.id,
    judul: judul.trim(),
    mapel,
    bab: bab.trim(),
    kelasSasaran,
    status,
  });
  return res.status(201).json({ data: kuis, pesan: 'Kuis tersimpan.' });
}

export async function ubah(req, res) {
  const body = req.body ?? {};
  if (body.status && !STATUS_VALID.includes(body.status)) {
    return res.status(400).json({ data: null, pesan: 'Status kuis harus draf atau siap.' });
  }
  const kuis = await Kuis.ubah(req.params.id, req.guru.id, body);
  if (!kuis) {
    return res.status(404).json({ data: null, pesan: 'Kuis tidak ditemukan.' });
  }
  return res.json({ data: kuis, pesan: 'Kuis diperbarui.' });
}

export async function hapus(req, res) {
  const terhapus = await Kuis.hapus(req.params.id, req.guru.id);
  if (!terhapus) {
    return res.status(404).json({ data: null, pesan: 'Kuis tidak ditemukan.' });
  }
  return res.json({ data: null, pesan: 'Kuis dihapus.' });
}
