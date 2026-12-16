import { pool } from '../config/db.js';
import { EVENTS } from './events.js';
import { siarkanKeRoom } from './index.js';
import {
  ambilAtauBuatState,
  ambilSuaraMayoritas,
  hitungSisaDetik,
  normalisasiTimAktif,
  selesaikanGiliranSawah,
} from './gameEngine.js';

const kunciTimeout = new Set();

export async function ambilTimAktifSesi(sesiId, kelasId, conn = pool) {
  const [psRows] = await conn.query(
    'SELECT DISTINCT tim FROM peserta_sesi WHERE sesi_id = ?',
    [sesiId]
  );
  const [swRows] = kelasId
    ? await conn.query(
        'SELECT DISTINCT tim_default AS tim FROM siswa WHERE kelas_id = ?',
        [kelasId]
      )
    : [[]];

  const gabungan = [
    ...psRows.map((r) => r.tim),
    ...swRows.map((r) => r.tim),
  ];
  return normalisasiTimAktif(gabungan);
}

export function petakValidUntukTim(petakRows, baris, kolom, tim) {
  const r = Number(baris);
  const c = Number(kolom);
  const target = petakRows.find((p) => p.baris === r && p.kolom === c);
  if (!target) return { valid: false, status: 400, pesan: 'Koordinat petak tidak valid.' };
  if (target.tim_pemilik) {
    return { valid: false, status: 409, pesan: 'Petak ini sudah dimiliki tim lain.' };
  }

  const adaTetanggaKosong = petakRows.some(
    (kosong) =>
      !kosong.tim_pemilik &&
      petakRows.some(
        (milik) =>
          milik.tim_pemilik === tim &&
          Math.abs(milik.baris - kosong.baris) + Math.abs(milik.kolom - kosong.kolom) === 1
      )
  );

  if (!adaTetanggaKosong) {
    return { valid: true, target };
  }

  const bersebelahan = petakRows.some(
    (p) =>
      p.tim_pemilik === tim &&
      Math.abs(p.baris - r) + Math.abs(p.kolom - c) === 1
  );
  if (!bersebelahan) {
    return {
      valid: false,
      status: 400,
      pesan: 'Petak harus bersebelahan dengan sawah tim kamu.',
    };
  }
  return { valid: true, target };
}

export async function cekAutoTimeoutSawah(sesiId) {
  const id = Number(sesiId);
  if (!id || kunciTimeout.has(id)) return false;

  const [sesiRows] = await pool.query(
    'SELECT id, kelas_id, kuis_id, template, kode_room, status FROM sesi WHERE id = ? LIMIT 1',
    [id]
  );
  const sesi = sesiRows[0];
  if (!sesi || sesi.template !== 'rebut_sawah' || sesi.status === 'selesai') {
    return false;
  }

  const timAktif = await ambilTimAktifSesi(id, sesi.kelas_id);
  const [soalRows] = await pool.query(
    'SELECT id, tipe, teks, bloom, durasi_detik AS durasiDetik, pembahasan FROM soal WHERE kuis_id = ? ORDER BY id ASC',
    [sesi.kuis_id]
  );
  const st = ambilAtauBuatState(sesi, soalRows, timAktif);

  if (st.fase !== 'diskusi' || !st.petakTerpilih || hitungSisaDetik(st) > 0) {
    return false;
  }

  kunciTimeout.add(id);
  try {
    const target = st.petakTerpilih;
    const tim = st.timGiliran;
    const hurufMayoritas = ambilSuaraMayoritas(st);
    const soal = soalRows.find((s) => s.id === target.soalId);

    let benar = false;
    let kunciTeks = '';
    if (soal) {
      const [opsiRows] = await pool.query(
        'SELECT id, huruf, teks, is_kunci FROM opsi WHERE soal_id = ?',
        [soal.id]
      );
      const kunci = opsiRows.find((o) => Boolean(o.is_kunci));
      kunciTeks = kunci
        ? soal.tipe === 'isian'
          ? kunci.teks
          : `${kunci.huruf}. ${kunci.teks}`
        : '';
      if (hurufMayoritas && soal.tipe !== 'isian') {
        const dipilih = opsiRows.find((o) => o.huruf === hurufMayoritas);
        benar = Boolean(dipilih?.is_kunci);
      }
    }

    if (benar) {
      await pool.query(
        'UPDATE petak_sawah SET tim_pemilik = ? WHERE sesi_id = ? AND baris = ? AND kolom = ?',
        [tim, id, target.baris, target.kolom]
      );
      await pool.query(
        'UPDATE peserta_sesi SET poin = poin + ? WHERE sesi_id = ? AND tim = ?',
        [target.nilai, id, tim]
      );
    }

    const [papanRows] = await pool.query(
      'SELECT baris, kolom, nilai, tim_pemilik AS timPemilik FROM petak_sawah WHERE sesi_id = ? ORDER BY baris, kolom',
      [id]
    );
    const papanPenuh = papanRows.length > 0 && papanRows.every((p) => Boolean(p.timPemilik));

    const stBaru = selesaikanGiliranSawah(sesi, soalRows, {
      benar,
      tim,
      baris: target.baris,
      kolom: target.kolom,
      nilai: target.nilai,
      kunci: kunciTeks,
      pembahasan: soal?.pembahasan ?? '',
      waktuHabis: true,
      papanPenuh,
      timAktifInput: timAktif,
    });

    if (stBaru.fase === 'selesai') {
      await pool.query(
        "UPDATE sesi SET status = 'selesai', selesai_at = NOW() WHERE id = ?",
        [id]
      );
      siarkanKeRoom(sesi.kode_room, EVENTS.GAME_END, { sesiId: id });
    } else {
      siarkanKeRoom(sesi.kode_room, EVENTS.SAWAH_UPDATE, {
        petak: papanRows,
        timGiliran: stBaru.timGiliran,
      });
    }
    siarkanKeRoom(sesi.kode_room, 'room:sync', {
      sesiId: id,
      aksi: 'timeout_sawah',
      waktu: Date.now(),
    });
    return true;
  } finally {
    kunciTimeout.delete(id);
  }
}
