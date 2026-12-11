/* global process */
import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler.js';

export function authGuru(req, _res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return next(new AppError(401, 'Token autentikasi guru tidak ditemukan.'));
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET || 'dolan-dev-secret'
    );
    if (payload.peran !== 'guru') {
      return next(new AppError(403, 'Akses khusus akun guru.'));
    }
    req.guru = { id: payload.id, email: payload.email };
    return next();
  } catch {
    return next(new AppError(401, 'Token guru tidak valid atau sudah kedaluwarsa.'));
  }
}
