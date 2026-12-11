// Data dummy Informatika mengikuti struktur ERD (12 tabel) untuk tahap template UI

export const dummyGuru = {
  id: 1,
  nama: 'Uli Rizki, M.Kom',
  inisial: 'UR',
  email: 'uli@unuha.ac.id',
  sandi: 'dosen123',
  mapel: 'Informatika',
  sekolah: 'Universitas Nurul Huda',
};

export const dummyKodePairing = ['K7Q-29D', 'M4P-81R', 'B9T-53L', 'N2X-64W'];

export const dummySmartboard = [
  {
    id: 1,
    guruId: 1,
    nama: 'Smartboard · Lab Informatika 1',
    kodePairing: 'K7Q-29D',
    terakhirAktif: 'Baru saja',
  },
];

export const dummyKelas = [
  {
    id: 1,
    guruId: 1,
    nama: 'Informatika 2024',
    tahunAjaran: '2025/2026',
    kodeGabung: 'KLS-7Q2',
  },
];

export const dummySiswa = [
  {
    id: 101,
    kelasId: 1,
    nama: 'Muhammad Zuhal Abdillah Ismail',
    nis: '2455202098',
    timDefault: 'A',
    poin: 950,
    akurasi: 88,
    loginTerakhir: 'Hari ini · 09:15',
  },
  {
    id: 102,
    kelasId: 1,
    nama: 'Bagas',
    nis: '2455202099',
    timDefault: 'B',
    poin: 910,
    akurasi: 84,
    loginTerakhir: 'Hari ini · 09:18',
  },
];

export const dummyKuis = [
  {
    id: 1,
    guruId: 1,
    judul: 'Komponen, Props & State React',
    mapel: 'Informatika',
    bab: 'Bab 3 · Komponen & State React',
    kelasSasaran: 'IF-2024',
    status: 'siap',
  },
  {
    id: 2,
    guruId: 1,
    judul: 'DOM, Event Handling & CRUD',
    mapel: 'Informatika',
    bab: 'Bab 2 · DOM, Event & CRUD',
    kelasSasaran: 'IF-2024',
    status: 'siap',
  },
  {
    id: 3,
    guruId: 1,
    judul: 'Dasar HTML, CSS & JavaScript',
    mapel: 'Informatika',
    bab: 'Bab 1 · HTML, CSS & JavaScript',
    kelasSasaran: 'IF-2024',
    status: 'draf',
  },
];

