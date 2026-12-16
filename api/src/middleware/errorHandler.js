export class AppError extends Error {
  constructor(status, pesan) {
    super(pesan);
    this.status = status;
  }
}

export function errorHandler(err, _req, res, _next) {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      data: null,
      pesan: 'Format JSON pada body permintaan tidak valid.',
    });
  }
  if (err?.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      data: null,
      pesan: 'Data sudah terdaftar (duplikat NIM/NIS, email, atau kode).',
    });
  }
  if (err?.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      data: null,
      pesan: 'Data referensi terkait tidak ditemukan.',
    });
  }
  if (err?.code === 'ER_CHECK_CONSTRAINT_VIOLATED' || err?.errno === 3819) {
    return res.status(400).json({
      data: null,
      pesan: 'Data melanggar aturan validasi database (periksa tim, huruf opsi, atau nilai petak).',
    });
  }
  if (
    err?.code === 'ER_DATA_TOO_LONG' ||
    err?.code === 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD' ||
    err?.code === 'WARN_DATA_TRUNCATED'
  ) {
    return res.status(400).json({
      data: null,
      pesan: 'Nilai kolom melebihi batas panjang atau format tidak sesuai.',
    });
  }

  const status = err.status || 500;
  const pesan =
    status === 500 && !err.status
      ? 'Terjadi kesalahan pada server.'
      : err.message || 'Permintaan tidak dapat diproses.';
  return res.status(status).json({ data: null, pesan });
}
