/* global process */
import jwt from 'jsonwebtoken';
import * as Siswa from '../models/siswa.model.js';
import * as Mobile from '../models/mobile.model.js';
import { EVENTS } from '../realtime/events.js';
import {
  hitungProgressJawaban,
  siarkanKeRoom,
  siarkanSyncBySesiId,
} from '../realtime/hub.js';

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
  const kodeRoom = String(req.body?.kodeRoom ?? req.body?.kode_room ?? '').replace(/\D/g, '');
  if (kodeRoom.length !== 6) {
    return res.status(400).json({ data: null, pesan: 'Kode room harus 6 digit.' });
  }
  const hasil = await Mobile.gabungSesi(req.siswa.id, req.siswa.kelasId, kodeRoom);
  if (hasil.error) {
    return res.status(hasil.status).json({ data: null, pesan: hasil.error });
  }
  siarkanKeRoom(kodeRoom, EVENTS.ROOM_PLAYER_JOINED, {
    nama: req.siswa.nama,
    tim: hasil.tim,
  });
  siarkanKeRoom(kodeRoom, 'room:sync', { sesiId: hasil.sesi.id, waktu: Date.now() });
  return res.json({ data: hasil, pesan: 'Berhasil bergabung ke sesi.' });
}

export async function stateSesi(req, res) {
  const hasil = await Mobile.ambilStateSesiSiswa(Number(req.params.sesiId), req.siswa.id);
  if (hasil?.error) {
    return res.status(hasil.status || 400).json({ data: null, pesan: hasil.error });
  }
  return res.json({ data: hasil, pesan: 'Status sesi siswa berhasil diambil.' });
}

export async function jawabSesi(req, res) {
  const { soalId, opsiId, isian, waktuMs } = req.body ?? {};
  if (!soalId) {
    return res.status(400).json({ data: null, pesan: 'soalId wajib diisi.' });
  }
  const hasil = await Mobile.jawabSesi(Number(req.params.sesiId), req.siswa.id, {
    soalId: Number(soalId),
    opsiId,
    isian,
    waktuMs,
  });
  if (hasil?.error) {
    return res.status(hasil.status || 400).json({ data: null, pesan: hasil.error });
  }
  const progress = await hitungProgressJawaban(req.params.sesiId, soalId);
  await siarkanSyncBySesiId(req.params.sesiId, EVENTS.ANSWER_COUNT, progress);
  return res.json({ data: hasil, pesan: 'Jawaban sesi dicatat.' });
}

export async function pilihPetakSawah(req, res) {
  const { baris, kolom } = req.body ?? {};
  if (baris === undefined || kolom === undefined) {
    return res.status(400).json({ data: null, pesan: 'baris dan kolom wajib diisi.' });
  }
  const hasil = await Mobile.pilihPetakSawahSiswa(Number(req.params.sesiId), req.siswa.id, {
    baris,
    kolom,
  });
  if (hasil?.error) {
    return res.status(hasil.status || 400).json({ data: null, pesan: hasil.error });
  }
  await siarkanSyncBySesiId(req.params.sesiId, EVENTS.SAWAH_UPDATE, {
    petak: hasil.papan,
    timGiliran: hasil.state?.timGiliran,
  });
  return res.json({ data: hasil, pesan: 'Petak dipilih untuk diskusi tim.' });
}

export async function voteSawah(req, res) {
  const { huruf } = req.body ?? {};
  if (!huruf) {
    return res.status(400).json({ data: null, pesan: 'Pilihan huruf wajib diisi.' });
  }
  const hasil = await Mobile.voteSawahSiswa(Number(req.params.sesiId), req.siswa.id, { huruf });
  if (hasil?.error) {
    return res.status(hasil.status || 400).json({ data: null, pesan: hasil.error });
  }
  await siarkanSyncBySesiId(req.params.sesiId, EVENTS.SAWAH_UPDATE, {
    suaraPerHuruf: hasil.state?.suaraPerHuruf,
    timGiliran: hasil.state?.timGiliran,
  });
  return res.json({ data: hasil, pesan: 'Suara tim dicatat.' });
}

export async function klaimSawah(req, res) {
  const { baris, kolom, soalId, opsiId, isian, waktuMs } = req.body ?? {};
  if (baris === undefined || kolom === undefined || !soalId) {
    return res.status(400).json({
      data: null,
      pesan: 'Koordinat petak dan soalId wajib diisi.',
    });
  }
  const hasil = await Mobile.klaimPetakSawah(Number(req.params.sesiId), req.siswa.id, {
    baris,
    kolom,
    soalId: Number(soalId),
    opsiId,
    isian,
    waktuMs,
  });
  if (hasil?.error) {
    return res.status(hasil.status || 400).json({ data: null, pesan: hasil.error });
  }
  if (hasil.state?.fase === 'selesai') {
    await siarkanSyncBySesiId(req.params.sesiId, EVENTS.GAME_END, {
      sesiId: Number(req.params.sesiId),
    });
  } else {
    await siarkanSyncBySesiId(req.params.sesiId, EVENTS.SAWAH_UPDATE, {
      petak: hasil.papan,
      timGiliran: hasil.state?.timGiliran,
    });
  }
  return res.json({ data: hasil, pesan: 'Jawaban tim diproses.' });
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
  const periode = String(req.query?.periode ?? 'semua').toLowerCase();
  const periodeValid = ['minggu', 'bulan', 'semua'].includes(periode) ? periode : 'semua';
  const data = await Mobile.ambilPeringkatKelas(req.siswa.kelasId, periodeValid);
  res.json({ data, pesan: 'Peringkat kelas berhasil diambil.' });
}
