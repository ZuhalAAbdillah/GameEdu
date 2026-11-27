import { tambahSoal, ubahSoal, hapusSoal, ubahStatusReview } from './soal.js';

export function soalReducer(state, action) {
  switch (action.type) {
    case 'tambah':
      return tambahSoal(state, action.data, action.id);
    case 'ubah':
      return ubahSoal(state, action.id, action.data);
    case 'hapus':
      return hapusSoal(state, action.id);
    case 'toggleReview':
      return ubahStatusReview(state, action.id);
    default:
      throw new Error('Aksi tidak dikenal: ' + action.type);
  }
}
