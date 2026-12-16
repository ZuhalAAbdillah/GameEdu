import { pool } from '../config/db.js';
import { EVENTS } from './events.js';
import { siarkanKeRoom } from './index.js';
import {
  ambilAtauBuatState,
  bersihkanTimerSpeedClash,
  hitungSisaDetik,
} from './gameEngine.js';

const kunciReveal = new Set();

export async function cekAutoRevealSpeedClash(sesiId, paksaSemuaJawab = false) {
  const id = Number(sesiId);
  if (!id || kunciReveal.has(id)) return false;

  const [sesiRows] = await pool.query(
    'SELECT id, kuis_id, template, kode_room, status FROM sesi WHERE id = ? LIMIT 1',
    [id]
  );
  const sesi = sesiRows[0];
  if (!sesi || sesi.template !== 'speed_clash' || sesi.status === 'selesai') {
    return false;
  }

  const [soalRows] = await pool.query(
    'SELECT id, durasi_detik AS durasiDetik FROM soal WHERE kuis_id = ? ORDER BY id ASC',
    [sesi.kuis_id]
  );
  const st = ambilAtauBuatState(sesi, soalRows);
  if (st.fase !== 'soal' || st.jeda || !st.soalAktifId) return false;

  const waktuHabis = hitungSisaDetik(st) <= 0;
  let semuaSudahJawab = false;

  if (paksaSemuaJawab || !waktuHabis) {
    const [pCount] = await pool.query(
      'SELECT COUNT(*) AS total FROM peserta_sesi WHERE sesi_id = ?',
      [id]
    );
    const totalPeserta = Number(pCount[0]?.total) || 0;
    if (totalPeserta > 0) {
      const [jCount] = await pool.query(
        'SELECT COUNT(DISTINCT siswa_id) AS sudah FROM jawaban WHERE sesi_id = ? AND soal_id = ?',
        [id, st.soalAktifId]
      );
      const sudah = Number(jCount[0]?.sudah) || 0;
      semuaSudahJawab = sudah >= totalPeserta;
    }
  }

  if (!waktuHabis && !semuaSudahJawab) return false;

  kunciReveal.add(id);
  try {
    bersihkanTimerSpeedClash(id);
    st.sisaSaatJeda = waktuHabis ? 0 : hitungSisaDetik(st);
    st.kunciTerbuka = true;
    st.fase = 'kunci';
    st.versi += 1;

    const [pesertaRows] = await pool.query(
      `SELECT ps.siswa_id AS id, sw.nama, ps.tim, ps.poin, ps.tereliminasi
       FROM peserta_sesi ps
       JOIN siswa sw ON sw.id = ps.siswa_id
       WHERE ps.sesi_id = ?
       ORDER BY ps.poin DESC, sw.nama ASC`,
      [id]
    );

    siarkanKeRoom(sesi.kode_room, EVENTS.ANSWER_REVEAL, {
      sesiId: id,
      soalId: st.soalAktifId,
      alasan: semuaSudahJawab ? 'semua_menjawab' : 'waktu_habis',
    });
    siarkanKeRoom(sesi.kode_room, EVENTS.LEADERBOARD_UPDATE, pesertaRows);
    siarkanKeRoom(sesi.kode_room, 'room:sync', {
      sesiId: id,
      aksi: 'auto_reveal',
      waktu: Date.now(),
    });
    return true;
  } finally {
    kunciReveal.delete(id);
  }
}
