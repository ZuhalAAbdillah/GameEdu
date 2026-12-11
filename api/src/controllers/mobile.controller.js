/* global process */
import jwt from 'jsonwebtoken';
import * as Siswa from '../models/siswa.model.js';
import * as Mobile from '../models/mobile.model.js';

const SECRET = () => process.env.JWT_SECRET || 'dolan-dev-secret';

export async function masuk(req, res) {
  const kodeKelas = String(req.body?.kodeKelas ?? '').trim().toUpperCase();
  const nis = String(req.body?.nis ?? '').trim();

  if (!kodeKelas || !nis) {
    return res.status(400).json({ data: null, pesan: 'Kode kelas dan NIS wajib diisi.' });
  }

  const siswa = await Siswa.cariByKodeKelasDanNis(kodeKelas, nis);
  if (!siswa) {
    return res.status(404).json({
      data: null,
      pesan: 'Kode kelas atau NIS tidak ditemukan.',
    });
  }

  const token = jwt.sign(
    { id: siswa.id, kelasId: siswa.kelasId, nis: siswa.nis, nama: siswa.nama, peran: 'siswa' },
    SECRET(),
    { expiresIn: '24h' }
  );

  return res.json({
    data: { token, siswa },
    pesan: 'Berhasil masuk.',
  });
}

export async function beranda(req, res) {
  const data = await Mobile.ambilBerandaSiswa(req.siswa.id, req.siswa.kelasId);
  res.json({ data, pesan: 'Data beranda siswa berhasil diambil.' });
}

export async function gabungSesi(req, res) {
  const kodeRoom = String(req.body?.kodeRoom ?? '').replace(/\D/g, '');
  if (kodeRoom.length !== 6) {
    return res.status(400).json({ data: null, pesan: 'Kode room harus 6 digit.' });
  }
  const hasil = await Mobile.gabungSesi(req.siswa.id, req.siswa.kelasId, kodeRoom);
  if (hasil.error) {
    return res.status(hasil.status).json({ data: null, pesan: hasil.error });
  }
  return res.json({ data: hasil, pesan: 'Berhasil bergabung ke sesi.' });
}

export async function daftarLatihan(req, res) {
  const data = await Mobile.ambilDaftarLatihan(req.siswa.kelasId);
  res.json({ data, pesan: 'Daftar latihan berhasil diambil.' });
}

export async function mulaiLatihan(req, res) {
  const data = await Mobile.mulaiLatihan(
    req.siswa.id,
    req.siswa.kelasId,
    Number(req.params.kuisId)
  );
  if (!data) {
    return res.status(404).json({
      data: null,
      pesan: 'Kuis latihan tidak tersedia atau masih berstatus draf.',
    });
  }
  return res.status(201).json({ data, pesan: 'Percobaan latihan dimulai.' });
}

export async function jawabLatihan(req, res) {
  const { soalId, opsiId, isian, waktuMs, yakin } = req.body ?? {};
  if (!soalId) {
    return res.status(400).json({ data: null, pesan: 'soalId wajib diisi.' });
  }
  const data = await Mobile.jawabLatihan(Number(req.params.id), req.siswa.id, {
    soalId: Number(soalId),
    opsiId,
    isian,
    waktuMs,
    yakin,
  });
  if (data?.error) {
    return res.status(data.status || 400).json({ data: null, pesan: data.error });
  }
  return res.json({ data, pesan: 'Jawaban dicatat.' });
}

export async function hasilLatihan(req, res) {
  const data = await Mobile.hasilLatihan(Number(req.params.id), req.siswa.id);
  if (!data) {
    return res.status(404).json({ data: null, pesan: 'Data percobaan latihan tidak ditemukan.' });
  }
  return res.json({ data, pesan: 'Hasil latihan berhasil diambil.' });
}

export async function peringkat(req, res) {
  const data = await Mobile.ambilPeringkatKelas(req.siswa.kelasId);
  res.json({ data, pesan: 'Peringkat kelas berhasil diambil.' });
}
