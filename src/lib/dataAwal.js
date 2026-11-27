export const DAFTAR_MAPEL = [
  'Informatika',
  'Pemrograman Web',
  'Basis Data',
  'Algoritma & Struktur Data',
];

export const DAFTAR_BAB = [
  'Bab 3 · Komponen & State React',
  'Bab 2 · DOM, Event & CRUD',
  'Bab 1 · HTML, CSS & JavaScript',
];

export const DAFTAR_TIPE = ['Pilihan ganda', 'Benar/salah', 'Isian singkat'];

export const DAFTAR_BLOOM = [
  { kode: 'C1', label: 'C1 · Mengingat' },
  { kode: 'C2', label: 'C2 · Memahami' },
  { kode: 'C3', label: 'C3 · Menerapkan' },
  { kode: 'C4', label: 'C4 · Menganalisis' },
  { kode: 'C5', label: 'C5 · Mengevaluasi' },
];

export const DAFTAR_KESULITAN = ['Mudah', 'Sedang', 'Sulit'];

export const PRESET_TEMA = [
  { id: 'biru', nama: 'Biru Arena', aksen: '#2f62e8', hover: '#1d45b5', muda: '#e6edff', garis: '#9fb8ff' },
  { id: 'teal', nama: 'Teal Nusantara', aksen: '#0f766e', hover: '#115e59', muda: '#ccfbf1', garis: '#5eead4' },
  { id: 'ungu', nama: 'Ungu Logika', aksen: '#7c3aed', hover: '#5b21b6', muda: '#ede9fe', garis: '#c4b5fd' },
];

export const profilGuruAwal = {
  nama: 'Uli Rizki, M.Kom',
  inisial: 'UR',
  mapel: 'Informatika',
  sekolah: 'Universitas Nurul Huda',
};

export const daftarSoalAwal = [
  {
    id: 1,
    mapel: 'Informatika',
    bab: 'Bab 3 · Komponen & State React',
    tipe: 'Pilihan ganda',
    bloom: 'C1',
    kesulitan: 'Mudah',
    durasi: 20,
    teks: 'Tag HTML yang tepat untuk membuat daftar berurutan (bernomor) adalah?',
    opsi: [
      { huruf: 'A', teks: '<ul>' },
      { huruf: 'B', teks: '<ol>' },
      { huruf: 'C', teks: '<li>' },
      { huruf: 'D', teks: '<dl>' },
    ],
    kunci: 'B',
    pembahasan: '<ol> (ordered list) digunakan untuk daftar bernomor, sedangkan <ul> untuk daftar simbol.',
    sudahDireview: true,
  },
  {
    id: 2,
    mapel: 'Informatika',
    bab: 'Bab 3 · Komponen & State React',
    tipe: 'Pilihan ganda',
    bloom: 'C2',
    kesulitan: 'Mudah',
    durasi: 25,
    teks: 'Di React, bagaimana cara mengirim data dari komponen induk ke komponen anak?',
    opsi: [
      { huruf: 'A', teks: 'Melalui state lokal' },
      { huruf: 'B', teks: 'Melalui props' },
      { huruf: 'C', teks: 'Melalui innerHTML' },
      { huruf: 'D', teks: 'Melalui localStorage' },
    ],
    kunci: 'B',
    pembahasan: 'Aliran data React bersifat satu arah: data turun dari komponen induk ke anak lewat props.',
    sudahDireview: true,
  },
  {
    id: 3,
    mapel: 'Informatika',
    bab: 'Bab 3 · Komponen & State React',
    tipe: 'Pilihan ganda',
    bloom: 'C3',
    kesulitan: 'Sedang',
    durasi: 30,
    teks: 'Metode array JavaScript manakah yang menghapus item tanpa memutasi array asli?',
    opsi: [
      { huruf: 'A', teks: 'splice()' },
      { huruf: 'B', teks: 'push()' },
      { huruf: 'C', teks: 'filter()' },
      { huruf: 'D', teks: 'pop()' },
    ],
    kunci: 'C',
    pembahasan: 'filter() mengembalikan salinan array baru berisi elemen yang lolos syarat tanpa memutasi array asal.',
    sudahDireview: true,
  },
  {
    id: 4,
    mapel: 'Informatika',
    bab: 'Bab 3 · Komponen & State React',
    tipe: 'Isian singkat',
    bloom: 'C4',
    kesulitan: 'Sulit',
    durasi: 45,
    teks: 'Fungsi apa yang dipanggil di handler submit form React agar halaman tidak reload?',
    opsi: [],
    kunci: 'e.preventDefault()',
    pembahasan: 'e.preventDefault() mencegah perilaku bawaan form HTML yang memuat ulang halaman browser.',
    sudahDireview: true,
  },
  {
    id: 5,
    mapel: 'Informatika',
    bab: 'Bab 3 · Komponen & State React',
    tipe: 'Benar/salah',
    bloom: 'C2',
    kesulitan: 'Mudah',
    durasi: 20,
    teks: 'Memakai index array sebagai prop key pada daftar dinamis aman dan disarankan di React.',
    opsi: [
      { huruf: 'A', teks: 'Benar' },
      { huruf: 'B', teks: 'Salah' },
    ],
    kunci: 'B',
    pembahasan: 'Salah, gunakan ID unik yang stabil seperti item.id agar React tidak keliru memetakan elemen saat item dihapus.',
    sudahDireview: false,
  },
  {
    id: 6,
    mapel: 'Informatika',
    bab: 'Bab 3 · Komponen & State React',
    tipe: 'Pilihan ganda',
    bloom: 'C5',
    kesulitan: 'Sulit',
    durasi: 50,
    teks: 'Mengapa penyimpanan ke localStorage ditaruh di useEffect dan bukan di dalam reducer?',
    opsi: [
      { huruf: 'A', teks: 'Reducer tidak bisa membaca JSON' },
      { huruf: 'B', teks: 'Reducer harus murni tanpa efek samping' },
      { huruf: 'C', teks: 'localStorage hanya jalan saat build' },
      { huruf: 'D', teks: 'useEffect berjalan lebih lambat' },
    ],
    kunci: 'B',
    pembahasan: 'Reducer wajib berupa fungsi murni (input sama -> output sama); efek samping seperti localStorage ditempatkan di useEffect.',
    sudahDireview: false,
  },
];

