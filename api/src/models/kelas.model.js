import { pool } from '../config/db.js';

function buatKodeGabung() {
  const huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let acak = '';
  for (let i = 0; i < 3; i++) {
    acak += huruf[Math.floor(Math.random() * huruf.length)];
  }
  return `KLS-${acak}`;
}

export async function ambilSemuaByGuru(guruId) {
  const [kelasRows] = await pool.query(
    'SELECT id, guru_id, nama, tahun_ajaran, kode_gabung FROM kelas WHERE guru_id = ? ORDER BY id ASC',
    [guruId]
  );
  if (kelasRows.length === 0) return [];

  const ids = kelasRows.map((k) => k.id);
  const ph = ids.map(() => '?').join(',');
  const [siswaRows] = await pool.query(
    `SELECT s.id, s.kelas_id, s.nama, s.nis, s.tim_default, s.login_terakhir,
            (SELECT COALESCE(SUM(ps.poin), 0) FROM peserta_sesi ps WHERE ps.siswa_id = s.id) AS poin,
            (SELECT COALESCE(ROUND(AVG(j.benar) * 100), 0) FROM jawaban j WHERE j.siswa_id = s.id) AS akurasi
     FROM siswa s
     WHERE s.kelas_id IN (${ph})
     ORDER BY s.id ASC`,
    ids
  );

  return kelasRows.map((k) => ({
    id: k.id,
    guruId: k.guru_id,
    nama: k.nama,
    tahunAjaran: k.tahun_ajaran,
    kodeGabung: k.kode_gabung,
    siswa: siswaRows
      .filter((s) => s.kelas_id === k.id)
      .map((s) => ({
        id: s.id,
        kelasId: s.kelas_id,
        nama: s.nama,
        nis: s.nis,
        timDefault: s.tim_default,
        poin: Number(s.poin) || 0,
        akurasi: Number(s.akurasi) || 0,
        loginTerakhir: s.login_terakhir,
      })),
  }));
}

export async function cariById(id, guruId) {
  const [rows] = await pool.query(
    'SELECT id, guru_id, nama, tahun_ajaran, kode_gabung FROM kelas WHERE id = ? AND guru_id = ? LIMIT 1',
    [id, guruId]
  );
  const k = rows[0];
  if (!k) return null;
  return {
    id: k.id,
    guruId: k.guru_id,
    nama: k.nama,
    tahunAjaran: k.tahun_ajaran,
    kodeGabung: k.kode_gabung,
  };
}

export async function simpan({ guruId, nama, tahunAjaran }) {
  const kodeGabung = buatKodeGabung();
  const [res] = await pool.query(
    'INSERT INTO kelas (guru_id, nama, tahun_ajaran, kode_gabung) VALUES (?, ?, ?, ?)',
    [guruId, nama, tahunAjaran || '2025/2026', kodeGabung]
  );
  return cariById(res.insertId, guruId);
}

export async function ubah(id, guruId, { nama, tahunAjaran }) {
  const ada = await cariById(id, guruId);
  if (!ada) return null;
  await pool.query(
    'UPDATE kelas SET nama = ?, tahun_ajaran = ? WHERE id = ? AND guru_id = ?',
    [nama ?? ada.nama, tahunAjaran ?? ada.tahunAjaran, id, guruId]
  );
  return cariById(id, guruId);
}

export async function hapus(id, guruId) {
  const [res] = await pool.query(
    'DELETE FROM kelas WHERE id = ? AND guru_id = ?',
    [id, guruId]
  );
  return res.affectedRows > 0;
}
