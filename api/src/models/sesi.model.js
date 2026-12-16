import { pool } from '../config/db.js';
import {
  ambilAtauBuatState,
  buatPemilikAwalUntukTim,
  hitungSisaDetik,
  jadwalkanAutoRevealSpeedClash,
  jalankanAksiSawahHost,
  jalankanAksiSpeedClash,
  resetStateSesi,
  serialisasiState,
} from '../realtime/gameEngine.js';
import {
  ambilTimAktifSesi,
  cekAutoTimeoutSawah,
} from '../realtime/sawahService.js';
import { cekAutoRevealSpeedClash } from '../realtime/speedClashService.js';

async function ambilSoalKuis(kuisId) {
  const [soalRows] = await pool.query(
    'SELECT id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan FROM soal WHERE kuis_id = ? ORDER BY id ASC',
    [kuisId]
  );
  const hasil = [];
  for (const s of soalRows) {
    const [opsiRows] = await pool.query(
      'SELECT id, huruf, teks, is_kunci FROM opsi WHERE soal_id = ? ORDER BY huruf ASC',
      [s.id]
    );
    hasil.push({
      id: s.id,
      tipe: s.tipe,
      teks: s.teks,
      bloom: s.bloom,
      kesulitan: s.kesulitan,
      durasiDetik: s.durasi_detik,
      pembahasan: s.pembahasan ?? '',
      opsi: opsiRows.map((o) => ({
        id: o.id,
        huruf: o.huruf,
        teks: o.teks,
        isKunci: Boolean(o.is_kunci),
      })),
    });
  }
  return hasil;
}

function buatKodeRoom() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function nilaiPetak(baris, kolom) {
  if (baris === 2 && kolom === 2) return 500;
  if (baris >= 1 && baris <= 3 && kolom >= 1 && kolom <= 3) return 300;
  if (baris === 2 || kolom === 2) return 200;
  return 100;
}

function petakanSesi(row) {
  return {
    id: row.id,
    guruId: row.guru_id,
    kuisId: row.kuis_id,
    kelasId: row.kelas_id,
    nama: row.nama,
    template: row.template,
    mode: row.mode,
    kodeRoom: row.kode_room,
    status: row.status,
    jadwal: row.jadwal,
    mulaiAt: row.mulai_at,
    selesaiAt: row.selesai_at,
    kuisJudul: row.kuis_judul,
    kelasNama: row.kelas_nama,
    peserta: Number(row.jumlah_peserta) || 0,
  };
}

export async function ambilSemuaByGuru(guruId, status) {
  const syaratStatus = status && status !== 'semua' ? 'AND s.status = ?' : '';
  const params = status && status !== 'semua' ? [guruId, status] : [guruId];

  const [rows] = await pool.query(
    `SELECT s.*, k.judul AS kuis_judul, kl.nama AS kelas_nama,
            (SELECT COUNT(*) FROM peserta_sesi ps WHERE ps.sesi_id = s.id) AS jumlah_peserta
     FROM sesi s
     JOIN kuis k ON k.id = s.kuis_id
     JOIN kelas kl ON kl.id = s.kelas_id
     WHERE s.guru_id = ? ${syaratStatus}
     ORDER BY s.id DESC`,
    params
  );
  return rows.map(petakanSesi);
}

export async function cariById(id, guruId) {
  const [rows] = await pool.query(
    `SELECT s.*, k.judul AS kuis_judul, kl.nama AS kelas_nama,
            (SELECT COUNT(*) FROM peserta_sesi ps WHERE ps.sesi_id = s.id) AS jumlah_peserta
     FROM sesi s
     JOIN kuis k ON k.id = s.kuis_id
     JOIN kelas kl ON kl.id = s.kelas_id
     WHERE s.id = ? AND s.guru_id = ? LIMIT 1`,
    [id, guruId]
  );
  return rows[0] ? petakanSesi(rows[0]) : null;
}