export const dummySoal = [
  {
    id: 1,
    kuisId: 3,
    tipe: 'pilihan_ganda',
    teks: 'Tag HTML yang tepat untuk membuat daftar berurutan (bernomor) adalah?',
    bloom: 'C1',
    kesulitan: 'mudah',
    durasiDetik: 20,
    pembahasan: '<ol> (ordered list) digunakan untuk daftar bernomor, sedangkan <ul> untuk daftar simbol.',
    opsi: [
      { id: 11, huruf: 'A', teks: '<ul>', isKunci: false },
      { id: 12, huruf: 'B', teks: '<ol>', isKunci: true },
      { id: 13, huruf: 'C', teks: '<li>', isKunci: false },
      { id: 14, huruf: 'D', teks: '<dl>', isKunci: false },
    ],
  },
  {
    id: 2,
    kuisId: 1,
    tipe: 'pilihan_ganda',
    teks: 'Di React, bagaimana cara mengirim data dari komponen induk ke komponen anak?',
    bloom: 'C2',
    kesulitan: 'mudah',
    durasiDetik: 25,
    pembahasan: 'Aliran data React bersifat satu arah: data turun dari komponen induk ke anak lewat props.',
    opsi: [
      { id: 21, huruf: 'A', teks: 'Melalui state lokal', isKunci: false },
      { id: 22, huruf: 'B', teks: 'Melalui props', isKunci: true },
      { id: 23, huruf: 'C', teks: 'Melalui innerHTML', isKunci: false },
      { id: 24, huruf: 'D', teks: 'Melalui localStorage', isKunci: false },
    ],
  },
  {
    id: 3,
    kuisId: 1,
    tipe: 'pilihan_ganda',
    teks: 'Metode array JavaScript manakah yang menghapus item tanpa memutasi array asli?',
    bloom: 'C3',
    kesulitan: 'sedang',
    durasiDetik: 30,
    pembahasan: 'filter() mengembalikan salinan array baru berisi elemen yang lolos syarat tanpa memutasi array asal.',
    opsi: [
      { id: 31, huruf: 'A', teks: 'splice()', isKunci: false },
      { id: 32, huruf: 'B', teks: 'push()', isKunci: false },
      { id: 33, huruf: 'C', teks: 'filter()', isKunci: true },
      { id: 34, huruf: 'D', teks: 'pop()', isKunci: false },
    ],
  },
  {
    id: 4,
    kuisId: 1,
    tipe: 'isian',
    teks: 'Fungsi apa yang dipanggil di handler submit form React agar halaman tidak reload?',
    bloom: 'C4',
    kesulitan: 'sulit',
    durasiDetik: 45,
    pembahasan: 'e.preventDefault() mencegah perilaku bawaan form HTML yang memuat ulang halaman browser.',
    kunciIsian: 'e.preventDefault()',
    opsi: [],
  },
  {
    id: 5,
    kuisId: 1,
    tipe: 'benar_salah',
    teks: 'Memakai index array sebagai prop key pada daftar dinamis aman dan disarankan di React.',
    bloom: 'C2',
    kesulitan: 'mudah',
    durasiDetik: 20,
    pembahasan: 'Salah, gunakan ID unik yang stabil seperti item.id agar React tidak keliru memetakan elemen saat item dihapus.',
    opsi: [
      { id: 51, huruf: 'A', teks: 'Benar', isKunci: false },
      { id: 52, huruf: 'B', teks: 'Salah', isKunci: true },
    ],
  },
  {
    id: 6,
    kuisId: 1,
    tipe: 'pilihan_ganda',
    teks: 'Mengapa penyimpanan ke localStorage ditaruh di useEffect dan bukan di dalam reducer?',
    bloom: 'C5',
    kesulitan: 'sulit',
    durasiDetik: 50,
    pembahasan: 'Reducer wajib berupa fungsi murni; efek samping seperti localStorage ditempatkan di useEffect.',
    opsi: [
      { id: 61, huruf: 'A', teks: 'Reducer tidak bisa membaca JSON', isKunci: false },
      { id: 62, huruf: 'B', teks: 'Reducer harus murni tanpa efek samping', isKunci: true },
      { id: 63, huruf: 'C', teks: 'localStorage hanya jalan saat build', isKunci: false },
      { id: 64, huruf: 'D', teks: 'useEffect berjalan lebih lambat', isKunci: false },
    ],
  },
  {
    id: 7,
    kuisId: 2,
    tipe: 'pilihan_ganda',
    teks: 'Properti DOM manakah yang aman untuk menampilkan teks pengguna agar terhindar dari XSS?',
    bloom: 'C3',
    kesulitan: 'sedang',
    durasiDetik: 30,
    pembahasan: 'textContent memperlakukan teks murni sebagai karakter biasa, bukan markup HTML.',
    opsi: [
      { id: 71, huruf: 'A', teks: 'innerHTML', isKunci: false },
      { id: 72, huruf: 'B', teks: 'outerHTML', isKunci: false },
      { id: 73, huruf: 'C', teks: 'textContent', isKunci: true },
      { id: 74, huruf: 'D', teks: 'document.write', isKunci: false },
    ],
  },
  {
    id: 8,
    kuisId: 2,
    tipe: 'pilihan_ganda',
    teks: 'Mengapa query SQL pada REST API wajib memakai placeholder (?) daripada menyambung string langsung?',
    bloom: 'C4',
    kesulitan: 'sedang',
    durasiDetik: 40,
    pembahasan: 'Placeholder (?) memisahkan perintah SQL dari data masukan sehingga mencegah SQL Injection.',
    opsi: [
      { id: 81, huruf: 'A', teks: 'Agar ukuran berkas JavaScript lebih kecil', isKunci: false },
      { id: 82, huruf: 'B', teks: 'Untuk mencegah serangan SQL Injection', isKunci: true },
      { id: 83, huruf: 'C', teks: 'Agar tabel tidak perlu primary key', isKunci: false },
      { id: 84, huruf: 'D', teks: 'Karena MySQL menolak tipe string', isKunci: false },
    ],
  },
];

