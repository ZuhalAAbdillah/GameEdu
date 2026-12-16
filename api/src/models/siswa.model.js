import { pool } from '../config/db.js';

export async function ambilByKelas(kelasId) {
  const [rows] = await pool.query(
    `SELECT id, kelas_id, nama, nis, tim_default, login_terakhir
     FROM siswa WHERE kelas_id = ? ORDER BY id ASC`,
    [kelasId]
  );
  return rows.map((s) => ({
    id: s.id,
    kelasId: s.kelas_id,
    nama: s.nama,
    nis: s.nis,
    timDefault: s.tim_default,
    loginTerakhir: s.login_terakhir,
  }));
}

export async function simpan({ kelasId, nama, nis, timDefault }) {
  const [res] = await pool.query(
    'INSERT INTO siswa (kelas_id, nama, nis, tim_default) VALUES (?, ?, ?, ?)',
    [kelasId, nama, nis, timDefault || 'A']
  );
  const [rows] = await pool.query(
    'SELECT id, kelas_id, nama, nis, tim_default, login_terakhir FROM siswa WHERE id = ? LIMIT 1',
    [res.insertId]
  );
  const s = rows[0];
  return {
    id: s.id,
    kelasId: s.kelas_id,
    nama: s.nama,
    nis: s.nis,
    timDefault: s.tim_default,
    loginTerakhir: s.login_terakhir,
  };
}

export async function ubah(id, guruId, { nama, nis, timDefault }) {
  const [rows] = await pool.query(
    `SELECT s.id, s.kelas_id, s.nama, s.nis, s.tim_default
     FROM siswa s
     JOIN kelas k ON k.id = s.kelas_id
     WHERE s.id = ? AND k.guru_id = ? LIMIT 1`,
    [id, guruId]
  );
  const ada = rows[0];
  if (!ada) return null;

  await pool.query(
    'UPDATE siswa SET nama = ?, nis = ?, tim_default = ? WHERE id = ?',
    [nama ?? ada.nama, nis ?? ada.nis, timDefault ?? ada.tim_default, id]
  );
  const [updated] = await pool.query(
    'SELECT id, kelas_id, nama, nis, tim_default, login_terakhir FROM siswa WHERE id = ? LIMIT 1',
    [id]
  );
  const s = updated[0];
  return {
    id: s.id,
    kelasId: s.kelas_id,
    nama: s.nama,
    nis: s.nis,
    timDefault: s.tim_default,
    loginTerakhir: s.login_terakhir,
  };
}

export async function hapus(id, guruId) {
  const [res] = await pool.query(
    `DELETE s FROM siswa s
     JOIN kelas k ON k.id = s.kelas_id
     WHERE s.id = ? AND k.guru_id = ?`,
    [id, guruId]
  );
  return res.affectedRows > 0;
}

export async function cariByKodeKelasDanNis(kodeKelas, nis) {
  const [rows] = await pool.query(
    `SELECT s.id, s.kelas_id, s.nama, s.nis, s.tim_default,
            k.nama AS nama_kelas, k.kode_gabung AS kode_kelas
     FROM siswa s
     JOIN kelas k ON k.id = s.kelas_id
     WHERE k.kode_gabung = ? AND s.nis = ?
     LIMIT 1`,
    [kodeKelas, nis]
  );
  const s = rows[0];
  if (!s) return null;

  await pool.query('UPDATE siswa SET login_terakhir = NOW() WHERE id = ?', [s.id]);
  return {
    id: s.id,
    kelasId: s.kelas_id,
    nama: s.nama,
    nis: s.nis,
    kelas: s.nama_kelas,
    kelasNama: s.nama_kelas,
    kodeKelas: s.kode_kelas,
    tim: s.tim_default,
    timDefault: s.tim_default,
  };
}
