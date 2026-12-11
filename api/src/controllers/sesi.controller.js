import * as Sesi from '../models/sesi.model.js';

export async function ambilDaftar(req, res) {
  const data = await Sesi.ambilSemuaByGuru(req.guru.id, req.query.status);
  res.json({ data, pesan: 'Daftar sesi berhasil diambil.' });
}

export async function buat(req, res) {
  const { kuisId, kelasId, nama, template, mode, status, jadwal } = req.body ?? {};
  if (!kuisId || !kelasId || !String(nama ?? '').trim()) {
    return res.status(400).json({
      data: null,
      pesan: 'Kuis, kelas, dan nama sesi wajib diisi.',
    });
  }
  const sesi = await Sesi.simpan({
    guruId: req.guru.id,
    kuisId: Number(kuisId),
    kelasId: Number(kelasId),
    nama: nama.trim(),
    template,
    mode,
    status,
    jadwal,
  });
  return res.status(201).json({ data: sesi, pesan: 'Sesi game dibuat.' });
}

export async function ubah(req, res) {
  const sesi = await Sesi.ubah(req.params.id, req.guru.id, req.body ?? {});
  if (!sesi) {
    return res.status(404).json({ data: null, pesan: 'Sesi tidak ditemukan.' });
  }
  return res.json({ data: sesi, pesan: 'Sesi diperbarui.' });
}

export async function hapus(req, res) {
  const terhapus = await Sesi.hapus(req.params.id, req.guru.id);
  if (!terhapus) {
    return res.status(404).json({ data: null, pesan: 'Sesi tidak ditemukan.' });
  }
  return res.json({ data: null, pesan: 'Sesi dihapus.' });
}

export async function ambilPapan(req, res) {
  const papan = await Sesi.ambilPapanSawah(req.params.id, req.guru.id);
  if (!papan) {
    return res.status(404).json({ data: null, pesan: 'Sesi tidak ditemukan.' });
  }
  return res.json({ data: papan, pesan: 'Papan sawah berhasil diambil.' });
}

export async function ubahPapan(req, res) {
  const papan = await Sesi.perbaruiPapanSawah(
    req.params.id,
    req.guru.id,
    req.body ?? {}
  );
  if (!papan) {
    return res.status(404).json({ data: null, pesan: 'Sesi tidak ditemukan.' });
  }
  return res.json({ data: papan, pesan: 'Papan sawah diperbarui.' });
}
