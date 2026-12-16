import { pool } from '../config/db.js';
import {
  ambilAtauBuatState,
  catatSuaraTim,
  hitungSisaDetik,
  jadwalkanAutoTimeoutSawah,
  pilihPetakSawahLive,
  selesaikanGiliranSawah,
  serialisasiState,
} from '../realtime/gameEngine.js';
import {
  ambilTimAktifSesi,
  cekAutoTimeoutSawah,
  petakValidUntukTim,
} from '../realtime/sawahService.js';
import { cekAutoRevealSpeedClash } from '../realtime/speedClashService.js';

async function ambilSoalKuisSiswa(kuisId) {
  const [soalRows] = await pool.query(
    'SELECT id, tipe, teks, bloom, kesulitan, durasi_detik FROM soal WHERE kuis_id = ? ORDER BY id ASC',
    [kuisId]
  );
  const soal = [];
  for (const s of soalRows) {
    const [opsiRows] = await pool.query(
      'SELECT id, huruf, teks FROM opsi WHERE soal_id = ? ORDER BY huruf ASC',
      [s.id]
    );
    soal.push({
      id: s.id,
      tipe: s.tipe,
      teks: s.teks,
      bloom: s.bloom,
      kesulitan: s.kesulitan,
      durasiDetik: s.durasi_detik,
      opsi: s.tipe === 'isian' ? [] : opsiRows,
    });
  }
  return soal;
}

