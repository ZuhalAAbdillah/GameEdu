import * as Kelas from '../models/kelas.model.js';
import * as Siswa from '../models/siswa.model.js';

export async function ambilDaftar(req, res) {
  const data = await Kelas.ambilSemuaByGuru(req.guru.id);
  res.json({ data, pesan: 'Daftar kelas berhasil diambil.' });
}

export async function buat(req, res) {
  const { nama, tahunAjaran } = req.body ?? {};
  if (!String(nama ?? '').trim()) {
    return res.status(400).json({ data: null, pesan: 'Nama kelas wajib diisi.' });
  }
  const kelas = await Kelas.simpan({
    guruId: req.guru.id,
    nama: nama.trim(),
    tahunAjaran,
  });
  return res.status(201).json({ data: kelas, pesan: 'Kelas tersimpan.' });
}

export async function ubah(req, res) {
  const kelas = await Kelas.ubah(req.params.id, req.guru.id, req.body ?? {});
  if (!kelas) {
    return res.status(404).json({ data: null, pesan: 'Kelas tidak ditemukan.' });
  }
  return res.json({ data: kelas, pesan: 'Kelas diperbarui.' });
}

export async function hapus(req, res) {
  const terhapus = await Kelas.hapus(req.params.id, req.guru.id);
  if (!terhapus) {
    return res.status(404).json({ data: null, pesan: 'Kelas tidak ditemukan.' });
  }
  return res.json({ data: null, pesan: 'Kelas dihapus.' });
}

export async function ambilSiswaKelas(req, res) {
  const kelas = await Kelas.cariById(req.params.id, req.guru.id);
  if (!kelas) {
    return res.status(404).json({ data: null, pesan: 'Kelas tidak ditemukan.' });
  }
  const siswa = await Siswa.ambilByKelas(kelas.id);
  return res.json({ data: siswa, pesan: 'Daftar siswa berhasil diambil.' });
}

export async function tambahSiswaKelas(req, res) {
  const kelas = await Kelas.cariById(req.params.id, req.guru.id);
  if (!kelas) {
    return res.status(404).json({ data: null, pesan: 'Kelas tidak ditemukan.' });
  }
  const { nama, nis, timDefault } = req.body ?? {};
  if (!String(nama ?? '').trim() || !String(nis ?? '').trim()) {
    return res.status(400).json({ data: null, pesan: 'Nama dan NIM/NIS wajib diisi.' });
  }
  if (timDefault && !['A', 'B', 'C', 'D'].includes(String(timDefault).toUpperCase())) {
    return res.status(400).json({ data: null, pesan: 'Tim default harus A, B, C, atau D.' });
  }
  const siswa = await Siswa.simpan({
    kelasId: kelas.id,
    nama: nama.trim(),
    nis: String(nis).trim(),
    timDefault: timDefault ? String(timDefault).toUpperCase() : 'A',
  });
  return res.status(201).json({ data: siswa, pesan: 'Siswa ditambahkan.' });
}
