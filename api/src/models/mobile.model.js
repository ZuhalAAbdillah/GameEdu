import { pool } from '../config/db.js';

export async function ambilBerandaSiswa(siswaId, kelasId) {
  const [sesiAktif] = await pool.query(
    `SELECT s.id, s.nama, s.template, s.mode, s.kode_room, s.status, k.judul AS kuis_judul
     FROM sesi s
     JOIN kuis k ON k.id = s.kuis_id
     WHERE s.kelas_id = ? AND s.status IN ('berlangsung', 'terjadwal')
     ORDER BY FIELD(s.status, 'berlangsung', 'terjadwal'), s.id DESC
     LIMIT 1`,
    [kelasId]
  );

  const [statRows] = await pool.query(
    `SELECT (SELECT COALESCE(SUM(ps.poin), 0) FROM peserta_sesi ps WHERE ps.siswa_id = sw.id) AS total_poin,
            (SELECT COALESCE(ROUND(AVG(j.benar) * 100), 0) FROM jawaban j WHERE j.siswa_id = sw.id) AS akurasi,
            (SELECT COUNT(*) FROM latihan l WHERE l.siswa_id = sw.id) AS total_latihan
     FROM siswa sw
     WHERE sw.id = ?
     LIMIT 1`,
    [siswaId]
  );

  const [latihanTerakhir] = await pool.query(
    `SELECT l.id, l.kuis_id, k.judul, l.skor, l.mulai_at, l.selesai_at
     FROM latihan l
     JOIN kuis k ON k.id = l.kuis_id
     WHERE l.siswa_id = ?
     ORDER BY l.id DESC LIMIT 3`,
    [siswaId]
  );

  return {
    sesiAktif: sesiAktif[0] ?? null,
    statistik: {
      totalPoin: Number(statRows[0]?.total_poin) || 0,
      akurasi: Number(statRows[0]?.akurasi) || 0,
      totalLatihan: Number(statRows[0]?.total_latihan) || 0,
    },
    latihanTerakhir,
  };
}

