import { pool } from '../config/db.js';

let ioAktif = null;

export function setIo(io) {
  ioAktif = io;
}

export function namaRoom(kodeRoom) {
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

export async function hitungProgressJawaban(sesiId, soalId) {
  try {
    const [[pRow]] = await pool.query(
      'SELECT COUNT(*) AS total FROM peserta_sesi WHERE sesi_id = ?',
      [Number(sesiId)]
    );
    const [[jRow]] = await pool.query(
      'SELECT COUNT(DISTINCT siswa_id) AS sudah FROM jawaban WHERE sesi_id = ? AND soal_id = ?',
      [Number(sesiId), Number(soalId)]
    );
    return {
      soalId: Number(soalId),
      sudah: Number(jRow?.sudah) || 0,
      total: Number(pRow?.total) || 0,
    };
  } catch {
    return { soalId: Number(soalId), sudah: 0, total: 0 };
  }
}
