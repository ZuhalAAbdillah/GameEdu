import { saringSoal, saringSoalLengkap, hitungStatistik } from './src/lib/soal.js';
import { soalReducer } from './src/lib/soalReducer.js';
import { tambahSesi, ubahStatusSesi, hapusSesi, buatKodeRoom } from './src/lib/sesi.js';
import {
  buatPinBawaan,
  lengkapiPinSiswa,
  tambahKelas,
  hapusKelas,
  tambahSiswa,
  hapusSiswa,
  catatHasilSiswa,
  hitungDistribusiBloom,
  hitungRingkasanLaporan,
} from './src/lib/kelas.js';
import {
  cariSesiByKode,
  cekJawabanBenar,
  hitungPoinJawaban,
  hitungPeringkatDiKelas,
} from './src/lib/kuis.js';
import {
  buatUrlGabungRoom,
  buatUrlLoginSiswa,
  ekstrakKodeDariQr,
  ekstrakLoginSiswaDariQr,
  bacaRoomDariUrl,
  bacaLoginSiswaDariUrl,
} from './src/lib/qr.js';
import {
  validasiLoginGuru,
  validasiKodePairing,
  validasiLoginSiswa,
  cariSiswaTerdaftar,
} from './src/lib/auth.js';
import {
  buatPapanSawahAwal,
  nilaiPetak,
  bisaDitanami,
  rebutPetak,
  hitungSkorTim,
} from './src/lib/smartboard.js';
import { muatData } from './src/lib/penyimpanan.js';

const contohSoal = [
  {
    id: 1,
    mapel: 'Informatika',
    bab: 'Bab 1 · DOM & Event Handling JS',
    tipe: 'Pilihan ganda',
    bloom: 'C2',
    kesulitan: 'Mudah',
    durasi: 20,
    teks: 'Method DOM untuk mengambil satu elemen berdasarkan selector CSS adalah?',
    opsi: [
      { huruf: 'A', teks: 'getElementByTag' },
      { huruf: 'B', teks: 'querySelector' },
    ],
    kunci: 'B',
    pembahasan: 'document.querySelector() mengembalikan elemen pertama yang cocok.',
    sudahDireview: true,
  },
  {
    id: 2,
    mapel: 'Informatika',
    bab: 'Bab 2 · React Components, Props & State',
    tipe: 'Isian singkat',
    bloom: 'C4',
    kesulitan: 'Sulit',
    durasi: 45,
    teks: 'Hook React untuk menyimpan state lokal di function component adalah?',
    opsi: [],
    kunci: 'useState',
    pembahasan: 'useState mengembalikan pasangan [state, setState].',
    sudahDireview: false,
  },
];

// 1. Uji soal & reducer
const sesudahTambah = soalReducer(contohSoal, {
  type: 'tambah',
  id: 3,
  data: {
    mapel: 'Informatika',
    bab: 'Bab 3 · Immutable CRUD & useReducer',
    tipe: 'Pilihan ganda',
    bloom: 'C3',
    kesulitan: 'Sedang',
    durasi: 30,
    teks: 'Method array JavaScript yang mengembalikan array baru tanpa mutasi adalah?',
    opsi: [],
    kunci: 'B',
    pembahasan: 'map dan filter mengembalikan array baru.',
  },
});
console.assert(sesudahTambah.length === 3, 'tambah soal gagal');
console.assert(contohSoal.length === 2, 'state lama soal termutasi saat tambah');

const sesudahUbah = soalReducer(sesudahTambah, {
  type: 'ubah',
  id: 3,
  data: { durasi: 40, bloom: 'C5' },
});
console.assert(sesudahUbah.find((s) => s.id === 3).durasi === 40, 'ubah soal gagal');
console.assert(sesudahTambah.find((s) => s.id === 3).durasi === 30, 'state lama termutasi saat ubah');

const sesudahReview = soalReducer(contohSoal, { type: 'toggleReview', id: 2 });
console.assert(sesudahReview.find((s) => s.id === 2).sudahDireview === true, 'toggleReview gagal');

const sesudahHapus = soalReducer(contohSoal, { type: 'hapus', id: 1 });
console.assert(sesudahHapus.length === 1 && sesudahHapus[0].id === 2, 'hapus soal gagal');

console.assert(saringSoal(contohSoal, 'hook', 'semua').length === 1, 'saring kata kunci gagal');
console.assert(saringSoal(contohSoal, '', 'C4').length === 1, 'saring Bloom gagal');