export async function simpan({ guruId, kuisId, kelasId, nama, template, mode, status, jadwal }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [cekKuis] = await conn.query(
      'SELECT id FROM kuis WHERE id = ? AND guru_id = ? LIMIT 1',
      [kuisId, guruId]
    );
    if (!cekKuis[0]) {
      await conn.rollback();
      return { error: 'Kuis tidak ditemukan.', status: 404 };
    }
    const [cekKelas] = await conn.query(
      'SELECT id FROM kelas WHERE id = ? AND guru_id = ? LIMIT 1',
      [kelasId, guruId]
    );
    if (!cekKelas[0]) {
      await conn.rollback();
      return { error: 'Kelas tidak ditemukan.', status: 404 };
    }

    const kodeRoom = buatKodeRoom();
    const tpl = template || 'speed_clash';
    const statusAwal = status || 'terjadwal';
    const mulaiAt = statusAwal === 'berlangsung' ? new Date() : null;

    const [res] = await conn.query(
      `INSERT INTO sesi (guru_id, kuis_id, kelas_id, nama, template, mode, kode_room, status, jadwal, mulai_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        guruId,
        kuisId,
        kelasId,
        nama,
        tpl,
        mode || 'latihan',
        kodeRoom,
        statusAwal,
        jadwal || null,
        mulaiAt,
      ]
    );
    const sesiId = res.insertId;

    if (tpl === 'rebut_sawah') {
      const timAktif = await ambilTimAktifSesi(sesiId, kelasId, conn);
      const pemilikAwal = buatPemilikAwalUntukTim(timAktif);
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          await conn.query(
            `INSERT INTO petak_sawah (sesi_id, baris, kolom, nilai, tim_pemilik)
             VALUES (?, ?, ?, ?, ?)`,
            [sesiId, r, c, nilaiPetak(r, c), pemilikAwal[`${r}-${c}`] ?? null]
          );
        }
      }
    }

    await conn.commit();
    return cariById(sesiId, guruId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function ubah(id, guruId, { nama, kuisId, kelasId, template, status, mode, jadwal }) {
  const ada = await cariById(id, guruId);
  if (!ada) return null;

  if (kuisId && Number(kuisId) !== ada.kuisId) {
    const [cekKuis] = await pool.query(
      'SELECT id FROM kuis WHERE id = ? AND guru_id = ? LIMIT 1',
      [Number(kuisId), guruId]
    );
    if (!cekKuis[0]) return { error: 'Kuis tujuan tidak ditemukan.', status: 404 };
  }
  if (kelasId && Number(kelasId) !== ada.kelasId) {
    const [cekKelas] = await pool.query(
      'SELECT id FROM kelas WHERE id = ? AND guru_id = ? LIMIT 1',
      [Number(kelasId), guruId]
    );
    if (!cekKelas[0]) return { error: 'Kelas tujuan tidak ditemukan.', status: 404 };
  }

  const tplBaru = template ?? ada.template;
  const mulaiAt =
    status === 'berlangsung' && !ada.mulaiAt ? new Date() : ada.mulaiAt;
  const selesaiAt =
    status === 'selesai' && !ada.selesaiAt ? new Date() : ada.selesaiAt;

  await pool.query(
    `UPDATE sesi
     SET nama = ?, kuis_id = ?, kelas_id = ?, template = ?, status = ?, mode = ?, jadwal = ?, mulai_at = ?, selesai_at = ?
     WHERE id = ? AND guru_id = ?`,
    [
      nama ?? ada.nama,
      kuisId ? Number(kuisId) : ada.kuisId,
      kelasId ? Number(kelasId) : ada.kelasId,
      tplBaru,
      status ?? ada.status,
      mode ?? ada.mode,
      jadwal !== undefined ? jadwal : ada.jadwal,
      mulaiAt,
      selesaiAt,
      id,
      guruId,
    ]
  );

  if (tplBaru === 'rebut_sawah') {
    const [cekPetak] = await pool.query(
      'SELECT COUNT(*) AS total FROM petak_sawah WHERE sesi_id = ?',
      [id]
    );
    if (Number(cekPetak[0]?.total) === 0) {
      const timAktif = await ambilTimAktifSesi(id, kelasId ? Number(kelasId) : ada.kelasId);
      const pemilikAwal = buatPemilikAwalUntukTim(timAktif);
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          await pool.query(
            `INSERT INTO petak_sawah (sesi_id, baris, kolom, nilai, tim_pemilik)
             VALUES (?, ?, ?, ?, ?)`,
            [id, r, c, nilaiPetak(r, c), pemilikAwal[`${r}-${c}`] ?? null]
          );
        }
      }
    }
  }

  return cariById(id, guruId);
}

export async function hapus(id, guruId) {
  const [res] = await pool.query(
    'DELETE FROM sesi WHERE id = ? AND guru_id = ?',
    [id, guruId]
  );
  if (res.affectedRows > 0) {
    resetStateSesi(id);
    return true;
  }
  return false;
}

export async function ambilPapanSawah(sesiId, guruId) {
  const ada = await cariById(sesiId, guruId);
  if (!ada) return null;

  let [rows] = await pool.query(
    'SELECT baris, kolom, nilai, tim_pemilik FROM petak_sawah WHERE sesi_id = ? ORDER BY baris ASC, kolom ASC',
    [sesiId]
  );

  if (rows.length === 0) {
    const timAktif = await ambilTimAktifSesi(sesiId, ada.kelasId);
    const pemilikAwal = buatPemilikAwalUntukTim(timAktif);
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        await pool.query(
          `INSERT INTO petak_sawah (sesi_id, baris, kolom, nilai, tim_pemilik)
           VALUES (?, ?, ?, ?, ?)`,
          [sesiId, r, c, nilaiPetak(r, c), pemilikAwal[`${r}-${c}`] ?? null]
        );
      }
    }
    [rows] = await pool.query(
      'SELECT baris, kolom, nilai, tim_pemilik FROM petak_sawah WHERE sesi_id = ? ORDER BY baris ASC, kolom ASC',
      [sesiId]
    );
  }

  return rows.map((p) => ({
    baris: p.baris,
    kolom: p.kolom,
    nilai: p.nilai,
    timPemilik: p.tim_pemilik,
  }));
}

export async function perbaruiPapanSawah(sesiId, guruId, { baris, kolom, timPemilik, reset }) {
  const ada = await cariById(sesiId, guruId);
  if (!ada) return null;

  if (reset) {
    await pool.query('DELETE FROM petak_sawah WHERE sesi_id = ?', [sesiId]);
    return ambilPapanSawah(sesiId, guruId);
  }

  await pool.query(
    'UPDATE petak_sawah SET tim_pemilik = ? WHERE sesi_id = ? AND baris = ? AND kolom = ?',
    [timPemilik || null, sesiId, Number(baris), Number(kolom)]
  );
  return ambilPapanSawah(sesiId, guruId);
}

export async function ambilStatusLive(sesiId, guruId) {
  let ada = await cariById(sesiId, guruId);
  if (!ada) return null;

  if (ada.template === 'rebut_sawah') {
    await cekAutoTimeoutSawah(sesiId);
    ada = (await cariById(sesiId, guruId)) ?? ada;
  } else if (ada.template === 'speed_clash') {
    await cekAutoRevealSpeedClash(sesiId);
    ada = (await cariById(sesiId, guruId)) ?? ada;
  }

  const daftarSoal = await ambilSoalKuis(ada.kuisId);
  const timAktif =
    ada.template === 'rebut_sawah'
      ? await ambilTimAktifSesi(sesiId, ada.kelasId)
      : null;
  const st = ambilAtauBuatState(ada, daftarSoal, timAktif);

  const [pesertaRows] = await pool.query(
    `SELECT ps.siswa_id AS id, sw.nama, sw.nis, ps.tim, ps.poin, ps.tereliminasi
     FROM peserta_sesi ps
     JOIN siswa sw ON sw.id = ps.siswa_id
     WHERE ps.sesi_id = ?
     ORDER BY ps.poin DESC, sw.nama ASC`,
    [sesiId]
  );

  const [jawabRows] = await pool.query(
    `SELECT soal_id AS soalId, COUNT(DISTINCT siswa_id) AS jumlah
     FROM jawaban
     WHERE sesi_id = ?
     GROUP BY soal_id`,
    [sesiId]
  );

  const menjawabPerSoal = {};
  for (const r of jawabRows) {
    menjawabPerSoal[r.soalId] = Number(r.jumlah) || 0;
  }

  const [distRows] = await pool.query(
    `SELECT j.soal_id AS soalId, o.huruf, j.benar, COUNT(*) AS jumlah
     FROM jawaban j
     LEFT JOIN opsi o ON o.id = j.opsi_id
     WHERE j.sesi_id = ?
     GROUP BY j.soal_id, o.huruf, j.benar`,
    [sesiId]
  );
  const distribusiOpsi = {};
  for (const d of distRows) {
    if (!distribusiOpsi[d.soalId]) {
      distribusiOpsi[d.soalId] = { A: 0, B: 0, C: 0, D: 0, benar: 0, salah: 0 };
    }
    const jml = Number(d.jumlah) || 0;
    if (d.huruf && Object.hasOwn(distribusiOpsi[d.soalId], d.huruf)) {
      distribusiOpsi[d.soalId][d.huruf] += jml;
    }
    if (d.benar) distribusiOpsi[d.soalId].benar += jml;
    else distribusiOpsi[d.soalId].salah += jml;
  }

  const papan =
    ada.template === 'rebut_sawah' ? await ambilPapanSawah(sesiId, guruId) : [];

  return {
    sesi: ada,
    state: serialisasiState(st),
    peserta: pesertaRows.map((p) => ({
      id: p.id,
      nama: p.nama,
      nis: p.nis,
      tim: p.tim,
      poin: Number(p.poin) || 0,
      tereliminasi: Boolean(p.tereliminasi),
    })),
    menjawabPerSoal,
    distribusiOpsi,
    papan,
  };
}

export async function prosesAksiHost(sesiId, guruId, payload = {}) {
  const ada = await cariById(sesiId, guruId);
  if (!ada) return null;

  const daftarSoal = await ambilSoalKuis(ada.kuisId);
  const { aksi, baris, kolom } = payload;

  if (aksi === 'ulang') {
    await pool.query('DELETE FROM jawaban WHERE sesi_id = ?', [sesiId]);
    await pool.query(
      'UPDATE peserta_sesi SET poin = 0, tereliminasi = FALSE WHERE sesi_id = ?',
      [sesiId]
    );
    await pool.query(
      "UPDATE sesi SET status = 'berlangsung', mulai_at = NOW(), selesai_at = NULL WHERE id = ? AND guru_id = ?",
      [sesiId, guruId]
    );
    if (ada.template === 'rebut_sawah') {
      await pool.query('DELETE FROM petak_sawah WHERE sesi_id = ?', [sesiId]);
      await ambilPapanSawah(sesiId, guruId);
    }
    resetStateSesi(sesiId);
    const segar = await cariById(sesiId, guruId);
    const timAktif =
      ada.template === 'rebut_sawah'
        ? await ambilTimAktifSesi(sesiId, ada.kelasId)
        : null;
    ambilAtauBuatState(segar, daftarSoal, timAktif);
    return ambilStatusLive(sesiId, guruId);
  }

  if (ada.template === 'rebut_sawah') {
    const timAktif = await ambilTimAktifSesi(sesiId, ada.kelasId);
    const stBaru = jalankanAksiSawahHost(ada, daftarSoal, { aksi, baris, kolom }, timAktif);
    if (stBaru.fase === 'selesai') {
      await pool.query(
        "UPDATE sesi SET status = 'selesai', selesai_at = NOW() WHERE id = ? AND guru_id = ?",
        [sesiId, guruId]
      );
    }
    return ambilStatusLive(sesiId, guruId);
  }

  const stBaru = jalankanAksiSpeedClash(ada, daftarSoal, { aksi });
  if (aksi === 'mulai') {
    await pool.query(
      "UPDATE sesi SET status = 'berlangsung', mulai_at = COALESCE(mulai_at, NOW()) WHERE id = ? AND guru_id = ?",
      [sesiId, guruId]
    );
  } else if (stBaru.fase === 'selesai') {
    await pool.query(
      "UPDATE sesi SET status = 'selesai', selesai_at = COALESCE(selesai_at, NOW()) WHERE id = ? AND guru_id = ?",
      [sesiId, guruId]
    );
  }
  if (stBaru.fase === 'soal' && !stBaru.jeda) {
    jadwalkanAutoRevealSpeedClash(sesiId, hitungSisaDetik(stBaru), cekAutoRevealSpeedClash);
  }
  return ambilStatusLive(sesiId, guruId);
}

export async function tambahPoinPeserta(sesiId, guruId, { siswaId, tambahan }) {
  const ada = await cariById(sesiId, guruId);
  if (!ada) return null;

  const [swRows] = await pool.query(
    'SELECT id, tim_default FROM siswa WHERE id = ? AND kelas_id = ? LIMIT 1',
    [Number(siswaId), ada.kelasId]
  );
  if (!swRows[0]) return { error: 'Siswa tidak terdaftar pada kelas sesi ini.', status: 404 };

  const poinTambah = Number(tambahan) || 100;
  await pool.query(
    `INSERT INTO peserta_sesi (sesi_id, siswa_id, tim, poin)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE poin = poin + VALUES(poin)`,
    [sesiId, Number(siswaId), swRows[0].tim_default || 'A', poinTambah]
  );

  return ambilStatusLive(sesiId, guruId);
}