export const TEMPLATE_GAME = [
  {
    id: 'speed',
    kode: 'SC',
    nama: 'Speed Clash',
    tag: 'MVP',
    deskripsi: 'Adu cepat menjawab benar. Cocok untuk pemanasan.',
    deskripsiLengkap: 'Tercepat menjawab benar dapat poin terbanyak. Buzzer di HP siswa.',
    bloomInfo: 'C1–C2 · individu',
    warnaKelas: 'thumb-oranye',
    tersedia: true,
  },
  {
    id: 'grid',
    kode: 'TG',
    nama: 'Territory Grid',
    tag: 'Bonus',
    deskripsi: 'Tim merebut petak. Petak sulit bernilai lebih tinggi.',
    deskripsiLengkap: 'Tim merebut petak papan di smartboard. Petak sulit bernilai lebih tinggi.',
    bloomInfo: 'C2–C3 · tim',
    warnaKelas: 'thumb-ungu',
    tersedia: true,
  },
  {
    id: 'wager',
    kode: 'CW',
    nama: 'Coin Wager',
    tag: 'Semester depan',
    deskripsi: 'Siswa mempertaruhkan koin sesuai keyakinan sebelum jawaban dibuka.',
    deskripsiLengkap: 'Siswa mempertaruhkan koin sesuai keyakinan sebelum jawaban dibuka.',
    bloomInfo: 'C4–C5 · metakognisi',
    warnaKelas: 'thumb-mint',
    tersedia: false,
  },
];

