import * as Soal from '../models/soal.model.js';

export async function buatSoal(req, res) {
  const { kuisId, tipe, teks, opsi, kunciIsian } = req.body ?? {};

  if (!String(teks ?? '').trim() || !kuisId) {
    return res.status(400).json({ data: null, pesan: 'Teks soal dan kuis wajib diisi.' });
  }

  if (tipe === 'isian') {
    if (!String(kunciIsian ?? '').trim()) {
      return res.status(400).json({ data: null, pesan: 'Kunci jawaban isian wajib diisi.' });
    }
  } else {
    const jumlahKunci = Array.isArray(opsi)
      ? opsi.filter((o) => Boolean(o.isKunci ?? o.kunci)).length
      : 0;
    if (jumlahKunci !== 1) {
      return res.status(400).json({
        data: null,
        pesan: 'Harus ada tepat satu kunci jawaban.',
      });
    }
  }

  const soal = await Soal.simpan(req.body);
  return res.status(201).json({ data: soal, pesan: 'Soal tersimpan.' });
}

export async function ubahSoal(req, res) {
  const { tipe, opsi } = req.body ?? {};
  if (tipe && tipe !== 'isian' && Array.isArray(opsi)) {
    const jumlahKunci = opsi.filter((o) => Boolean(o.isKunci ?? o.kunci)).length;
    if (jumlahKunci !== 1) {
      return res.status(400).json({
        data: null,
        pesan: 'Harus ada tepat satu kunci jawaban.',
      });
    }
  }

  const soal = await Soal.ubah(req.params.id, req.body ?? {});
  if (!soal) {
    return res.status(404).json({ data: null, pesan: 'Soal tidak ditemukan.' });
  }
  return res.json({ data: soal, pesan: 'Soal diperbarui.' });
}

export async function hapusSoal(req, res) {
  const terhapus = await Soal.hapus(req.params.id);
  if (!terhapus) {
    return res.status(404).json({ data: null, pesan: 'Soal tidak ditemukan.' });
  }
  return res.json({ data: null, pesan: 'Soal dihapus.' });
}
