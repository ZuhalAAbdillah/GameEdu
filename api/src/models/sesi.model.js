import { pool } from '../config/db.js';

function buatKodeRoom() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function nilaiPetak(baris, kolom) {
  if (baris === 2 && kolom === 2) return 500;
  if (baris >= 1 && baris <= 3 && kolom >= 1 && kolom <= 3) return 300;
  if (baris === 2 || kolom === 2) return 200;
  return 100;
}

const PEMILIK_AWAL = {
  '0-0': 'A', '0-1': 'A', '1-0': 'A',
  '0-4': 'B', '0-3': 'B', '1-4': 'B',
  '4-0': 'C', '3-0': 'C',
  '4-4': 'D', '4-3': 'D', '3-4': 'D',
};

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
    const kodeRoom = buatKodeRoom();
    const tpl = template || 'speed_clash';

    const [res] = await conn.query(
      `INSERT INTO sesi (guru_id, kuis_id, kelas_id, nama, template, mode, kode_room, status, jadwal)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        guruId,
        kuisId,
        kelasId,
        nama,
        tpl,
        mode || 'latihan',
        kodeRoom,
        status || 'terjadwal',
        jadwal || null,
      ]
    );
    const sesiId = res.insertId;

    if (tpl === 'rebut_sawah') {
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          await conn.query(
            `INSERT INTO petak_sawah (sesi_id, baris, kolom, nilai, tim_pemilik)
             VALUES (?, ?, ?, ?, ?)`,
            [sesiId, r, c, nilaiPetak(r, c), PEMILIK_AWAL[`${r}-${c}`] ?? null]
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
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          await pool.query(
            `INSERT INTO petak_sawah (sesi_id, baris, kolom, nilai, tim_pemilik)
             VALUES (?, ?, ?, ?, ?)`,
            [id, r, c, nilaiPetak(r, c), PEMILIK_AWAL[`${r}-${c}`] ?? null]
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
  return res.affectedRows > 0;
}

export async function ambilPapanSawah(sesiId, guruId) {
  const ada = await cariById(sesiId, guruId);
  if (!ada) return null;

  let [rows] = await pool.query(
    'SELECT baris, kolom, nilai, tim_pemilik FROM petak_sawah WHERE sesi_id = ? ORDER BY baris ASC, kolom ASC',
    [sesiId]
  );

  if (rows.length === 0) {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        await pool.query(
          `INSERT INTO petak_sawah (sesi_id, baris, kolom, nilai, tim_pemilik)
           VALUES (?, ?, ?, ?, ?)`,
          [sesiId, r, c, nilaiPetak(r, c), PEMILIK_AWAL[`${r}-${c}`] ?? null]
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
