/* global process */
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as Guru from '../models/guru.model.js';

const SECRET = () => process.env.JWT_SECRET || 'dolan-dev-secret';

export async function login(req, res) {
  const { email, password } = req.body ?? {};
  const emailBersih = String(email ?? '').trim().toLowerCase();
  const sandi = String(password ?? '');

  if (!emailBersih || !sandi) {
    return res.status(400).json({ data: null, pesan: 'Email dan kata sandi wajib diisi.' });
  }

  const guru = await Guru.cariByEmail(emailBersih);
  if (!guru) {
    return res.status(401).json({ data: null, pesan: 'Email atau kata sandi tidak sesuai.' });
  }

  const cocok = await bcrypt.compare(sandi, guru.password_hash);
  if (!cocok) {
    return res.status(401).json({ data: null, pesan: 'Email atau kata sandi tidak sesuai.' });
  }

  const token = jwt.sign(
    { id: guru.id, email: guru.email, peran: 'guru' },
    SECRET(),
    { expiresIn: '12h' }
  );

  return res.json({
    data: {
      token,
      guru: {
        id: guru.id,
        nama: guru.nama,
        inisial: guru.nama.slice(0, 2).toUpperCase(),
        email: guru.email,
        mapel: guru.mapel,
        sekolah: guru.sekolah,
      },
    },
    pesan: 'Berhasil masuk.',
  });
}

export async function pairing(req, res) {
  const kode = String(req.body?.kodePairing ?? '').trim().toUpperCase();
  if (!kode) {
    return res.status(400).json({ data: null, pesan: 'Kode pairing wajib diisi.' });
  }

  const sb = await Guru.cariSmartboardByKode(kode);
  if (!sb) {
    return res.status(404).json({ data: null, pesan: 'Kode pairing tidak ditemukan.' });
  }

  await Guru.catatAktifSmartboard(sb.id);
  const token = jwt.sign(
    { id: sb.guru_id, email: sb.email, peran: 'guru' },
    SECRET(),
    { expiresIn: '12h' }
  );

  return res.json({
    data: {
      token,
      smartboard: sb.nama_smartboard,
      guru: {
        id: sb.guru_id,
        nama: sb.nama,
        inisial: sb.nama.slice(0, 2).toUpperCase(),
        email: sb.email,
        mapel: sb.mapel,
        sekolah: sb.sekolah,
      },
    },
    pesan: 'Smartboard terhubung.',
  });
}

export async function ubahProfil(req, res) {
  const { nama, email, mapel, sekolah } = req.body ?? {};
  if (!String(nama ?? '').trim()) {
    return res.status(400).json({ data: null, pesan: 'Nama guru wajib diisi.' });
  }
  const emailBersih = email ? String(email).trim().toLowerCase() : undefined;
  const hasil = await Guru.ubahProfil(req.guru.id, {
    nama: String(nama).trim(),
    email: emailBersih,
    mapel: mapel ? String(mapel).trim() : undefined,
    sekolah: sekolah ? String(sekolah).trim() : undefined,
  });
  if (!hasil) {
    return res.status(404).json({ data: null, pesan: 'Akun guru tidak ditemukan.' });
  }
  return res.json({
    data: {
      id: hasil.id,
      nama: hasil.nama,
      inisial: hasil.nama.slice(0, 2).toUpperCase(),
      email: hasil.email,
      mapel: hasil.mapel,
      sekolah: hasil.sekolah,
    },
    pesan: 'Profil guru diperbarui.',
  });
}

export async function ambilSmartboard(req, res) {
  const daftar = await Guru.ambilSmartboardByGuru(req.guru.id);
  return res.json({ data: daftar, pesan: 'Daftar smartboard berhasil diambil.' });
}

export async function tambahSmartboard(req, res) {
  const nama = String(req.body?.nama ?? '').trim() || 'Smartboard Lab Informatika';
  const baru = await Guru.buatSmartboard({ guruId: req.guru.id, nama });
  return res.status(201).json({ data: baru, pesan: 'Kode pairing smartboard dibuat.' });
}

export async function hapusSmartboard(req, res) {
  const terhapus = await Guru.hapusSmartboard(req.params.id, req.guru.id);
  if (!terhapus) {
    return res.status(404).json({ data: null, pesan: 'Perangkat smartboard tidak ditemukan.' });
  }
  return res.json({ data: null, pesan: 'Smartboard diputuskan.' });
}

export async function pairingAktif(_req, res) {
  const sb = await Guru.ambilSmartboardAktifPublik();
  if (!sb) {
    return res.status(404).json({ data: null, pesan: 'Belum ada perangkat smartboard terdaftar.' });
  }
  return res.json({ data: sb, pesan: 'Kode pairing aktif berhasil diambil.' });
}
