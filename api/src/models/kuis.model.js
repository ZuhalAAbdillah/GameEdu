import { pool } from '../config/db.js';

function petakanOpsi(rows) {
  return rows.map((o) => ({
    id: o.id,
    huruf: o.huruf,
    teks: o.teks,
    isKunci: Boolean(o.is_kunci),
  }));
}

async function lampirkanSoal(daftarKuis) {
  if (daftarKuis.length === 0) return [];
  const ids = daftarKuis.map((k) => k.id);
  const placeholders = ids.map(() => '?').join(',');

  const [soalRows] = await pool.query(
    `SELECT id, kuis_id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan
     FROM soal WHERE kuis_id IN (${placeholders}) ORDER BY id DESC`,
    ids
  );

  let opsiRows = [];
  if (soalRows.length > 0) {
    const soalIds = soalRows.map((s) => s.id);
    const phSoal = soalIds.map(() => '?').join(',');
    const [oRows] = await pool.query(
      `SELECT id, soal_id, huruf, teks, is_kunci
       FROM opsi WHERE soal_id IN (${phSoal}) ORDER BY huruf ASC`,
      soalIds
    );
    opsiRows = oRows;
  }

  return daftarKuis.map((k) => ({
    id: k.id,
    guruId: k.guru_id,
    judul: k.judul,
    mapel: k.mapel,
    bab: k.bab,
    kelasSasaran: k.kelas_sasaran,
    status: k.status,
    soal: soalRows
      .filter((s) => s.kuis_id === k.id)
      .map((s) => {
        const opsiSoal = petakanOpsi(opsiRows.filter((o) => o.soal_id === s.id));
        const kunciIsian =
          s.tipe === 'isian' ? opsiSoal.find((o) => o.isKunci)?.teks ?? '' : '';
        return {
          id: s.id,
          kuisId: s.kuis_id,
          tipe: s.tipe,
          teks: s.teks,
          bloom: s.bloom,
          kesulitan: s.kesulitan,
          durasiDetik: s.durasi_detik,
          pembahasan: s.pembahasan ?? '',
          kunciIsian,
          opsi: s.tipe === 'isian' ? [] : opsiSoal,
        };
      }),
  }));
}

export async function ambilSemuaByGuru(guruId) {
  const [rows] = await pool.query(
    'SELECT id, guru_id, judul, mapel, bab, kelas_sasaran, status FROM kuis WHERE guru_id = ? ORDER BY id DESC',
    [guruId]
  );
  return lampirkanSoal(rows);
}

export async function cariById(id, guruId) {
  const [rows] = await pool.query(
    'SELECT id, guru_id, judul, mapel, bab, kelas_sasaran, status FROM kuis WHERE id = ? AND guru_id = ? LIMIT 1',
    [id, guruId]
  );
  const hasil = await lampirkanSoal(rows);
  return hasil[0] ?? null;
}

export async function simpan({ guruId, judul, mapel, bab, kelasSasaran, status }) {
  const [res] = await pool.query(
    `INSERT INTO kuis (guru_id, judul, mapel, bab, kelas_sasaran, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [guruId, judul, mapel || 'Informatika', bab, kelasSasaran || 'IF-2024', status || 'draf']
  );
  return cariById(res.insertId, guruId);
}

export async function ubah(id, guruId, { judul, mapel, bab, kelasSasaran, status }) {
  const ada = await cariById(id, guruId);
  if (!ada) return null;
  await pool.query(
    `UPDATE kuis SET judul = ?, mapel = ?, bab = ?, kelas_sasaran = ?, status = ?
     WHERE id = ? AND guru_id = ?`,
    [
      judul ?? ada.judul,
      mapel ?? ada.mapel,
      bab ?? ada.bab,
      kelasSasaran ?? ada.kelasSasaran,
      status ?? ada.status,
      id,
      guruId,
    ]
  );
  return cariById(id, guruId);
}

export async function hapus(id, guruId) {
  const [res] = await pool.query(
    'DELETE FROM kuis WHERE id = ? AND guru_id = ?',
    [id, guruId]
  );
  return res.affectedRows > 0;
}
