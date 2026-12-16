import * as Soal from '../models/soal.model.js';

const TIPE_VALID = ['pilihan_ganda', 'benar_salah', 'isian'];
const BLOOM_VALID = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'];
const KESULITAN_VALID = ['mudah', 'sedang', 'sulit'];
const HURUF_VALID = ['A', 'B', 'C', 'D'];

function validasiOpsi(tipe, opsi, kunciIsian) {
  if (tipe === 'isian') {
    if (!String(kunciIsian ?? '').trim()) {
      return 'Kunci jawaban isian wajib diisi.';
    }
    return null;
  }

  if (!Array.isArray(opsi) || opsi.length < 2 || opsi.length > 4) {
    return 'Pilihan jawaban harus berjumlah 2 sampai 4 opsi.';
  }
  const hurufSet = new Set();
  for (const o of opsi) {
    const h = String(o.huruf ?? '').trim().toUpperCase();
    if (!HURUF_VALID.includes(h)) {
      return 'Huruf opsi jawaban harus A, B, C, atau D.';
    }
    if (hurufSet.has(h)) {
      return `Huruf opsi ${h} tidak boleh duplikat.`;
    }
    hurufSet.add(h);
    if (String(o.teks ?? '').trim() === '') {
      return 'Semua teks pilihan jawaban wajib diisi.';
    }
  }
  const jumlahKunci = opsi.filter((o) => Boolean(o.isKunci ?? o.kunci)).length;
  if (jumlahKunci !== 1) {
    return 'Harus ada tepat satu kunci jawaban.';
  }
  return null;
}

export async function buatSoal(req, res) {
  const {
    kuisId,
    tipe = 'pilihan_ganda',
    teks,
    bloom = 'C2',
    kesulitan = 'sedang',
    opsi,
    kunciIsian,
  } = req.body ?? {};

  if (!String(teks ?? '').trim() || !kuisId) {
    return res.status(400).json({ data: null, pesan: 'Teks soal dan kuis wajib diisi.' });
  }
  if (!TIPE_VALID.includes(tipe)) {
    return res.status(400).json({ data: null, pesan: 'Tipe soal tidak valid.' });
  }
  if (!BLOOM_VALID.includes(bloom)) {
    return res.status(400).json({ data: null, pesan: 'Level Bloom harus C1 sampai C6.' });
  }
  if (!KESULITAN_VALID.includes(kesulitan)) {
    return res.status(400).json({ data: null, pesan: 'Kesulitan harus mudah, sedang, atau sulit.' });
  }
  if (req.body?.durasiDetik !== undefined && Number(req.body.durasiDetik) <= 0) {
    return res.status(400).json({ data: null, pesan: 'Durasi soal harus lebih dari 0 detik.' });
  }

  const errOpsi = validasiOpsi(tipe, opsi, kunciIsian);
  if (errOpsi) {
    return res.status(400).json({ data: null, pesan: errOpsi });
  }

  const milikGuru = await Soal.cekKuisMilikGuru(Number(kuisId), req.guru.id);
  if (!milikGuru) {
    return res.status(404).json({ data: null, pesan: 'Kuis tujuan tidak ditemukan.' });
  }

  const soal = await Soal.simpan({ ...req.body, kuisId: Number(kuisId), tipe, bloom, kesulitan });
  return res.status(201).json({ data: soal, pesan: 'Soal tersimpan.' });
}

export async function ubahSoal(req, res) {
  const milikGuru = await Soal.cekMilikGuru(req.params.id, req.guru.id);
  if (!milikGuru) {
    return res.status(404).json({ data: null, pesan: 'Soal tidak ditemukan.' });
  }

  const { kuisId, tipe, bloom, kesulitan, durasiDetik, opsi, kunciIsian } = req.body ?? {};
  const soalLama = await Soal.cariById(req.params.id);
  const tipeEfektif = tipe || soalLama?.tipe || 'pilihan_ganda';
  if (tipe && !TIPE_VALID.includes(tipe)) {
    return res.status(400).json({ data: null, pesan: 'Tipe soal tidak valid.' });
  }
  if (bloom && !BLOOM_VALID.includes(bloom)) {
    return res.status(400).json({ data: null, pesan: 'Level Bloom harus C1 sampai C6.' });
  }
  if (kesulitan && !KESULITAN_VALID.includes(kesulitan)) {
    return res.status(400).json({ data: null, pesan: 'Kesulitan harus mudah, sedang, atau sulit.' });
  }
  if (durasiDetik !== undefined && Number(durasiDetik) <= 0) {
    return res.status(400).json({ data: null, pesan: 'Durasi soal harus lebih dari 0 detik.' });
  }
  if (kuisId) {
    const kuisValid = await Soal.cekKuisMilikGuru(Number(kuisId), req.guru.id);
    if (!kuisValid) {
      return res.status(404).json({ data: null, pesan: 'Kuis tujuan tidak ditemukan.' });
    }
  }
  if (tipeEfektif === 'isian' && kunciIsian !== undefined && !String(kunciIsian).trim()) {
    return res.status(400).json({ data: null, pesan: 'Kunci jawaban isian wajib diisi.' });
  }
  if (tipeEfektif !== 'isian' && Array.isArray(opsi)) {
    const errOpsi = validasiOpsi(tipeEfektif, opsi, kunciIsian);
    if (errOpsi) {
      return res.status(400).json({ data: null, pesan: errOpsi });
    }
  }

  const soal = await Soal.ubah(req.params.id, req.body ?? {});
  if (!soal) {
    return res.status(404).json({ data: null, pesan: 'Soal tidak ditemukan.' });
  }
  return res.json({ data: soal, pesan: 'Soal diperbarui.' });
}

export async function hapusSoal(req, res) {
  const terhapus = await Soal.hapus(req.params.id, req.guru.id);
  if (!terhapus) {
    return res.status(404).json({ data: null, pesan: 'Soal tidak ditemukan.' });
  }
  return res.json({ data: null, pesan: 'Soal dihapus.' });
}
