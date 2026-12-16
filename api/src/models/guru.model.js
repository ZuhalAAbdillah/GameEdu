import { pool } from '../config/db.js';

function buatKodePairingAcak() {
  const huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const acak = (n) =>
    Array.from({ length: n }, () => huruf[Math.floor(Math.random() * huruf.length)]).join('');
  return `${acak(3)}-${acak(3)}`;
}

export async function cariByEmail(email) {
  const [rows] = await pool.query(
    'SELECT id, nama, email, password_hash, mapel, sekolah, created_at FROM guru WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] ?? null;
}

export async function cariById(id) {
  const [rows] = await pool.query(
    'SELECT id, nama, email, mapel, sekolah, created_at FROM guru WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] ?? null;
}

export async function ubahProfil(id, { nama, email, mapel, sekolah }) {
  const lama = await cariById(id);
  if (!lama) return null;
  await pool.query(
    'UPDATE guru SET nama = ?, email = ?, mapel = ?, sekolah = ? WHERE id = ?',
    [
      nama ?? lama.nama,
      email ?? lama.email,
      mapel ?? lama.mapel,
      sekolah ?? lama.sekolah,
      id,
    ]
  );
  return cariById(id);
}

export async function ambilSmartboardByGuru(guruId) {
  const [rows] = await pool.query(
    `SELECT id, guru_id, nama, kode_pairing, terakhir_aktif
     FROM smartboard WHERE guru_id = ? ORDER BY id DESC`,
    [guruId]
  );
  return rows.map((r) => ({
    id: r.id,
    guruId: r.guru_id,
    nama: r.nama,
    kodePairing: r.kode_pairing,
    terakhirAktif: r.terakhir_aktif,
  }));
}

export async function buatSmartboard({ guruId, nama }) {
  const kode = buatKodePairingAcak();
  const [res] = await pool.query(
    `INSERT INTO smartboard (guru_id, nama, kode_pairing, terakhir_aktif)
     VALUES (?, ?, ?, NOW())`,
    [guruId, nama, kode]
  );
  const [rows] = await pool.query(
    'SELECT id, guru_id, nama, kode_pairing, terakhir_aktif FROM smartboard WHERE id = ? LIMIT 1',
    [res.insertId]
  );
  const r = rows[0];
  return {
    id: r.id,
    guruId: r.guru_id,
    nama: r.nama,
    kodePairing: r.kode_pairing,
    terakhirAktif: r.terakhir_aktif,
  };
}

export async function hapusSmartboard(id, guruId) {
  const [res] = await pool.query(
    'DELETE FROM smartboard WHERE id = ? AND guru_id = ?',
    [id, guruId]
  );
  return res.affectedRows > 0;
}

export async function cariSmartboardByKode(kodePairing) {
  const [rows] = await pool.query(
    `SELECT sb.id, sb.guru_id, sb.nama AS nama_smartboard, sb.kode_pairing,
            g.nama, g.email, g.mapel, g.sekolah
     FROM smartboard sb
     JOIN guru g ON g.id = sb.guru_id
     WHERE sb.kode_pairing = ? LIMIT 1`,
    [kodePairing]
  );
  return rows[0] ?? null;
}

export async function catatAktifSmartboard(smartboardId) {
  await pool.query(
    'UPDATE smartboard SET terakhir_aktif = NOW() WHERE id = ?',
    [smartboardId]
  );
}

export async function ambilSmartboardAktifPublik() {
  const [rows] = await pool.query(
    `SELECT id, nama, kode_pairing, terakhir_aktif
     FROM smartboard
     ORDER BY terakhir_aktif DESC, id ASC
     LIMIT 1`
  );
  if (!rows[0]) return null;
  return {
    id: rows[0].id,
    nama: rows[0].nama,
    kodePairing: rows[0].kode_pairing,
    terakhirAktif: rows[0].terakhir_aktif,
  };
}