export async function ambilBerandaSiswa(siswaId, kelasId) {
  const [sesiAktif] = await pool.query(
    `SELECT s.id, s.nama, s.template, s.mode, s.kode_room, s.status,
            k.judul AS kuis_judul, g.nama AS nama_guru
     FROM sesi s
     JOIN kuis k ON k.id = s.kuis_id
     JOIN guru g ON g.id = s.guru_id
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

  const soal = await ambilSoalKuisSiswa(sesi.kuis_id);

  const [papanRows] = await pool.query(
    'SELECT baris, kolom, nilai, tim_pemilik AS timPemilik FROM petak_sawah WHERE sesi_id = ? ORDER BY baris, kolom',
    [sesi.id]
  );

  const [psRows] = await pool.query(
    'SELECT poin, tereliminasi FROM peserta_sesi WHERE sesi_id = ? AND siswa_id = ? LIMIT 1',
    [sesi.id, siswaId]
  );

  const timAktif =
    sesi.template === 'rebut_sawah'
      ? await ambilTimAktifSesi(sesi.id, sesi.kelas_id)
      : null;
  const st = ambilAtauBuatState(sesi, soal, timAktif);

  return {
    sesi,
    tim,
    poinSesi: Number(psRows[0]?.poin) || 0,
    tereliminasi: Boolean(psRows[0]?.tereliminasi),
    state: serialisasiState(st),
    soal,
    papan: papanRows,
  };
}

export async function ambilStateSesiSiswa(sesiId, siswaId) {
  await cekAutoTimeoutSawah(sesiId);
  await cekAutoRevealSpeedClash(sesiId);

  const [sesiRows] = await pool.query(
    `SELECT s.id, s.kelas_id, s.kuis_id, s.nama, s.template, s.mode, s.kode_room, s.status,
            k.judul AS kuis_judul
     FROM sesi s
     JOIN kuis k ON k.id = s.kuis_id
     WHERE s.id = ? LIMIT 1`,
    [sesiId]
  );
  const sesi = sesiRows[0];
  if (!sesi) return { error: 'Sesi tidak ditemukan.', status: 404 };

  const [pesertaRows] = await pool.query(
    `SELECT ps.siswa_id, sw.nama, ps.tim, ps.poin, ps.tereliminasi
     FROM peserta_sesi ps
     JOIN siswa sw ON sw.id = ps.siswa_id
     WHERE ps.sesi_id = ?
     ORDER BY ps.poin DESC, ps.id ASC`,
    [sesiId]
  );
  const idxSaya = pesertaRows.findIndex((p) => p.siswa_id === siswaId);
  if (idxSaya < 0) {
    return { error: 'Siswa belum bergabung ke sesi ini.', status: 403 };
  }
  const saya = pesertaRows[idxSaya];

  const soal = await ambilSoalKuisSiswa(sesi.kuis_id);
  const timAktif =
    sesi.template === 'rebut_sawah'
      ? await ambilTimAktifSesi(sesiId, sesi.kelas_id)
      : null;
  const st = ambilAtauBuatState(sesi, soal, timAktif);
  const state = serialisasiState(st);

  const soalAktif = soal.find((s) => s.id === state.soalAktifId) ?? soal[0] ?? null;

  let jawabanSaya = null;
  if (soalAktif && sesi.template === 'speed_clash') {
    const [jRows] = await pool.query(
      `SELECT j.benar, j.waktu_ms, j.opsi_id, j.isian, s.pembahasan
       FROM jawaban j
       JOIN soal s ON s.id = j.soal_id
       WHERE j.sesi_id = ? AND j.soal_id = ? AND j.siswa_id = ?
       LIMIT 1`,
      [sesiId, soalAktif.id, siswaId]
    );
    if (jRows[0]) {
      const [kunciRows] = await pool.query(
        'SELECT huruf, teks FROM opsi WHERE soal_id = ? AND is_kunci = TRUE LIMIT 1',
        [soalAktif.id]
      );
      const k = kunciRows[0];
      jawabanSaya = {
        benar: Boolean(jRows[0].benar),
        waktuDetik: Math.max(1, Math.round((Number(jRows[0].waktu_ms) || 0) / 1000)),
        kunci: k ? (soalAktif.tipe === 'isian' ? k.teks : `${k.huruf}. ${k.teks}`) : '',
        pembahasan: jRows[0].pembahasan ?? '',
      };
    }
  }

  let kunciTerbukaDetail = null;
  if (soalAktif && (state.kunciTerbuka || state.fase === 'kunci')) {
    const [sDetail] = await pool.query(
      'SELECT pembahasan FROM soal WHERE id = ? LIMIT 1',
      [soalAktif.id]
    );
    const [kRows] = await pool.query(
      'SELECT huruf, teks FROM opsi WHERE soal_id = ? AND is_kunci = TRUE LIMIT 1',
      [soalAktif.id]
    );
    const k = kRows[0];
    kunciTerbukaDetail = {
      kunci: k ? (soalAktif.tipe === 'isian' ? k.teks : `${k.huruf}. ${k.teks}`) : '',
      pembahasan: sDetail[0]?.pembahasan ?? '',
    };
  }

  const [papanRows] =
    sesi.template === 'rebut_sawah'
      ? await pool.query(
          'SELECT baris, kolom, nilai, tim_pemilik AS timPemilik FROM petak_sawah WHERE sesi_id = ? ORDER BY baris, kolom',
          [sesiId]
        )
      : [[]];

  return {
    sesi,
    tim: saya.tim,
    poinSesi: Number(saya.poin) || 0,
    tereliminasi: Boolean(saya.tereliminasi),
    peringkat: idxSaya + 1,
    totalPeserta: pesertaRows.length,
    state,
    soalAktif,
    jawabanSaya,
    kunciTerbukaDetail,
    papan: papanRows,
    peringkatTop5: pesertaRows.slice(0, 5).map((p) => ({
      id: p.siswa_id,
      nama: p.nama,
      tim: p.tim,
      poin: Number(p.poin) || 0,
      tereliminasi: Boolean(p.tereliminasi),
    })),
  };
}

export async function jawabSesi(sesiId, siswaId, { soalId, opsiId, isian, waktuMs }) {
  await cekAutoRevealSpeedClash(sesiId);

  const [sesiRows] = await pool.query(
    'SELECT id, kuis_id, template, mode, status FROM sesi WHERE id = ? LIMIT 1',
    [sesiId]
  );
  const sesi = sesiRows[0];
  if (!sesi) return { error: 'Sesi tidak ditemukan.', status: 404 };
  if (sesi.status === 'selesai' || sesi.status === 'draf') {
    return { error: 'Sesi tidak sedang aktif.', status: 400 };
  }

  const [pesertaRows] = await pool.query(
    'SELECT id, poin, tim, tereliminasi FROM peserta_sesi WHERE sesi_id = ? AND siswa_id = ? LIMIT 1',
    [sesiId, siswaId]
  );
  if (!pesertaRows[0]) {
    return { error: 'Siswa belum bergabung ke sesi ini.', status: 403 };
  }
  const sebelumnyaEliminasi = Boolean(pesertaRows[0].tereliminasi);

  if (sesi.template === 'speed_clash') {
    const soalDaftar = await ambilSoalKuisSiswa(sesi.kuis_id);
    const st = ambilAtauBuatState(sesi, soalDaftar);
    if (st.fase === 'menunggu') {
      return { error: 'Permainan belum dimulai oleh guru.', status: 409 };
    }
    if (st.fase !== 'soal') {
      return { error: 'Waktu menjawab sudah habis atau kunci sudah dibuka.', status: 409 };
    }
    if (st.jeda) {
      return { error: 'Permainan sedang dijeda oleh guru.', status: 409 };
    }
    if (hitungSisaDetik(st) <= 0) {
      await cekAutoRevealSpeedClash(sesiId);
      return { error: 'Waktu menjawab soal ini telah habis.', status: 409 };
    }
    if (st.soalAktifId && Number(soalId) !== Number(st.soalAktifId)) {
      return { error: 'Soal ini sudah tidak aktif.', status: 409 };
    }
  }

  const [soalRows] = await pool.query(
    'SELECT id, tipe, durasi_detik, pembahasan FROM soal WHERE id = ? AND kuis_id = ? LIMIT 1',
    [soalId, sesi.kuis_id]
  );
  const soal = soalRows[0];
  if (!soal) return { error: 'Soal tidak ditemukan pada sesi ini.', status: 404 };

  const [sudahJawab] = await pool.query(
    'SELECT id FROM jawaban WHERE sesi_id = ? AND soal_id = ? AND siswa_id = ? LIMIT 1',
    [sesiId, soalId, siswaId]
  );
  if (sudahJawab[0]) {
    return { error: 'Soal ini sudah kamu jawab pada sesi ini.', status: 409 };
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

  const durasiMs = Math.max(1000, (Number(soal.durasi_detik) || 30) * 1000);
  const waktu = Math.max(0, Math.min(durasiMs, Number(waktuMs) || 0));
  const bonusCepat = Math.round(((durasiMs - waktu) / durasiMs) * 50);

  // Mode Arena: salah = eliminasi, benar saat tereliminasi = revival (+75 poin)
  let statusEliminasiBaru = sebelumnyaEliminasi;
  let revived = false;
  let poinTambahan = 0;

  if (sesi.mode === 'arena') {
    if (sebelumnyaEliminasi) {
      if (benar) {
        statusEliminasiBaru = false;
        revived = true;
        poinTambahan = 75;
      }
    } else if (benar) {
      poinTambahan = 100 + bonusCepat;
    } else {
      statusEliminasiBaru = true;
    }
  } else {
    poinTambahan = benar ? 100 + bonusCepat : 0;
  }

  await pool.query(
    `INSERT INTO jawaban (siswa_id, soal_id, opsi_id, sesi_id, latihan_id, isian, benar, waktu_ms, yakin)
     VALUES (?, ?, ?, ?, NULL, ?, ?, ?, 'cukup')`,
    [
      siswaId,
      soalId,
      soal.tipe === 'isian' ? null : (opsiId ? Number(opsiId) : null),
      sesiId,
      soal.tipe === 'isian' ? String(isian ?? '').trim() : null,
      benar,
      waktu,
    ]
  );

  await pool.query(
    'UPDATE peserta_sesi SET poin = poin + ?, tereliminasi = ? WHERE sesi_id = ? AND siswa_id = ?',
    [poinTambahan, statusEliminasiBaru, sesiId, siswaId]
  );

  if (sesi.template === 'speed_clash') {
    await cekAutoRevealSpeedClash(sesiId, true);
  }

  const [peringkatRows] = await pool.query(
    'SELECT siswa_id, poin FROM peserta_sesi WHERE sesi_id = ? ORDER BY poin DESC, id ASC',
    [sesiId]
  );
  const indeksRank = peringkatRows.findIndex((r) => r.siswa_id === siswaId);
  const totalPoinSesi = Number(peringkatRows[indeksRank]?.poin) || 0;

  return {
    benar,
    poinTambahan,
    totalPoinSesi,
    peringkat: indeksRank >= 0 ? indeksRank + 1 : 1,
    tereliminasi: statusEliminasiBaru,
    revived,
    kunci: kunciTeks,
    pembahasan: soal.pembahasan ?? '',
  };
}

export async function pilihPetakSawahSiswa(sesiId, siswaId, { baris, kolom }) {
  await cekAutoTimeoutSawah(sesiId);

  const [sesiRows] = await pool.query(
    'SELECT id, kelas_id, kuis_id, template, status FROM sesi WHERE id = ? LIMIT 1',
    [sesiId]
  );
  const sesi = sesiRows[0];
  if (!sesi || sesi.template !== 'rebut_sawah') {
    return { error: 'Sesi Rebut Sawah tidak ditemukan.', status: 404 };
  }
  if (sesi.status === 'selesai' || sesi.status === 'draf') {
    return { error: 'Sesi tidak sedang aktif.', status: 400 };
  }

  const [pesertaRows] = await pool.query(
    'SELECT tim FROM peserta_sesi WHERE sesi_id = ? AND siswa_id = ? LIMIT 1',
    [sesiId, siswaId]
  );
  if (!pesertaRows[0]) {
    return { error: 'Siswa belum bergabung ke sesi ini.', status: 403 };
  }
  const tim = pesertaRows[0].tim;

  const timAktif = await ambilTimAktifSesi(sesiId, sesi.kelas_id);
  const soal = await ambilSoalKuisSiswa(sesi.kuis_id);
  const st = ambilAtauBuatState(sesi, soal, timAktif);
  if (st.fase !== 'pilih_petak') {
    return { error: 'Saat ini sedang dalam tahap diskusi petak.', status: 409 };
  }
  if (st.timGiliran !== tim) {
    return { error: `Sekarang bukan giliran Tim ${tim} (sedang giliran Tim ${st.timGiliran}).`, status: 403 };
  }

  const r = Number(baris);
  const c = Number(kolom);
  const [petakRows] = await pool.query(
    'SELECT baris, kolom, nilai, tim_pemilik FROM petak_sawah WHERE sesi_id = ?',
    [sesiId]
  );
  const cekPetak = petakValidUntukTim(petakRows, r, c, tim);
  if (!cekPetak.valid) {
    return { error: cekPetak.pesan, status: cekPetak.status };
  }

  if (sesi.status === 'terjadwal') {
    await pool.query(
      "UPDATE sesi SET status = 'berlangsung', mulai_at = COALESCE(mulai_at, NOW()) WHERE id = ?",
      [sesiId]
    );
  }

  const stBaru = pilihPetakSawahLive(sesi, soal, { baris: r, kolom: c }, timAktif);
  jadwalkanAutoTimeoutSawah(sesiId, stBaru.durasiDetik, cekAutoTimeoutSawah);
  return ambilStateSesiSiswa(sesiId, siswaId);
}

export async function voteSawahSiswa(sesiId, siswaId, { huruf }) {
  await cekAutoTimeoutSawah(sesiId);

  const [sesiRows] = await pool.query(
    'SELECT id, kelas_id, kuis_id, template, status FROM sesi WHERE id = ? LIMIT 1',
    [sesiId]
  );
  const sesi = sesiRows[0];
  if (!sesi || sesi.template !== 'rebut_sawah') {
    return { error: 'Sesi Rebut Sawah tidak ditemukan.', status: 404 };
  }

  const [pesertaRows] = await pool.query(
    'SELECT tim FROM peserta_sesi WHERE sesi_id = ? AND siswa_id = ? LIMIT 1',
    [sesiId, siswaId]
  );
  if (!pesertaRows[0]) {
    return { error: 'Siswa belum bergabung ke sesi ini.', status: 403 };
  }
  const timAktif = await ambilTimAktifSesi(sesiId, sesi.kelas_id);
  const soal = await ambilSoalKuisSiswa(sesi.kuis_id);
  const st = ambilAtauBuatState(sesi, soal, timAktif);
  if (st.timGiliran !== pesertaRows[0].tim) {
    return { error: 'Hanya anggota tim yang sedang mendapat giliran yang dapat memberi suara.', status: 403 };
  }

  const updated = catatSuaraTim(sesi, soal, siswaId, huruf, timAktif);
  if (!updated) {
    return { error: 'Voting hanya tersedia saat diskusi petak berlangsung.', status: 400 };
  }
  return { state: serialisasiState(updated) };
}

export async function klaimPetakSawah(
  sesiId,
  siswaId,
  { baris, kolom, soalId, opsiId, isian, waktuMs }
) {
  await cekAutoTimeoutSawah(sesiId);

  const [sesiRows] = await pool.query(
    'SELECT id, kelas_id, kuis_id, template, status FROM sesi WHERE id = ? LIMIT 1',
    [sesiId]
  );
  const sesi = sesiRows[0];
  if (!sesi || sesi.template !== 'rebut_sawah') {
    return { error: 'Sesi Rebut Sawah tidak ditemukan.', status: 404 };
  }
  if (sesi.status === 'selesai' || sesi.status === 'draf') {
    return { error: 'Sesi tidak sedang aktif.', status: 400 };
  }

  const [pesertaRows] = await pool.query(
    'SELECT id, tim FROM peserta_sesi WHERE sesi_id = ? AND siswa_id = ? LIMIT 1',
    [sesiId, siswaId]
  );
  if (!pesertaRows[0]) {
    return { error: 'Siswa belum bergabung ke sesi ini.', status: 403 };
  }
  const tim = pesertaRows[0].tim;

  const timAktif = await ambilTimAktifSesi(sesiId, sesi.kelas_id);
  const soalList = await ambilSoalKuisSiswa(sesi.kuis_id);
  const st = ambilAtauBuatState(sesi, soalList, timAktif);
  if (st.fase !== 'diskusi' || !st.petakTerpilih) {
    return { error: 'Pilih petak terlebih dahulu sebelum mengirim jawaban tim.', status: 409 };
  }
  if (st.timGiliran !== tim) {
    return { error: `Bukan giliran Tim ${tim} (sedang giliran Tim ${st.timGiliran}).`, status: 403 };
  }

  const r = Number(st.petakTerpilih.baris);
  const c = Number(st.petakTerpilih.kolom);
  if (baris !== undefined && (Number(baris) !== r || Number(kolom) !== c)) {
    return { error: 'Petak yang dikirim tidak sesuai dengan petak diskusi aktif.', status: 409 };
  }
  const [petakRows] = await pool.query(
    'SELECT id, baris, kolom, nilai, tim_pemilik FROM petak_sawah WHERE sesi_id = ?',
    [sesiId]
  );
  const cekPetak = petakValidUntukTim(petakRows, r, c, tim);
  if (!cekPetak.valid) {
    return { error: cekPetak.pesan, status: cekPetak.status };
  }
  const target = cekPetak.target;

  const soalIdAsli = st.petakTerpilih.soalId || Number(soalId);
  const [soalRows] = await pool.query(
    'SELECT id, tipe, pembahasan FROM soal WHERE id = ? AND kuis_id = ? LIMIT 1',
    [soalIdAsli, sesi.kuis_id]
  );
  const soal = soalRows[0];
  if (!soal) return { error: 'Soal tidak ditemukan pada sesi ini.', status: 404 };

  let benar = false;
  let kunciTeks = '';
  if (soal.tipe === 'isian') {
    const [kunciRows] = await pool.query(
      'SELECT teks FROM opsi WHERE soal_id = ? AND is_kunci = TRUE LIMIT 1',
      [soalIdAsli]
    );
    kunciTeks = kunciRows[0]?.teks ?? '';
    benar =
      String(isian ?? '').trim().toLowerCase() === kunciTeks.trim().toLowerCase();
  } else {
    const [opsiRows] = await pool.query(
      'SELECT id, huruf, teks, is_kunci FROM opsi WHERE soal_id = ?',
      [soalIdAsli]
    );
    const dipilih = opsiRows.find((o) => o.id === Number(opsiId));
    const kunci = opsiRows.find((o) => Boolean(o.is_kunci));
    benar = Boolean(dipilih?.is_kunci);
    kunciTeks = kunci ? `${kunci.huruf}. ${kunci.teks}` : '';
  }

  await pool.query(
    `INSERT INTO jawaban (siswa_id, soal_id, opsi_id, sesi_id, latihan_id, isian, benar, waktu_ms, yakin)
     VALUES (?, ?, ?, ?, NULL, ?, ?, ?, 'cukup')`,
    [
      siswaId,
      soalIdAsli,
      soal.tipe === 'isian' ? null : (opsiId ? Number(opsiId) : null),
      sesiId,
      soal.tipe === 'isian' ? String(isian ?? '').trim() : null,
      benar,
      Number(waktuMs) || 0,
    ]
  );

  if (benar) {
    await pool.query(
      'UPDATE petak_sawah SET tim_pemilik = ? WHERE sesi_id = ? AND baris = ? AND kolom = ?',
      [tim, sesiId, r, c]
    );
    await pool.query(
      'UPDATE peserta_sesi SET poin = poin + ? WHERE sesi_id = ? AND tim = ?',
      [target.nilai, sesiId, tim]
    );
  }

  const [papanTerbaru] = await pool.query(
    'SELECT baris, kolom, nilai, tim_pemilik AS timPemilik FROM petak_sawah WHERE sesi_id = ? ORDER BY baris, kolom',
    [sesiId]
  );
  const papanPenuh = papanTerbaru.length > 0 && papanTerbaru.every((p) => Boolean(p.timPemilik));

  const stBaru = selesaikanGiliranSawah(sesi, soalList, {
    benar,
    tim,
    baris: r,
    kolom: c,
    nilai: target.nilai,
    kunci: kunciTeks,
    pembahasan: soal.pembahasan ?? '',
    papanPenuh,
    timAktifInput: timAktif,
  });
  if (stBaru.fase === 'selesai') {
    await pool.query(
      "UPDATE sesi SET status = 'selesai', selesai_at = NOW() WHERE id = ?",
      [sesiId]
    );
  }

  return {
    benar,
    tim,
    nilai: benar ? target.nilai : 0,
    kunci: kunciTeks,
    pembahasan: soal.pembahasan ?? '',
    papan: papanTerbaru,
    state: serialisasiState(stBaru),
  };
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

export async function ambilPeringkatKelas(kelasId, periode = 'semua') {
  const whereSesiPeriode =
    periode === 'minggu'
      ? 'AND COALESCE(s.mulai_at, s.jadwal, s.selesai_at) >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
      : periode === 'bulan'
        ? 'AND COALESCE(s.mulai_at, s.jadwal, s.selesai_at) >= DATE_SUB(NOW(), INTERVAL 30 DAY)'
        : '';
  const whereJawabPeriode =
    periode === 'minggu'
      ? 'AND j.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
      : periode === 'bulan'
        ? 'AND j.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)'
        : '';

  const [siswa] = await pool.query(
    `SELECT sw.id, sw.nama, sw.nis, sw.tim_default AS tim,
            (SELECT COALESCE(SUM(ps.poin), 0)
             FROM peserta_sesi ps
             JOIN sesi s ON s.id = ps.sesi_id
             WHERE ps.siswa_id = sw.id ${whereSesiPeriode}) AS poin,
            (SELECT COALESCE(ROUND(AVG(j.benar) * 100), 0)
             FROM jawaban j
             WHERE j.siswa_id = sw.id ${whereJawabPeriode}) AS akurasi
     FROM siswa sw
     WHERE sw.kelas_id = ?
     ORDER BY poin DESC, akurasi DESC, sw.nama ASC`,
    [kelasId]
  );

  const [tim] = await pool.query(
    `SELECT sw.tim_default AS tim,
            COALESCE(SUM(CASE WHEN s.id IS NOT NULL THEN ps.poin ELSE 0 END), 0) AS poin
     FROM siswa sw
     LEFT JOIN peserta_sesi ps ON ps.siswa_id = sw.id
     LEFT JOIN sesi s ON s.id = ps.sesi_id ${whereSesiPeriode}
     WHERE sw.kelas_id = ?
     GROUP BY sw.tim_default
     ORDER BY poin DESC, sw.tim_default ASC`,
    [kelasId]
  );

  return {
    siswa: siswa.map((r) => ({ ...r, poin: Number(r.poin) || 0, akurasi: Number(r.akurasi) || 0 })),
    tim: tim.map((r) => ({ tim: r.tim, poin: Number(r.poin) || 0 })),
  };
}
