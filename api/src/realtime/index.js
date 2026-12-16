/* global process */
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { EVENTS } from './events.js';
import * as Sesi from '../models/sesi.model.js';
import * as Mobile from '../models/mobile.model.js';

const SECRET = () => process.env.JWT_SECRET || 'dolan-dev-secret';

let ioAktif = null;

function namaRoom(kodeRoom) {
  return `room:${String(kodeRoom ?? '').replace(/\D/g, '')}`;
}

export function siarkanKeRoom(kodeRoom, event, payload = {}) {
  if (!ioAktif || !kodeRoom) return;
  ioAktif.to(namaRoom(kodeRoom)).emit(event, payload);
}

export async function siarkanSyncBySesiId(sesiId, eventTambahan = null, payloadTambahan = null) {
  if (!ioAktif || !sesiId) return;
  try {
    const [rows] = await pool.query(
      'SELECT kode_room FROM sesi WHERE id = ? LIMIT 1',
      [Number(sesiId)]
    );
    const kode = rows[0]?.kode_room;
    if (!kode) return;
    ioAktif.to(namaRoom(kode)).emit('room:sync', {
      sesiId: Number(sesiId),
      kodeRoom: kode,
      waktu: Date.now(),
    });
    if (eventTambahan) {
      ioAktif.to(namaRoom(kode)).emit(eventTambahan, payloadTambahan ?? {});
    }
  } catch {
    // abaikan jika sesi sudah dihapus
  }
}

function verifikasiToken(token) {
  if (!token) return null;
  try {
    return jwt.verify(String(token).replace(/^Bearer\s+/i, ''), SECRET());
  } catch {
    return null;
  }
}

export function pasangRealtime(httpServer) {
  ioAktif = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || '*',
      methods: ['GET', 'POST'],
    },
  });

  ioAktif.on('connection', (socket) => {
    socket.on(EVENTS.ROOM_JOIN, async ({ kodeRoom, token } = {}, ack) => {
      const kode = String(kodeRoom ?? '').replace(/\D/g, '');
      const user = verifikasiToken(token);
      if (kode.length !== 6 || !user) {
        if (typeof ack === 'function') ack({ ok: false, pesan: 'Kode room atau token tidak valid.' });
        return;
      }

      socket.data.kodeRoom = kode;
      socket.data.user = user;
      await socket.join(namaRoom(kode));

      if (user.peran === 'siswa') {
        const hasil = await Mobile.gabungSesi(user.id, user.kelasId, kode);
        if (!hasil?.error) {
          socket.data.sesiId = hasil.sesi.id;
          ioAktif.to(namaRoom(kode)).emit(EVENTS.ROOM_PLAYER_JOINED, {
            nama: user.nama,
            tim: hasil.tim,
          });
          ioAktif.to(namaRoom(kode)).emit('room:sync', {
            sesiId: hasil.sesi.id,
            kodeRoom: kode,
            waktu: Date.now(),
          });
        }
      }
      if (typeof ack === 'function') ack({ ok: true, kodeRoom: kode });
    });

    socket.on(EVENTS.GAME_START, async ({ sesiId } = {}) => {
      const user = socket.data.user;
      if (!user || user.peran !== 'guru' || !sesiId) return;
      const status = await Sesi.prosesAksiHost(sesiId, user.id, { aksi: 'mulai' });
      if (!status) return;
      siarkanKeRoom(status.sesi.kodeRoom, EVENTS.QUESTION_SHOW, {
        nomor: status.state.indeksSoal + 1,
        durasiDetik: status.state.durasiDetik,
      });
      siarkanKeRoom(status.sesi.kodeRoom, 'room:sync', { sesiId, waktu: Date.now() });
    });

    socket.on(EVENTS.ANSWER_SUBMIT, async ({ sesiId, soalId, opsiId, isian, waktuMs } = {}, ack) => {
      const user = socket.data.user;
      const idSesi = Number(sesiId || socket.data.sesiId);
      if (!user || user.peran !== 'siswa' || !idSesi || !soalId) return;
      const hasil = await Mobile.jawabSesi(idSesi, user.id, {
        soalId: Number(soalId),
        opsiId,
        isian,
        waktuMs,
      });
      if (hasil?.error) {
        if (typeof ack === 'function') ack({ ok: false, pesan: hasil.error });
        return;
      }
      socket.emit(EVENTS.ANSWER_RESULT, hasil);
      await siarkanSyncBySesiId(idSesi, EVENTS.ANSWER_COUNT, { soalId: Number(soalId) });
      if (typeof ack === 'function') ack({ ok: true, data: hasil });
    });

    socket.on(EVENTS.ANSWER_REVEAL, async ({ sesiId } = {}) => {
      const user = socket.data.user;
      if (!user || user.peran !== 'guru' || !sesiId) return;
      const status = await Sesi.prosesAksiHost(sesiId, user.id, { aksi: 'buka_jawaban' });
      if (!status) return;
      siarkanKeRoom(status.sesi.kodeRoom, EVENTS.LEADERBOARD_UPDATE, status.peserta);
      siarkanKeRoom(status.sesi.kodeRoom, 'room:sync', { sesiId, waktu: Date.now() });
    });

    socket.on(EVENTS.QUESTION_NEXT, async ({ sesiId } = {}) => {
      const user = socket.data.user;
      if (!user || user.peran !== 'guru' || !sesiId) return;
      const status = await Sesi.prosesAksiHost(sesiId, user.id, { aksi: 'lanjut_soal' });
      if (!status) return;
      if (status.state.fase === 'selesai') {
        siarkanKeRoom(status.sesi.kodeRoom, EVENTS.GAME_END, {
          juara: status.peserta[0]?.nama ?? '-',
          skorAkhir: status.peserta,
        });
      } else {
        siarkanKeRoom(status.sesi.kodeRoom, EVENTS.QUESTION_SHOW, {
          nomor: status.state.indeksSoal + 1,
          durasiDetik: status.state.durasiDetik,
        });
      }
      siarkanKeRoom(status.sesi.kodeRoom, 'room:sync', { sesiId, waktu: Date.now() });
    });

    socket.on(EVENTS.SAWAH_PICK, async ({ sesiId, baris, kolom } = {}, ack) => {
      const user = socket.data.user;
      const idSesi = Number(sesiId || socket.data.sesiId);
      if (!user || user.peran !== 'siswa' || !idSesi) return;
      const hasil = await Mobile.pilihPetakSawahSiswa(idSesi, user.id, { baris, kolom });
      if (hasil?.error) {
        if (typeof ack === 'function') ack({ ok: false, pesan: hasil.error });
        return;
      }
      await siarkanSyncBySesiId(idSesi, EVENTS.SAWAH_UPDATE, {
        petak: hasil.papan,
        timGiliran: hasil.state?.timGiliran,
      });
      if (typeof ack === 'function') ack({ ok: true, data: hasil });
    });

    socket.on(EVENTS.GAME_END, async ({ sesiId } = {}) => {
      const user = socket.data.user;
      if (!user || user.peran !== 'guru' || !sesiId) return;
      const status = await Sesi.prosesAksiHost(sesiId, user.id, { aksi: 'selesai' });
      if (!status) return;
      siarkanKeRoom(status.sesi.kodeRoom, EVENTS.GAME_END, {
        juara: status.peserta[0]?.nama ?? '-',
        skorAkhir: status.peserta,
      });
      siarkanKeRoom(status.sesi.kodeRoom, 'room:sync', { sesiId, waktu: Date.now() });
    });
  });

  return ioAktif;
}