export async function gabungSesi(siswaId, kelasId, kodeRoom) {
  const [sesiRows] = await pool.query(
    `SELECT s.id, s.kelas_id, s.kuis_id, s.nama, s.template, s.mode, s.kode_room, s.status,
            k.judul AS kuis_judul
     FROM sesi s
     JOIN kuis k ON k.id = s.kuis_id
     WHERE s.kode_room = ? LIMIT 1`,
    [kodeRoom]
  );
  const sesi = sesiRows[0];
  if (!sesi) return { error: 'Kode room tidak ditemukan.', status: 404 };
  if (sesi.kelas_id !== kelasId) {
    return { error: 'Sesi ini bukan untuk kelas Anda.', status: 403 };
  }
  if (sesi.status === 'selesai') {
    return { error: 'Sesi game ini sudah selesai.', status: 400 };
  }
  if (sesi.status === 'draf') {
    return { error: 'Sesi game ini belum dibuka oleh guru.', status: 400 };
  }

  const [siswaRows] = await pool.query(
    'SELECT tim_default FROM siswa WHERE id = ? LIMIT 1',
    [siswaId]
  );
  const tim = siswaRows[0]?.tim_default ?? 'A';

  await pool.query(
    `INSERT INTO peserta_sesi (sesi_id, siswa_id, tim, poin)
     VALUES (?, ?, ?, 0)
     ON DUPLICATE KEY UPDATE tim = VALUES(tim)`,
    [sesi.id, siswaId, tim]
  );

  const [soalRows] = await pool.query(
    'SELECT id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan FROM soal WHERE kuis_id = ? ORDER BY id ASC',
    [sesi.kuis_id]
  );
  const soal = [];
  for (const s of soalRows) {
    const [opsiRows] = await pool.query(
      'SELECT id, huruf, teks, is_kunci FROM opsi WHERE soal_id = ? ORDER BY huruf ASC',
      [s.id]
    );
    soal.push({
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

  const [papanRows] = await pool.query(
    'SELECT baris, kolom, nilai, tim_pemilik AS timPemilik FROM petak_sawah WHERE sesi_id = ? ORDER BY baris, kolom',
    [sesi.id]
  );

  return { sesi, tim, soal, papan: papanRows };
}

export async function ambilDaftarLatihan(kelasId) {
  const [rows] = await pool.query(
    `SELECT k.id, k.judul, k.mapel, k.bab, k.kelas_sasaran,
            (SELECT COUNT(*) FROM soal s WHERE s.kuis_id = k.id) AS jumlah_soal
     FROM kuis k
     JOIN kelas kl ON kl.guru_id = k.guru_id
     WHERE kl.id = ? AND k.status = 'siap'
     ORDER BY k.id DESC`,
    [kelasId]
  );
  return rows;
}

export async function mulaiLatihan(siswaId, kelasId, kuisId) {
  const [cekKuis] = await pool.query(
    `SELECT k.id, k.judul
     FROM kuis k
     JOIN kelas kl ON kl.guru_id = k.guru_id
     WHERE k.id = ? AND kl.id = ? AND k.status = 'siap'
     LIMIT 1`,
    [kuisId, kelasId]
  );
  if (!cekKuis[0]) return null;

  const [res] = await pool.query(
    'INSERT INTO latihan (siswa_id, kuis_id, skor, mulai_at) VALUES (?, ?, 0, NOW())',
    [siswaId, kuisId]
  );

  const [soalRows] = await pool.query(
    `SELECT id, tipe, teks, bloom, kesulitan, durasi_detik
     FROM soal WHERE kuis_id = ? ORDER BY id ASC`,
    [kuisId]
  );

  const soalTanpaKunci = [];
  for (const s of soalRows) {
    const [opsiRows] = await pool.query(
      'SELECT id, huruf, teks FROM opsi WHERE soal_id = ? ORDER BY huruf ASC',
      [s.id]
    );
    soalTanpaKunci.push({
      id: s.id,
      tipe: s.tipe,
      teks: s.teks,
      bloom: s.bloom,
      kesulitan: s.kesulitan,
      durasiDetik: s.durasi_detik,
      opsi: s.tipe === 'isian' ? [] : opsiRows,
    });
  }

  return { percobaanId: res.insertId, kuisJudul: cekKuis[0].judul, soal: soalTanpaKunci };
}

export async function jawabLatihan(latihanId, siswaId, { soalId, opsiId, isian, waktuMs, yakin }) {
  const [cekLatihan] = await pool.query(
    'SELECT id, kuis_id FROM latihan WHERE id = ? AND siswa_id = ? LIMIT 1',
    [latihanId, siswaId]
  );
  if (!cekLatihan[0]) return { error: 'Percobaan latihan tidak ditemukan.', status: 404 };

  const [soalRows] = await pool.query(
    'SELECT id, tipe, pembahasan FROM soal WHERE id = ? AND kuis_id = ? LIMIT 1',
    [soalId, cekLatihan[0].kuis_id]
  );
  const soal = soalRows[0];
  if (!soal) return { error: 'Soal tidak ditemukan pada kuis ini.', status: 404 };

  const [sudahAda] = await pool.query(
    'SELECT id FROM jawaban WHERE latihan_id = ? AND soal_id = ? AND siswa_id = ? LIMIT 1',
    [latihanId, soalId, siswaId]
  );
  if (sudahAda[0]) {
    return { error: 'Soal ini sudah dijawab pada percobaan latihan ini.', status: 409 };
  }

  let benar = false;
  let kunciTeks = '';

  if (soal.tipe === 'isian') {
    const [kunciRows] = await pool.query(
      'SELECT teks FROM opsi WHERE soal_id = ? AND is_kunci = TRUE LIMIT 1',
      [soalId]
    );
    kunciTeks = kunciRows[0]?.teks ?? '';
    benar =
      String(isian ?? '').trim().toLowerCase() === kunciTeks.trim().toLowerCase();
  } else {
    const [opsiRows] = await pool.query(
      'SELECT id, huruf, teks, is_kunci FROM opsi WHERE soal_id = ?',
      [soalId]
    );
    const dipilih = opsiRows.find((o) => o.id === Number(opsiId));
    const kunci = opsiRows.find((o) => Boolean(o.is_kunci));
    benar = Boolean(dipilih?.is_kunci);
    kunciTeks = kunci ? `${kunci.huruf}. ${kunci.teks}` : '';
  }

  const yakinValid = ['ragu', 'cukup', 'yakin'].includes(yakin) ? yakin : 'cukup';

  await pool.query(
    `INSERT INTO jawaban (siswa_id, soal_id, opsi_id, sesi_id, latihan_id, isian, benar, waktu_ms, yakin)
     VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?)`,
    [
      siswaId,
      soalId,
      soal.tipe === 'isian' ? null : (opsiId ? Number(opsiId) : null),
      latihanId,
      soal.tipe === 'isian' ? String(isian ?? '').trim() : null,
      benar,
      Number(waktuMs) || 0,
      yakinValid,
    ]
  );

  const [rekap] = await pool.query(
    'SELECT ROUND(AVG(benar) * 100) AS skor FROM jawaban WHERE latihan_id = ?',
    [latihanId]
  );
  await pool.query(
    'UPDATE latihan SET skor = ?, selesai_at = NOW() WHERE id = ?',
    [Number(rekap[0]?.skor) || 0, latihanId]
  );

  return { benar, kunci: kunciTeks, pembahasan: soal.pembahasan ?? '' };
}

export async function hasilLatihan(latihanId, siswaId) {
  const [latRows] = await pool.query(
    `SELECT l.id, l.kuis_id, k.judul AS kuis_judul, l.skor, l.mulai_at, l.selesai_at
     FROM latihan l
     JOIN kuis k ON k.id = l.kuis_id
     WHERE l.id = ? AND l.siswa_id = ? LIMIT 1`,
    [latihanId, siswaId]
  );
  if (!latRows[0]) return null;

  const [bloomRows] = await pool.query(
    `SELECT s.bloom, ROUND(AVG(j.benar) * 100) AS persen_benar, COUNT(*) AS total
     FROM jawaban j
     JOIN soal s ON s.id = j.soal_id
     WHERE j.latihan_id = ?
     GROUP BY s.bloom ORDER BY s.bloom`,
    [latihanId]
  );

  const [salahRows] = await pool.query(
    `SELECT s.id AS soal_id, s.teks, s.bloom, s.pembahasan, j.yakin
     FROM jawaban j
     JOIN soal s ON s.id = j.soal_id
     WHERE j.latihan_id = ? AND j.benar = FALSE`,
    [latihanId]
  );

  const [semuaJawaban] = await pool.query(
    `SELECT j.soal_id AS soalId, j.benar, j.yakin, s.bloom, s.teks, s.pembahasan
     FROM jawaban j
     JOIN soal s ON s.id = j.soal_id
     WHERE j.latihan_id = ?
     ORDER BY j.id ASC`,
    [latihanId]
  );

  return {
    percobaan: latRows[0],
    akurasiPerBloom: bloomRows,
    soalSalah: salahRows,
    daftarJawaban: semuaJawaban.map((j) => ({
      soalId: j.soalId,
      benar: Boolean(j.benar),
      yakin: j.yakin,
      bloom: j.bloom,
      teks: j.teks,
      pembahasan: j.pembahasan ?? '',
    })),
  };
}

export async function ambilPeringkatKelas(kelasId) {
  const [siswa] = await pool.query(
    `SELECT sw.id, sw.nama, sw.nis, sw.tim_default AS tim,
            (SELECT COALESCE(SUM(ps.poin), 0) FROM peserta_sesi ps WHERE ps.siswa_id = sw.id) AS poin,
            (SELECT COALESCE(ROUND(AVG(j.benar) * 100), 0) FROM jawaban j WHERE j.siswa_id = sw.id) AS akurasi
     FROM siswa sw
     WHERE sw.kelas_id = ?
     ORDER BY poin DESC, akurasi DESC`,
    [kelasId]
  );

  const [tim] = await pool.query(
    `SELECT sw.tim_default AS tim, COALESCE(SUM(ps.poin), 0) AS poin
     FROM siswa sw
     LEFT JOIN peserta_sesi ps ON ps.siswa_id = sw.id
     WHERE sw.kelas_id = ?
     GROUP BY sw.tim_default
     ORDER BY poin DESC`,
    [kelasId]
  );

  return { siswa, tim };
}