export const dummySesi = [
  {
    id: 1,
    guruId: 1,
    kuisId: 1,
    kelasId: 1,
    nama: 'Speed Clash · Komponen React',
    template: 'speed_clash',
    mode: 'latihan',
    kodeRoom: '482913',
    status: 'berlangsung',
    jadwal: 'Hari ini · 10:00',
    peserta: 2,
  },
  {
    id: 2,
    guruId: 1,
    kuisId: 2,
    kelasId: 1,
    nama: 'Rebut Sawah · DOM & CRUD',
    template: 'rebut_sawah',
    mode: 'arena',
    kodeRoom: '615207',
    status: 'terjadwal',
    jadwal: 'Hari ini · 13:30',
    peserta: 0,
  },
  {
    id: 3,
    guruId: 1,
    kuisId: 1,
    kelasId: 1,
    nama: 'Evaluasi State & Reducer',
    template: 'speed_clash',
    mode: 'arena',
    kodeRoom: '309441',
    status: 'selesai',
    jadwal: 'Kemarin',
    peserta: 2,
  },
];

// Sampel tabel jawaban untuk laporan akurasi per Bloom & deteksi miskonsepsi (yakin tapi salah)
export const dummyJawaban = [
  { id: 1, siswaId: 101, soalId: 1, sesiId: 3, latihanId: null, benar: true, waktuMs: 6200, yakin: 'yakin' },
  { id: 2, siswaId: 102, soalId: 1, sesiId: 3, latihanId: null, benar: true, waktuMs: 7400, yakin: 'yakin' },
  { id: 3, siswaId: 101, soalId: 2, sesiId: 3, latihanId: null, benar: true, waktuMs: 8100, yakin: 'yakin' },
  { id: 4, siswaId: 102, soalId: 2, sesiId: 3, latihanId: null, benar: true, waktuMs: 9300, yakin: 'cukup' },
  { id: 5, siswaId: 101, soalId: 3, sesiId: 3, latihanId: null, benar: true, waktuMs: 11000, yakin: 'yakin' },
  { id: 6, siswaId: 102, soalId: 3, sesiId: 3, latihanId: null, benar: false, waktuMs: 14500, yakin: 'ragu' },
  { id: 7, siswaId: 101, soalId: 4, sesiId: null, latihanId: 1, benar: true, waktuMs: 16200, yakin: 'cukup' },
  { id: 8, siswaId: 102, soalId: 5, sesiId: null, latihanId: 1, benar: false, waktuMs: 9100, yakin: 'yakin' },
  { id: 9, siswaId: 101, soalId: 6, sesiId: null, latihanId: 1, benar: false, waktuMs: 21000, yakin: 'yakin' },
  { id: 10, siswaId: 102, soalId: 6, sesiId: null, latihanId: 1, benar: true, waktuMs: 19400, yakin: 'cukup' },
];

export const dummyTemplateGame = [
  {
    id: 'speed_clash',
    kode: 'SC',
    nama: 'Speed Clash',
    tag: 'Individu',
    deskripsi: 'Adu cepat menjawab benar. Cocok untuk pemanasan.',
    deskripsiLengkap: 'Tercepat menjawab benar dapat poin terbanyak. Buzzer di HP siswa.',
    bloomInfo: 'C1–C2 · individu',
    warnaKelas: 'thumb-oranye',
  },
  {
    id: 'rebut_sawah',
    kode: 'TG',
    nama: 'Rebut Sawah',
    tag: 'Tim 5×5',
    deskripsi: 'Tim merebut petak sawah. Petak sulit bernilai lebih tinggi.',
    deskripsiLengkap: 'Empat tim (Komering, Ogan, Lematang, Musi) merebut petak papan 5×5 di smartboard.',
    bloomInfo: 'C2–C5 · tim',
    warnaKelas: 'thumb-ungu',
  },
];
