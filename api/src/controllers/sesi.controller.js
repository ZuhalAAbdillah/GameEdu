import * as Sesi from '../models/sesi.model.js';
import { EVENTS } from '../realtime/events.js';
import { siarkanKeRoom, siarkanSyncBySesiId } from '../realtime/hub.js';

const TEMPLATE_VALID = ['speed_clash', 'rebut_sawah'];
const MODE_VALID = ['latihan', 'arena'];
const STATUS_VALID = ['draf', 'terjadwal', 'berlangsung', 'selesai'];

export async function ambilDaftar(req, res) {
  const data = await Sesi.ambilSemuaByGuru(req.guru.id, req.query.status);
  res.json({ data, pesan: 'Daftar sesi berhasil diambil.' });
}

export async function buat(req, res) {
  const {
    kuisId,
    kelasId,
    nama,
    template = 'speed_clash',
    mode = 'latihan',
    status = 'terjadwal',
    jadwal,
  } = req.body ?? {};
  if (!kuisId || !kelasId || !String(nama ?? '').trim()) {
    return res.status(400).json({
      data: null,
      pesan: 'Kuis, kelas, dan nama sesi wajib diisi.',
    });
  }
  if (!TEMPLATE_VALID.includes(template)) {
    return res.status(400).json({ data: null, pesan: 'Template game tidak valid.' });
  }
  if (!MODE_VALID.includes(mode)) {
    return res.status(400).json({ data: null, pesan: 'Mode permainan harus latihan atau arena.' });
  }
  if (!STATUS_VALID.includes(status)) {
    return res.status(400).json({ data: null, pesan: 'Status sesi tidak valid.' });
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
  if (sesi?.error) {
    return res.status(sesi.status || 400).json({ data: null, pesan: sesi.error });
  }
  return res.status(201).json({ data: sesi, pesan: 'Sesi game dibuat.' });
}

export async function ubah(req, res) {
  const body = req.body ?? {};
  if (body.template && !TEMPLATE_VALID.includes(body.template)) {
    return res.status(400).json({ data: null, pesan: 'Template game tidak valid.' });
  }
  if (body.mode && !MODE_VALID.includes(body.mode)) {
    return res.status(400).json({ data: null, pesan: 'Mode permainan harus latihan atau arena.' });
  }
  if (body.status && !STATUS_VALID.includes(body.status)) {
    return res.status(400).json({ data: null, pesan: 'Status sesi tidak valid.' });
  }

  const sesi = await Sesi.ubah(req.params.id, req.guru.id, body);
  if (!sesi) {
    return res.status(404).json({ data: null, pesan: 'Sesi tidak ditemukan.' });
  }
  if (sesi.error) {
    return res.status(sesi.status || 400).json({ data: null, pesan: sesi.error });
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
  await siarkanSyncBySesiId(req.params.id, EVENTS.SAWAH_UPDATE, { petak: papan });
  return res.json({ data: papan, pesan: 'Papan sawah diperbarui.' });
}

export async function ambilStatus(req, res) {
  const status = await Sesi.ambilStatusLive(req.params.id, req.guru.id);
  if (!status) {
    return res.status(404).json({ data: null, pesan: 'Sesi tidak ditemukan.' });
  }
  return res.json({ data: status, pesan: 'Status live sesi berhasil diambil.' });
}

export async function aksiHost(req, res) {
  const { aksi } = req.body ?? {};
  if (!aksi) {
    return res.status(400).json({ data: null, pesan: 'Parameter aksi wajib diisi.' });
  }
  const status = await Sesi.prosesAksiHost(req.params.id, req.guru.id, req.body ?? {});
  if (!status) {
    return res.status(404).json({ data: null, pesan: 'Sesi tidak ditemukan.' });
  }
  siarkanKeRoom(status.sesi.kodeRoom, 'room:sync', {
    sesiId: status.sesi.id,
    aksi,
    waktu: Date.now(),
  });
  if (status.state.fase === 'selesai') {
    siarkanKeRoom(status.sesi.kodeRoom, EVENTS.GAME_END, {
      juara: status.peserta[0]?.nama ?? '-',
      skorAkhir: status.peserta,
    });
  } else if (status.sesi.template === 'rebut_sawah') {
    siarkanKeRoom(status.sesi.kodeRoom, EVENTS.SAWAH_UPDATE, {
      petak: status.papan,
      timGiliran: status.state.timGiliran,
    });
  } else if (aksi === 'mulai') {
    siarkanKeRoom(status.sesi.kodeRoom, EVENTS.GAME_START, {
      sesiId: status.sesi.id,
    });
    siarkanKeRoom(status.sesi.kodeRoom, EVENTS.QUESTION_SHOW, {
      nomor: (status.state.indeksSoal ?? 0) + 1,
      soalId: status.state.soalAktifId,
      durasiDetik: status.state.durasiDetik,
    });
  } else if (aksi === 'lanjut_soal') {
    siarkanKeRoom(status.sesi.kodeRoom, EVENTS.QUESTION_SHOW, {
      nomor: (status.state.indeksSoal ?? 0) + 1,
      soalId: status.state.soalAktifId,
      durasiDetik: status.state.durasiDetik,
    });
  } else if (aksi === 'buka_jawaban') {
    siarkanKeRoom(status.sesi.kodeRoom, EVENTS.ANSWER_REVEAL, {
      sesiId: status.sesi.id,
      soalId: status.state.soalAktifId,
    });
    siarkanKeRoom(status.sesi.kodeRoom, EVENTS.LEADERBOARD_UPDATE, status.peserta);
  }
  return res.json({ data: status, pesan: 'Status permainan diperbarui.' });
}

export async function tambahPoin(req, res) {
  const { siswaId, tambahan } = req.body ?? {};
  if (!siswaId) {
    return res.status(400).json({ data: null, pesan: 'siswaId wajib diisi.' });
  }
  const hasil = await Sesi.tambahPoinPeserta(req.params.id, req.guru.id, {
    siswaId,
    tambahan,
  });
  if (!hasil) {
    return res.status(404).json({ data: null, pesan: 'Sesi tidak ditemukan.' });
  }
  if (hasil.error) {
    return res.status(hasil.status || 400).json({ data: null, pesan: hasil.error });
  }
  siarkanKeRoom(hasil.sesi.kodeRoom, EVENTS.LEADERBOARD_UPDATE, hasil.peserta);
  siarkanKeRoom(hasil.sesi.kodeRoom, 'room:sync', { sesiId: hasil.sesi.id, waktu: Date.now() });
  return res.json({ data: hasil, pesan: 'Poin peserta diperbarui.' });
}
