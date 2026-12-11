export class AppError extends Error {
  constructor(status, pesan) {
    super(pesan);
    this.status = status;
  }
}

export function errorHandler(err, _req, res, _next) {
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

  const status = err.status || 500;
  const pesan =
    status === 500 && !err.status
      ? 'Terjadi kesalahan pada server.'
      : err.message || 'Permintaan tidak dapat diproses.';
  return res.status(status).json({ data: null, pesan });
}
