/* global process */
import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler.js';

export function authSiswa(req, _res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return next(new AppError(401, 'Token autentikasi siswa tidak ditemukan.'));
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET || 'dolan-dev-secret'
    );
    if (payload.peran !== 'siswa') {
      return next(new AppError(403, 'Akses khusus akun siswa.'));
    }
    req.siswa = {
      id: payload.id,
      kelasId: payload.kelasId,
      nis: payload.nis,
      nama: payload.nama,
    };
    return next();
  } catch {
    return next(new AppError(401, 'Token siswa tidak valid atau sudah kedaluwarsa.'));
  }
}
