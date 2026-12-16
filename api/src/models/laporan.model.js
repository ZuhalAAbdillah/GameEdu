import { pool } from '../config/db.js';

export async function ambilLaporanKelas(guruId, kelasId, { kuisId, periode } = {}) {
  const [daftarKelas] = await pool.query(
    'SELECT id, nama, tahun_ajaran, kode_gabung FROM kelas WHERE guru_id = ? ORDER BY id ASC',
    [guruId]
  );

  const filterKelas = Number(kelasId) > 0;
  const filterKuis = Number(kuisId) > 0;
  const whereKelas = filterKelas ? 'AND sw.kelas_id = ?' : '';
  const whereKuis = filterKuis ? 'AND s.kuis_id = ?' : '';
  const wherePeriode =
    periode === 'minggu'
      ? 'AND j.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
      : periode === 'bulan'
        ? 'AND j.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)'
        : '';

  const paramsJawab = [guruId];
  if (filterKelas) paramsJawab.push(Number(kelasId));
  if (filterKuis) paramsJawab.push(Number(kuisId));

  const [bloomRows] = await pool.query(
    `SELECT s.bloom,
            ROUND(AVG(j.benar) * 100) AS persen_benar,
            COUNT(*) AS jumlah_jawaban
     FROM jawaban j
     JOIN soal s   ON s.id = j.soal_id
     JOIN siswa sw ON sw.id = j.siswa_id
     JOIN kelas kl ON kl.id = sw.kelas_id
     WHERE kl.guru_id = ? ${whereKelas} ${whereKuis} ${wherePeriode}
     GROUP BY s.bloom
     ORDER BY s.bloom`,
    paramsJawab
  );

  const paramsSoalCount = [guruId];
  let whereKuisSoal = '';
  if (filterKuis) {
    whereKuisSoal = 'AND s.kuis_id = ?';
    paramsSoalCount.push(Number(kuisId));
  }
  const [soalCountRows] = await pool.query(
    `SELECT s.bloom, COUNT(*) AS jumlah_soal
     FROM soal s
     JOIN kuis k ON k.id = s.kuis_id
     WHERE k.guru_id = ? ${whereKuisSoal}
     GROUP BY s.bloom`,
    paramsSoalCount
  );

  const [miskonsepsiRows] = await pool.query(
    `SELECT s.id, s.bloom, s.teks, s.pembahasan,
            ROUND(AVG(j.benar) * 100) AS persen_benar,
            SUM(CASE WHEN j.benar = FALSE AND j.yakin = 'yakin' THEN 1 ELSE 0 END) AS jumlah_yakin_salah,
            COUNT(*) AS total_dijawab
     FROM jawaban j
     JOIN soal s   ON s.id = j.soal_id
     JOIN siswa sw ON sw.id = j.siswa_id
     JOIN kelas kl ON kl.id = sw.kelas_id
     WHERE kl.guru_id = ? ${whereKelas} ${whereKuis} ${wherePeriode}
     GROUP BY s.id
     HAVING jumlah_yakin_salah > 0 OR persen_benar < 60
     ORDER BY jumlah_yakin_salah DESC, persen_benar ASC`,
    paramsJawab
  );

  const subKuisFilter = filterKuis ? 'AND s2.kuis_id = ?' : '';
  const subPeriodeFilter =
    periode === 'minggu'
      ? 'AND j2.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
      : periode === 'bulan'
        ? 'AND j2.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)'
        : '';

  const subSesiKuis = filterKuis ? 'AND se.kuis_id = ?' : '';
  const subSesiPeriode =
    periode === 'minggu'
      ? 'AND COALESCE(se.mulai_at, se.jadwal, se.selesai_at) >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
      : periode === 'bulan'
        ? 'AND COALESCE(se.mulai_at, se.jadwal, se.selesai_at) >= DATE_SUB(NOW(), INTERVAL 30 DAY)'
        : '';

  const paramsSiswa = [];
  if (filterKuis) paramsSiswa.push(Number(kuisId));
  if (filterKuis) paramsSiswa.push(Number(kuisId));
  if (filterKuis) paramsSiswa.push(Number(kuisId));
  paramsSiswa.push(guruId);
  if (filterKelas) paramsSiswa.push(Number(kelasId));

  const [siswaRows] = await pool.query(
    `SELECT sw.id, sw.nama, sw.nis, sw.tim_default, sw.login_terakhir,
            (SELECT COALESCE(SUM(ps.poin), 0)
             FROM peserta_sesi ps
             JOIN sesi se ON se.id = ps.sesi_id
             WHERE ps.siswa_id = sw.id ${subSesiKuis} ${subSesiPeriode}) AS poin,
            (SELECT COALESCE(ROUND(AVG(j2.benar) * 100), 0)
             FROM jawaban j2
             JOIN soal s2 ON s2.id = j2.soal_id
             WHERE j2.siswa_id = sw.id ${subKuisFilter} ${subPeriodeFilter}) AS akurasi,
            (SELECT COUNT(*)
             FROM jawaban j2
             JOIN soal s2 ON s2.id = j2.soal_id
             WHERE j2.siswa_id = sw.id ${subKuisFilter} ${subPeriodeFilter}) AS total_jawaban
     FROM siswa sw
     JOIN kelas kl ON kl.id = sw.kelas_id
     WHERE kl.guru_id = ? ${whereKelas}
     ORDER BY poin DESC, akurasi DESC`,
    paramsSiswa
  );

  const paramsSesi = [guruId];
  let whereSesi = '';
  if (filterKelas) {
    whereSesi += ' AND kelas_id = ?';
    paramsSesi.push(Number(kelasId));
  }
  if (filterKuis) {
    whereSesi += ' AND kuis_id = ?';
    paramsSesi.push(Number(kuisId));
  }
  if (periode === 'minggu') {
    whereSesi += ' AND COALESCE(mulai_at, jadwal) >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
  } else if (periode === 'bulan') {
    whereSesi += ' AND COALESCE(mulai_at, jadwal) >= DATE_SUB(NOW(), INTERVAL 30 DAY)';
  }

  const [sesiRows] = await pool.query(
    `SELECT id, nama, template, mode, kode_room, status, jadwal
     FROM sesi
     WHERE guru_id = ? ${whereSesi}
     ORDER BY id DESC`,
    paramsSesi
  );

  const levelSemua = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'];
  const distribusiBloom = levelSemua.map((kode) => {
    const cocok = bloomRows.find((b) => b.bloom === kode);
    const jml = soalCountRows.find((c) => c.bloom === kode);
    return {
      kode,
      jumlahSoal: Number(jml?.jumlah_soal) || 0,
      jumlahJawaban: Number(cocok?.jumlah_jawaban) || 0,
      persenBenar: Number(cocok?.persen_benar) || 0,
    };
  });

  const peringkat = siswaRows.map((s) => ({
    id: s.id,
    nama: s.nama,
    nis: s.nis,
    timDefault: s.tim_default,
    poin: Number(s.poin) || 0,
    akurasi: Number(s.akurasi) || 0,
    totalJawaban: Number(s.total_jawaban) || 0,
    aktif: Boolean(s.login_terakhir) || Number(s.total_jawaban) > 0,
  }));

  const siswaAktif = peringkat.filter((s) => s.aktif).length;
  const persenPartisipasi =
    peringkat.length === 0 ? 0 : Math.round((siswaAktif / peringkat.length) * 100);

  const siswaBerjawab = peringkat.filter((s) => s.totalJawaban > 0);
  const rataAkurasi =
    siswaBerjawab.length === 0
      ? 0
      : Math.round(
        siswaBerjawab.reduce((acc, s) => acc + s.akurasi, 0) / siswaBerjawab.length
      );

  return {
    daftarKelas: daftarKelas.map((k) => ({
      id: k.id,
      nama: k.nama,
      tahunAjaran: k.tahun_ajaran,
      kodeGabung: k.kode_gabung,
    })),
    totalSiswa: peringkat.length,
    siswaAktif,
    persenPartisipasi,
    totalSesi: sesiRows.length,
    sesiSelesai: sesiRows.filter((s) => s.status === 'selesai').length,
    rataAkurasi,
    distribusiBloom,
    miskonsepsi: miskonsepsiRows.map((m) => ({
      soal: {
        id: m.id,
        bloom: m.bloom,
        teks: m.teks,
        pembahasan: m.pembahasan ?? '',
      },
      persenBenar: Number(m.persen_benar) || 0,
      jumlahYakinSalah: Number(m.jumlah_yakin_salah) || 0,
    })),
    peringkat,
    riwayatSesi: sesiRows,
  };
}
