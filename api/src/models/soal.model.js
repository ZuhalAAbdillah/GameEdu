import { pool } from '../config/db.js';

export async function cariById(id) {
  const [soalRows] = await pool.query(
    `SELECT id, kuis_id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan
     FROM soal WHERE id = ? LIMIT 1`,
    [id]
  );
  const s = soalRows[0];
  if (!s) return null;

  const [opsiRows] = await pool.query(
    'SELECT id, huruf, teks, is_kunci FROM opsi WHERE soal_id = ? ORDER BY huruf ASC',
    [id]
  );
  const opsi = opsiRows.map((o) => ({
    id: o.id,
    huruf: o.huruf,
    teks: o.teks,
    isKunci: Boolean(o.is_kunci),
  }));

  return {
    id: s.id,
    kuisId: s.kuis_id,
    tipe: s.tipe,
    teks: s.teks,
    bloom: s.bloom,
    kesulitan: s.kesulitan,
    durasiDetik: s.durasi_detik,
    pembahasan: s.pembahasan ?? '',
    kunciIsian: s.tipe === 'isian' ? opsi.find((o) => o.isKunci)?.teks ?? '' : '',
    opsi: s.tipe === 'isian' ? [] : opsi,
  };
}

export async function simpan({
  kuisId,
  tipe,
  teks,
  bloom,
  kesulitan,
  durasiDetik,
  pembahasan,
  opsi = [],
  kunciIsian = '',
}) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [res] = await conn.query(
      `INSERT INTO soal (kuis_id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        kuisId,
        tipe || 'pilihan_ganda',
        teks,
        bloom || 'C2',
        kesulitan || 'sedang',
        Number(durasiDetik) || 30,
        pembahasan || '',
      ]
    );
    const soalId = res.insertId;

    if (tipe === 'isian') {
      await conn.query(
        'INSERT INTO opsi (soal_id, huruf, teks, is_kunci) VALUES (?, ?, ?, ?)',
        [soalId, 'A', kunciIsian.trim(), true]
      );
    } else {
      for (const o of opsi) {
        await conn.query(
          'INSERT INTO opsi (soal_id, huruf, teks, is_kunci) VALUES (?, ?, ?, ?)',
          [soalId, String(o.huruf ?? '').trim().toUpperCase(), o.teks.trim(), Boolean(o.isKunci ?? o.kunci)]
        );
      }
    }

    await conn.commit();
    return cariById(soalId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function ubah(
  id,
  { kuisId, tipe, teks, bloom, kesulitan, durasiDetik, pembahasan, opsi, kunciIsian }
) {
  const ada = await cariById(id);
  if (!ada) return null;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const tipeFinal = tipe ?? ada.tipe;

    await conn.query(
      `UPDATE soal
       SET kuis_id = ?, tipe = ?, teks = ?, bloom = ?, kesulitan = ?, durasi_detik = ?, pembahasan = ?
       WHERE id = ?`,
      [
        kuisId ?? ada.kuisId,
        tipeFinal,
        teks ?? ada.teks,
        bloom ?? ada.bloom,
        kesulitan ?? ada.kesulitan,
        Number(durasiDetik ?? ada.durasiDetik) || 30,
        pembahasan ?? ada.pembahasan,
        id,
      ]
    );

    if (tipeFinal === 'isian' && kunciIsian !== undefined) {
      await conn.query('DELETE FROM opsi WHERE soal_id = ?', [id]);
      await conn.query(
        'INSERT INTO opsi (soal_id, huruf, teks, is_kunci) VALUES (?, ?, ?, ?)',
        [id, 'A', kunciIsian.trim(), true]
      );
    } else if (Array.isArray(opsi)) {
      await conn.query('DELETE FROM opsi WHERE soal_id = ?', [id]);
      for (const o of opsi) {
        await conn.query(
          'INSERT INTO opsi (soal_id, huruf, teks, is_kunci) VALUES (?, ?, ?, ?)',
          [id, String(o.huruf ?? '').trim().toUpperCase(), o.teks.trim(), Boolean(o.isKunci ?? o.kunci)]
        );
      }
    }

    await conn.commit();
    return cariById(id);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function cekMilikGuru(soalId, guruId) {
  const [rows] = await pool.query(
    `SELECT s.id
     FROM soal s
     JOIN kuis k ON k.id = s.kuis_id
     WHERE s.id = ? AND k.guru_id = ? LIMIT 1`,
    [soalId, guruId]
  );
  return Boolean(rows[0]);
}

export async function cekKuisMilikGuru(kuisId, guruId) {
  const [rows] = await pool.query(
    'SELECT id FROM kuis WHERE id = ? AND guru_id = ? LIMIT 1',
    [kuisId, guruId]
  );
  return Boolean(rows[0]);
}

export async function hapus(id, guruId) {
  const [res] = await pool.query(
    `DELETE s FROM soal s
     JOIN kuis k ON k.id = s.kuis_id
     WHERE s.id = ? AND k.guru_id = ?`,
    [id, guruId]
  );
  return res.affectedRows > 0;
}