export const daftarSesiAwal = [
  {
    id: 1,
    kodeRoom: '482 913',
    templateId: 'speed',
    templateNama: 'Speed Clash',
    kodeTemplate: 'SC',
    kelas: 'Informatika 2024',
    bab: 'Bab 3 · Komponen & State React',
    jumlahSoal: 10,
    mode: 'Latihan',
    status: 'Berlangsung',
    peserta: 2,
    akurasiRata: 86,
    tanggal: 'Hari ini',
  },
  {
    id: 2,
    kodeRoom: '615 207',
    templateId: 'grid',
    templateNama: 'Territory Grid',
    kodeTemplate: 'TG',
    kelas: 'Informatika 2024',
    bab: 'Bab 2 · DOM, Event & CRUD',
    jumlahSoal: 12,
    mode: 'Arena',
    status: 'Siap dimainkan',
    peserta: 0,
    akurasiRata: 0,
    tanggal: 'Hari ini',
  },
  {
    id: 3,
    kodeRoom: '309 441',
    templateId: 'speed',
    templateNama: 'Speed Clash',
    kodeTemplate: 'SC',
    kelas: 'Informatika 2024',
    bab: 'Bab 3 · Komponen & State React',
    jumlahSoal: 8,
    mode: 'Latihan',
    status: 'Selesai',
    peserta: 2,
    akurasiRata: 86,
    tanggal: 'Kemarin',
  },
];

export const daftarKelasAwal = [
  {
    id: 1,
    nama: 'Informatika 2024',
    tingkat: 'Prodi Informatika',
    wali: 'Uli Rizki, M.Kom',
    siswa: [
      {
        id: 101,
        nama: 'Muhammad Zuhal Abdillah Ismail',
        nis: '2455202098',
        pin: '098245',
        poin: 950,
        akurasi: 88,
      },
      {
        id: 102,
        nama: 'Bagas',
        nis: '2455202099',
        pin: '099245',
        poin: 910,
        akurasi: 84,
      },
    ],
  },
];

export const NOTIFIKASI_AWAL = [
  {
    id: 1,
    judul: 'Sesi selesai',
    sub: 'Speed Clash · Informatika 2024',
    jenis: 'sukses',
  },
  {
    id: 2,
    judul: 'Soal perlu review',
    sub: 'Hasil impor CSV Informatika',
    jenis: 'peringatan',
  },
  {
    id: 3,
    judul: 'Smartboard terhubung',
    sub: 'Lab Informatika 1',
    jenis: 'info',
  },
];

export const AJAKAN_BERBAGI_AWAL = [
  {
    id: 1,
    nama: 'Guru Pemrograman Web',
    sub: 'Membagikan soal Bab 2 DOM & CRUD',
    inisial: 'GW',
    warnaKelas: 'avatar-pink',
    diterima: false,
    soalKiriman: {
      mapel: 'Informatika',
      bab: 'Bab 2 · DOM, Event & CRUD',
      tipe: 'Pilihan ganda',
      bloom: 'C3',
      kesulitan: 'Sedang',
      durasi: 30,
      teks: 'Properti DOM manakah yang aman dipakai untuk menampilkan input teks pengguna agar terhindar dari serangan XSS?',
      opsi: [
        { huruf: 'A', teks: 'innerHTML' },
        { huruf: 'B', teks: 'outerHTML' },
        { huruf: 'C', teks: 'textContent' },
        { huruf: 'D', teks: 'document.write' },
      ],
      kunci: 'C',
      pembahasan: 'textContent memperlakukan teks murni sebagai karakter biasa, bukan kode HTML yang dieksekusi.',
      sudahDireview: false,
    },
  },
  {
    id: 2,
    nama: 'Guru Basis Data',
    sub: 'Mengajak menyusun soal SQL & REST API',
    inisial: 'GD',
    warnaKelas: 'avatar-mint',
    diterima: false,
    soalKiriman: {
      mapel: 'Informatika',
      bab: 'Bab 2 · DOM, Event & CRUD',
      tipe: 'Pilihan ganda',
      bloom: 'C4',
      kesulitan: 'Sedang',
      durasi: 40,
      teks: 'Mengapa query SQL pada back-end wajib memakai placeholder tanda tanya (?) daripada menyambung string langsung?',
      opsi: [
        { huruf: 'A', teks: 'Agar ukuran berkas JavaScript lebih kecil' },
        { huruf: 'B', teks: 'Untuk mencegah celah serangan SQL Injection' },
        { huruf: 'C', teks: 'Agar tabel tidak perlu primary key' },
        { huruf: 'D', teks: 'Karena MySQL menolak tipe string' },
      ],
      kunci: 'B',
      pembahasan: 'Placeholder (?) memisahkan perintah SQL dari data masukan pengguna sehingga mencegah SQL Injection.',
      sudahDireview: false,
    },
  },
];