console.assert(
  saringSoalLengkap(contohSoal, {
    kataKunci: 'queryselector',
    bab: 'Bab 1 · DOM & Event Handling JS',
    tipe: 'Pilihan ganda',
    bloom: 'C2',
    statusReview: 'sudah',
  }).length === 1,
  'saringSoalLengkap kombinasi cocok gagal'
);
console.assert(
  saringSoalLengkap(contohSoal, { statusReview: 'belum' }).length === 1,
  'saringSoalLengkap status belum gagal'
);
console.assert(
  saringSoalLengkap(contohSoal, { tipe: 'Isian singkat', statusReview: 'sudah' }).length === 0,
  'saringSoalLengkap kombinasi kosong gagal'
);

const stat = hitungStatistik(contohSoal);
console.assert(stat.total === 2 && stat.direview === 1 && stat.persenHots === 50, 'hitungStatistik salah');

// 2. Uji sesi game
console.assert(buatKodeRoom(10).length === 7, 'format kode room salah');
const daftarSesi1 = tambahSesi([], {
  templateId: 'speed',
  templateNama: 'Speed Clash',
  kodeTemplate: 'SC',
  kelas: 'XI Informatika 1',
  bab: 'Bab 1 · DOM & Event Handling JS',
  jumlahSoal: 10,
  mode: 'Latihan',
}, 1);
console.assert(daftarSesi1.length === 1 && daftarSesi1[0].status === 'Siap dimainkan', 'tambahSesi gagal');

const daftarSesi2 = ubahStatusSesi(daftarSesi1, 1, 'Selesai');
console.assert(daftarSesi2[0].status === 'Selesai', 'ubahStatusSesi gagal');
console.assert(daftarSesi1[0].status === 'Siap dimainkan', 'state lama sesi termutasi');
console.assert(hapusSesi(daftarSesi2, 1).length === 0, 'hapusSesi gagal');

// 3. Uji kelas, siswa, & laporan
const kelasAwal = [
  { id: 1, nama: 'XI Informatika 1', tingkat: 'Kelas XI', wali: 'Guru A', siswa: [{ id: 10, nama: 'Rara', nis: '01', poin: 900, akurasi: 80 }] },
];
const kelasBaru = tambahKelas(kelasAwal, { nama: 'XI Informatika 2', tingkat: 'Kelas XI', wali: 'Guru B' }, 2);
console.assert(kelasBaru.length === 2 && kelasAwal.length === 1, 'tambahKelas gagal / memutasi');

const kelasDenganSiswa = tambahSiswa(kelasBaru, 2, { nama: 'Budi', nis: '02' }, 11);
console.assert(kelasDenganSiswa.find((k) => k.id === 2).siswa.length === 1, 'tambahSiswa gagal');
console.assert(hapusSiswa(kelasDenganSiswa, 2, 11).find((k) => k.id === 2).siswa.length === 0, 'hapusSiswa gagal');
console.assert(hapusKelas(kelasBaru, 2).length === 1, 'hapusKelas gagal');

const distBloom = hitungDistribusiBloom(contohSoal);
console.assert(distBloom.find((d) => d.kode === 'C4').jumlah === 1, 'hitungDistribusiBloom salah');

const laporan = hitungRingkasanLaporan(kelasAwal, daftarSesi2, 'XI Informatika 1');
console.assert(laporan.totalSiswa === 1 && laporan.sesiSelesai === 1 && laporan.rataAkurasi === 80, 'hitungRingkasanLaporan salah');

// 4. Uji fallback penyimpanan lokal di lingkungan Node (tanpa window)
console.assert(muatData('kunci-uji', 'default') === 'default', 'muatData fallback gagal');

// 5. Uji logika kuis siswa DOLAN
console.assert(cariSesiByKode(daftarSesi1, daftarSesi1[0].kodeRoom)?.id === 1, 'cariSesiByKode gagal');
console.assert(cekJawabanBenar(contohSoal[0], 'B') === true, 'cekJawabanBenar PG gagal');
console.assert(cekJawabanBenar(contohSoal[1], 'usestate') === true, 'cekJawabanBenar isian gagal');
console.assert(hitungPoinJawaban(true, 15, 30) === 125, 'hitungPoinJawaban benar salah');
console.assert(hitungPoinJawaban(false, 15, 30) === 0, 'hitungPoinJawaban salah harus 0');

const peringkat = hitungPeringkatDiKelas(kelasAwal[0].siswa, 'Budi', 950);
console.assert(peringkat.peringkat === 1 && peringkat.totalPeserta === 2, 'hitungPeringkatDiKelas salah');

const kelasSkor = catatHasilSiswa(kelasAwal, 'XI Informatika 1', 'Rara', 120, 90, 99);
console.assert(kelasSkor[0].siswa[0].poin === 1020 && kelasAwal[0].siswa[0].poin === 900, 'catatHasilSiswa gagal / memutasi');

