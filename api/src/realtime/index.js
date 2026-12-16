/* global process */
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { EVENTS } from './events.js';
import {
  hitungProgressJawaban,
  namaRoom,
  setIo,
  siarkanKeRoom,
  siarkanSyncBySesiId,
} from './hub.js';
import * as Sesi from '../models/sesi.model.js';
import * as Mobile from '../models/mobile.model.js';

export { siarkanKeRoom, siarkanSyncBySesiId, hitungProgressJawaban };

const SECRET = () => process.env.JWT_SECRET || 'dolan-dev-secret';

function verifikasiToken(token) {
  if (!token) return null;
  try {
    return jwt.verify(String(token).replace(/^Bearer\s+/i, ''), SECRET());
  } catch {
    return null;
  }
}

async function resolusiOpsiIdDariHuruf(soalId, huruf) {
  if (!soalId || !huruf) return null;
  const h = String(huruf).trim().toUpperCase();
  const [rows] = await pool.query(
    'SELECT id FROM opsi WHERE soal_id = ? AND huruf = ? LIMIT 1',
    [Number(soalId), h]
  );
  return rows[0]?.id ?? null;
}

export function pasangRealtime(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || '*',
      methods: ['GET', 'POST'],
    },
  });
  setIo(io);

  io.on('connection', (socket) => {
    socket.on(EVENTS.ROOM_JOIN, async ({ kodeRoom, token } = {}, ack) => {
      try {
        const kode = String(kodeRoom ?? '').replace(/\D/g, '');
        const user = verifikasiToken(token);
        if (kode.length !== 6 || !user) {
          if (typeof ack === 'function') ack({ ok: false, pesan: 'Kode room atau token tidak valid.' });
          return;
        }

        if (user.peran === 'siswa') {
          const hasil = await Mobile.gabungSesi(user.id, user.kelasId, kode);
          if (hasil?.error) {
            if (typeof ack === 'function') ack({ ok: false, pesan: hasil.error });
            return;
          }
          socket.data.kodeRoom = kode;
          socket.data.user = user;
          socket.data.sesiId = hasil.sesi.id;
          await socket.join(namaRoom(kode));

          io.to(namaRoom(kode)).emit(EVENTS.ROOM_PLAYER_JOINED, {
            nama: user.nama,
            tim: hasil.tim,
          });
          io.to(namaRoom(kode)).emit('room:sync', {
            sesiId: hasil.sesi.id,
            kodeRoom: kode,
            waktu: Date.now(),
          });
          if (typeof ack === 'function') ack({ ok: true, kodeRoom: kode, sesiId: hasil.sesi.id });
          return;
        }

        if (user.peran === 'guru') {
          const [sesiRows] = await pool.query(
            'SELECT id FROM sesi WHERE kode_room = ? AND guru_id = ? LIMIT 1',
            [kode, user.id]
          );
          if (!sesiRows[0]) {
            if (typeof ack === 'function') ack({ ok: false, pesan: 'Room tidak ditemukan atau bukan milik Anda.' });
            return;
          }
          socket.data.kodeRoom = kode;
          socket.data.user = user;
          socket.data.sesiId = sesiRows[0].id;
          await socket.join(namaRoom(kode));
          if (typeof ack === 'function') ack({ ok: true, kodeRoom: kode, sesiId: sesiRows[0].id });
          return;
        }

        if (typeof ack === 'function') ack({ ok: false, pesan: 'Peran pengguna tidak dikenali.' });
      } catch {
        if (typeof ack === 'function') ack({ ok: false, pesan: 'Gagal bergabung ke room realtime.' });
      }
    });

    socket.on(EVENTS.GAME_START, async ({ sesiId } = {}, ack) => {
      try {
        const user = socket.data.user;
        const idSesi = Number(sesiId || socket.data.sesiId);
        if (!user || user.peran !== 'guru' || !idSesi) return;
        const status = await Sesi.prosesAksiHost(idSesi, user.id, { aksi: 'mulai' });
        if (!status) return;
        siarkanKeRoom(status.sesi.kodeRoom, EVENTS.GAME_START, { sesiId: idSesi });
        siarkanKeRoom(status.sesi.kodeRoom, EVENTS.QUESTION_SHOW, {
          nomor: status.state.indeksSoal + 1,
          soalId: status.state.soalAktifId,
          durasiDetik: status.state.durasiDetik,
        });
        siarkanKeRoom(status.sesi.kodeRoom, 'room:sync', { sesiId: idSesi, waktu: Date.now() });
        if (typeof ack === 'function') ack({ ok: true });
      } catch {
        if (typeof ack === 'function') ack({ ok: false, pesan: 'Gagal memulai permainan.' });
      }
    });

    socket.on(
      EVENTS.ANSWER_SUBMIT,
      async ({ sesiId, soalId, opsiId, opsi, isian, waktuMs } = {}, ack) => {
        try {
          const user = socket.data.user;
          const idSesi = Number(sesiId || socket.data.sesiId);
          if (!user || user.peran !== 'siswa' || !idSesi || !soalId) return;

          let idOpsiFinal = opsiId;
          if (!idOpsiFinal && opsi) {
            idOpsiFinal = await resolusiOpsiIdDariHuruf(soalId, opsi);
          }

          const hasil = await Mobile.jawabSesi(idSesi, user.id, {
            soalId: Number(soalId),
            opsiId: idOpsiFinal,
            isian,
            waktuMs,
          });
          if (hasil?.error) {
            if (typeof ack === 'function') ack({ ok: false, pesan: hasil.error });
            return;
          }
          socket.emit(EVENTS.ANSWER_RESULT, hasil);
          const progress = await hitungProgressJawaban(idSesi, soalId);
          await siarkanSyncBySesiId(idSesi, EVENTS.ANSWER_COUNT, progress);
          if (typeof ack === 'function') ack({ ok: true, data: hasil });
        } catch {
          if (typeof ack === 'function') ack({ ok: false, pesan: 'Gagal memproses jawaban.' });
        }
      }
    );

    socket.on(EVENTS.ANSWER_REVEAL, async ({ sesiId } = {}, ack) => {
      try {
        const user = socket.data.user;
        const idSesi = Number(sesiId || socket.data.sesiId);
        if (!user || user.peran !== 'guru' || !idSesi) return;
        const status = await Sesi.prosesAksiHost(idSesi, user.id, { aksi: 'buka_jawaban' });
        if (!status) return;
        siarkanKeRoom(status.sesi.kodeRoom, EVENTS.ANSWER_REVEAL, {
          sesiId: idSesi,
          soalId: status.state.soalAktifId,
        });
        siarkanKeRoom(status.sesi.kodeRoom, EVENTS.LEADERBOARD_UPDATE, status.peserta);
        siarkanKeRoom(status.sesi.kodeRoom, 'room:sync', { sesiId: idSesi, waktu: Date.now() });
        if (typeof ack === 'function') ack({ ok: true });
      } catch {
        if (typeof ack === 'function') ack({ ok: false, pesan: 'Gagal membuka kunci jawaban.' });
      }
    });

    socket.on(EVENTS.QUESTION_NEXT, async ({ sesiId } = {}, ack) => {
      try {
        const user = socket.data.user;
        const idSesi = Number(sesiId || socket.data.sesiId);
        if (!user || user.peran !== 'guru' || !idSesi) return;
        const status = await Sesi.prosesAksiHost(idSesi, user.id, { aksi: 'lanjut_soal' });
        if (!status) return;
        if (status.state.fase === 'selesai') {
          siarkanKeRoom(status.sesi.kodeRoom, EVENTS.GAME_END, {
            juara: status.peserta[0]?.nama ?? '-',
            skorAkhir: status.peserta,
          });
        } else {
          siarkanKeRoom(status.sesi.kodeRoom, EVENTS.QUESTION_SHOW, {
            nomor: status.state.indeksSoal + 1,
            soalId: status.state.soalAktifId,
            durasiDetik: status.state.durasiDetik,
          });
        }
        siarkanKeRoom(status.sesi.kodeRoom, 'room:sync', { sesiId: idSesi, waktu: Date.now() });
        if (typeof ack === 'function') ack({ ok: true });
      } catch {
        if (typeof ack === 'function') ack({ ok: false, pesan: 'Gagal melanjutkan soal.' });
      }
    });

    socket.on(EVENTS.SAWAH_PICK, async ({ sesiId, baris, kolom } = {}, ack) => {
      try {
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
      } catch {
        if (typeof ack === 'function') ack({ ok: false, pesan: 'Gagal memilih petak sawah.' });
      }
    });

    socket.on(EVENTS.GAME_END, async ({ sesiId } = {}, ack) => {
      try {
        const user = socket.data.user;
        const idSesi = Number(sesiId || socket.data.sesiId);
        if (!user || user.peran !== 'guru' || !idSesi) return;
        const status = await Sesi.prosesAksiHost(idSesi, user.id, { aksi: 'selesai' });
        if (!status) return;
        siarkanKeRoom(status.sesi.kodeRoom, EVENTS.GAME_END, {
          juara: status.peserta[0]?.nama ?? '-',
          skorAkhir: status.peserta,
        });
        siarkanKeRoom(status.sesi.kodeRoom, 'room:sync', { sesiId: idSesi, waktu: Date.now() });
        if (typeof ack === 'function') ack({ ok: true });
      } catch {
        if (typeof ack === 'function') ack({ ok: false, pesan: 'Gagal mengakhiri permainan.' });
      }
    });
  });

  return io;
}
