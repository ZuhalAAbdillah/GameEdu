// Warna tim A-D tidak boleh diubah agar konsisten dengan aplikasi mobile
export const TIM = {
  A: { id: 'A', nama: 'Komering', bg: '#A5B4FC', fg: '#1E1B4B' },
  B: { id: 'B', nama: 'Ogan', bg: '#FDBA74', fg: '#431407' },
  C: { id: 'C', nama: 'Lematang', bg: '#5EEAD4', fg: '#042F2E' },
  D: { id: 'D', nama: 'Musi', bg: '#F9A8D4', fg: '#500724' },
};

export const DAFTAR_TIM = Object.values(TIM);

export const PRESET_TEMA = [
  { id: 'biru', nama: 'Biru Arena', aksen: '#2f62e8', hover: '#1d45b5', muda: '#e6edff', garis: '#9fb8ff' },
  { id: 'teal', nama: 'Teal Nusantara', aksen: '#0f766e', hover: '#115e59', muda: '#ccfbf1', garis: '#5eead4' },
  { id: 'ungu', nama: 'Ungu Logika', aksen: '#7c3aed', hover: '#5b21b6', muda: '#ede9fe', garis: '#c4b5fd' },
];

export const WARNA_OPSI = {
  A: 'dolan-btn-a',
  B: 'dolan-btn-b',
  C: 'dolan-btn-c',
  D: 'dolan-btn-d',
};

export const DAFTAR_BLOOM = [
  { kode: 'C1', label: 'C1 · Mengingat' },
  { kode: 'C2', label: 'C2 · Memahami' },
  { kode: 'C3', label: 'C3 · Menerapkan' },
  { kode: 'C4', label: 'C4 · Menganalisis' },
  { kode: 'C5', label: 'C5 · Mengevaluasi' },
  { kode: 'C6', label: 'C6 · Mencipta' },
];

export const DAFTAR_TIPE_SOAL = [
  { nilai: 'pilihan_ganda', label: 'Pilihan ganda' },
  { nilai: 'benar_salah', label: 'Benar/salah' },
  { nilai: 'isian', label: 'Isian singkat' },
];

export const DAFTAR_KESULITAN = [
  { nilai: 'mudah', label: 'Mudah' },
  { nilai: 'sedang', label: 'Sedang' },
  { nilai: 'sulit', label: 'Sulit' },
];

export const TEMPLATE_GAME = [
  {
    id: 'speed_clash',
    kode: 'SC',
    nama: 'Speed Clash',
    deskripsi: 'Adu cepat menjawab benar. Cocok untuk pemanasan.',
    warnaKelas: 'thumb-oranye',
  },
  {
    id: 'rebut_sawah',
    kode: 'TG',
    nama: 'Territory Grid',
    deskripsi: 'Tim merebut petak papan 5×5. Petak sulit bernilai lebih tinggi.',
    warnaKelas: 'thumb-ungu',
  },
];