// 6. Uji logika QR Code (room & kartu login siswa)
const urlQr = buatUrlGabungRoom('482 913', 'http://192.168.1.10:5173/');
console.assert(urlQr === 'http://192.168.1.10:5173/?room=482913', 'buatUrlGabungRoom salah');
console.assert(ekstrakKodeDariQr(urlQr) === '482 913', 'ekstrakKodeDariQr URL gagal');
console.assert(ekstrakKodeDariQr('615207') === '615 207', 'ekstrakKodeDariQr angka gagal');
console.assert(ekstrakKodeDariQr('tidak-valid') === null, 'ekstrakKodeDariQr input salah gagal');
console.assert(bacaRoomDariUrl('?room=482913') === '482 913', 'bacaRoomDariUrl gagal');

const urlKartu = buatUrlLoginSiswa('240101', '101245', 'http://192.168.1.10:5173/');
console.assert(urlKartu === 'http://192.168.1.10:5173/?nis=240101&pin=101245', 'buatUrlLoginSiswa salah');
const hasilQrKartuUrl = ekstrakLoginSiswaDariQr(urlKartu);
console.assert(hasilQrKartuUrl?.nis === '240101' && hasilQrKartuUrl?.pin === '101245', 'ekstrakLoginSiswaDariQr URL gagal');
const hasilQrKartuPayload = ekstrakLoginSiswaDariQr('GAMEEDU-SISWA:240102:102245');
console.assert(hasilQrKartuPayload?.nis === '240102' && hasilQrKartuPayload?.pin === '102245', 'ekstrakLoginSiswaDariQr payload gagal');
console.assert(bacaLoginSiswaDariUrl('?nis=240101&pin=101245')?.nis === '240101', 'bacaLoginSiswaDariUrl gagal');

// 7. Uji autentikasi guru & siswa (NIM/NIS + PIN)
console.assert(validasiLoginGuru('', 'dosen123').ok === false, 'validasi email kosong gagal');
console.assert(validasiLoginGuru('uli@unuha.ac.id', '123').ok === false, 'validasi sandi pendek gagal');
console.assert(validasiLoginGuru('uli@unuha.ac.id', 'dosen123').ok === true, 'login akun dosen Uli Rizki gagal');
console.assert(validasiLoginGuru('ratna@nurulhuda.sch.id', 'guru123').ok === false, 'akun lama seharusnya tidak terdaftar');
console.assert(validasiKodePairing('K7Q-29D').ok === true, 'validasiKodePairing valid gagal');
console.assert(validasiKodePairing('XXX-000').ok === false, 'validasiKodePairing invalid gagal');

console.assert(buatPinBawaan('2455202098') === '098245', 'buatPinBawaan salah');
const kelasBerpin = lengkapiPinSiswa(kelasAwal);
console.assert(kelasBerpin[0].siswa[0].pin === '001245', 'lengkapiPinSiswa gagal');
console.assert(validasiLoginSiswa(kelasBerpin, '01', '001245').ok === true, 'validasiLoginSiswa valid gagal');
console.assert(validasiLoginSiswa(kelasBerpin, '01', '999999').ok === false, 'validasiLoginSiswa PIN salah gagal');
console.assert(validasiLoginSiswa(kelasBerpin, '999', '001245').ok === false, 'validasiLoginSiswa NIS tidak terdaftar gagal');
console.assert(cariSiswaTerdaftar(kelasBerpin, '01')?.nama === 'Rara', 'cariSiswaTerdaftar gagal');

// 8. Uji logika Smartboard Rebut Sawah (Territory Grid)
const papanAwal = buatPapanSawahAwal();
console.assert(nilaiPetak(2, 2) === 500 && nilaiPetak(1, 1) === 300 && nilaiPetak(0, 0) === 100, 'nilaiPetak salah');
console.assert(bisaDitanami(papanAwal, 0, 2, 'A') === true, 'bisaDitanami tetangga A gagal');
console.assert(bisaDitanami(papanAwal, 2, 2, 'A') === false, 'lumbung belum boleh ditanami langsung');
const papanBaru = rebutPetak(papanAwal, '0-2', 'A');
console.assert(papanBaru['0-2'] === 'A' && papanAwal['0-2'] === undefined, 'rebutPetak gagal / memutasi');
console.assert(hitungSkorTim(papanBaru)[0].id === 'A' && hitungSkorTim(papanBaru)[0].poin === 500, 'hitungSkorTim salah');

console.log('Semua pengujian fungsi murni (soal, sesi, kelas, laporan, penyimpanan, kuis DOLAN, QR, login & smartboard) lolos.');
