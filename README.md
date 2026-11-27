# GameEdu — Kelompok ZB

Aplikasi web **GameEdu** (Web Guru, Layar Smartboard, dan Mobile Siswa DOLAN) untuk tugas **Final Project Milestone 1 — Pemrograman Web II**, Program Studi Informatika, Universitas Nurul Huda.

- **Dosen Pengampu**: Uli Rizki, M.Kom
- **Mata Pelajaran / Konten**: Informatika (HTML, CSS, JavaScript, DOM, Event, CRUD, dan React)
- **Live Preview (GitHub Pages)**: [https://zuhalaabdillah.github.io/GameEdu/](https://zuhalaabdillah.github.io/GameEdu/)

---

## Anggota & Pembagian Tugas Kelompok ZB

| No | Nama | NIM | Peran | Tanggung Jawab Utama |
| --- | --- | --- | --- | --- |
| 1 | **Muhammad Zuhal Abdillah Ismail** | `2455202098` | Ketua & Lead Developer | Inisialisasi proyek Vite + React, perancangan arsitektur state (`App.jsx`, `useReducer`, `localStorage`), autentikasi Guru & Siswa (`auth.js`, `HalamanLogin`, `LoginSiswa`), fitur QR Code & pemindai kamera (`qr.js`, `GambarQr`, `PemindaiQr`, `ModalQrRoom`, `ModalQrSiswa`), Dashboard Beranda & Manajemen Bank Soal (`HalamanBankSoal`, `FormSoal`, `PratinjauSoal`), Sesi Game (`FormBuatSesi`, `HalamanSesi`), seluruh layar **Smartboard** (*Speed Clash* & *Rebut Sawah*), seluruh alur **Mobile DOLAN** (deteksi responsif Desktop/HP, Mode Individu & Mode Tim), serta konfigurasi deploy GitHub Pages. |
| 2 | **Bagas** | `2455202099` | Anggota & Frontend Support | Pengelolaan data & tampilan **Kelas & Siswa** (`kelas.js`, `HalamanKelas`), tampilan **Laporan** & distribusi level Bloom (`HalamanLaporan`), **Pengaturan** profil guru & preset tema warna (`HalamanPengaturan`), penyusunan & validasi butir soal Informatika (`dataAwal.js`), pengujian fungsi murni (`uji-soal.mjs`), pengecekan tampilan responsif lintas layar, serta penyusunan dokumentasi `README.md`. |

---

## Tahapan Pengembangan (Milestone 1)

1. **Tahap 1 — Inisialisasi Proyek & Struktur Dasar**
   - Membuat proyek React + Vite (JavaScript/JSX, `"type": "module"`, `<StrictMode>` aktif), membersihkan file starter bawaan, dan menyiapkan token desain di `src/index.css`.
2. **Tahap 2 — Logika Murni & CRUD Bank Soal**
   - Memisahkan fungsi murni immutable di `src/lib/` (`soal.js`, `soalReducer.js`, `sesi.js`, `kelas.js`, `penyimpanan.js`) beserta pengujian otomatis tanpa React di `uji-soal.mjs`.
   - Membangun Dashboard Beranda, Manajemen Bank Soal penuh (filter 5 arah), Form Tambah/Edit Soal (Pilihan ganda, Benar/salah, Isian singkat), dan Pratinjau Soal.
3. **Tahap 3 — Manajemen Sesi, Kelas, Laporan & Pengaturan**
   - Membangun pembuatan sesi game (*Speed Clash* & *Territory Grid*) dengan kode room 6 digit & QR Room, manajemen Kelas & Siswa (NIM/NIS unik, PIN akses, Kartu QR Siswa), Laporan Bloom/peringkat, dan Pengaturan profil + tema warna.
4. **Tahap 4 — Layar Smartboard & Portal Mobile Siswa (DOLAN)**
   - Membangun Login Guru (Pairing QR rotasi 60 detik + akun + auto-logout 30 menit), Layar Smartboard (*Beranda*, *Speed Clash*, *Rebut Sawah* 5×5), serta Portal Mobile Siswa DOLAN dengan **Login Siswa terproteksi** (NIM/NIS + PIN atau scan QR Kartu Siswa) dan 2 mode permainan.
5. **Tahap 5 — Responsivitas, Uji Kualitas & Persiapan Deploy**
   - Menyelaraskan deteksi otomatis Desktop vs HP (`matchMedia`), membersihkan kode, memastikan lolos `node uji-soal.mjs`, `npm run lint`, `npm run build`, serta menyiapkan workflow GitHub Pages.

---

## Cakupan Fitur

### 1. Portal Guru (Desktop)
- **Login Guru**: masuk memakai email & kata sandi atau pairing QR/kode 6 karakter yang berganti otomatis tiap 60 detik, lengkap dengan opsi keluar otomatis setelah 30 menit tidak aktif.
- **Beranda**: ringkasan jumlah soal, soal direview, soal HOTS (C4–C6), kartu sesi aktif cepat ke Smartboard, template game (*Speed Clash* & *Territory Grid*), 3 soal terbaru, dan panel notifikasi/berbagi soal.
- **Bank Soal**: halaman penuh untuk mengelola seluruh butir soal dengan filter 5 arah (kata kunci, bab, tipe soal, level Bloom C1–C5, status review), pratinjau soal, tambah, edit, dan hapus soal.
- **Sesi Game**: buat sesi game baru, kode room 6 digit otomatis, tampilkan/unduh **QR Room**, serta ubah status sesi.
- **Kelas & Siswa**: kelola kelas, tambah/hapus siswa (dengan NIM/NIS unik & PIN akses), serta tampilkan/unduh **Kartu QR Login Siswa**.
- **Laporan & Pengaturan**: distribusi level Bloom, peringkat kelas, riwayat sesi, ubah profil guru, dan pilih tema warna dashboard.

### 2. Layar Smartboard
- **Beranda Smartboard**: daftar sesi siap dimainkan, pengalih kelas aktif, dan riwayat sesi.
- **Speed Clash**: tampilan soal ukuran besar, 4 pilihan pastel A–D, timer + jeda, modal QR Room, papan peringkat, dan kunci pembahasan.
- **Territory Grid (Rebut Sawah)**: papan sawah 5×5 interaktif untuk 4 tim dengan tingkat kesulitan soal mengikuti nilai petak (`100` C2, `200` C3, `300` C4, `500` Lumbung C5).

### 3. Portal Siswa (DOLAN — Mobile)
- **Otomatis Responsif**: dibuka di HP (`< 768px`) otomatis menampilkan antarmuka mobile DOLAN; di desktop menampilkan Portal Guru.
- **Login Siswa Terproteksi**: siswa wajib masuk menggunakan **NIM/NIS & PIN** atau memindai **QR Kartu Siswa**. Identitas dan kelas terkunci saat masuk room sehingga akun tidak dapat dipakai siswa lain.
- **2 Mode Permainan**: *Speed Clash* (individu — scan QR / kode room, jawab soal berwaktu, hasil & pembahasan) dan *Rebut Sawah* (tim — pilih petak oleh kapten, diskusi & voting suara anggota tim).

---

## Akun Terdaftar

| Peran | Identitas / Email / NIM | Kata Sandi / PIN | Keterangan |
| --- | --- | --- | --- |
| **Dosen / Guru** | `uli@unuha.ac.id` | `dosen123` | Uli Rizki, M.Kom (Universitas Nurul Huda) |
| **Siswa 1** | `2455202098` | `098245` | Muhammad Zuhal Abdillah Ismail (`Informatika 2024`) |
| **Siswa 2** | `2455202099` | `099245` | Bagas (`Informatika 2024`) |

*(Kartu QR masing-masing siswa dapat dibuka & diunduh oleh dosen/guru pada menu **Kelas & siswa** → **QR Kartu**.)*

---

## Struktur Proyek

```text
GameEdu/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── public/
│   └── favicon.svg
├── index.html
├── package.json
├── vite.config.js
├── uji-soal.mjs
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── lib/
    │   ├── auth.js
    │   ├── dataAwal.js
    │   ├── kelas.js
    │   ├── kuis.js
    │   ├── penyimpanan.js
    │   ├── qr.js
    │   ├── sesi.js
    │   ├── smartboard.js
    │   ├── soal.js
    │   └── soalReducer.js
    └── components/
        ├── DaftarSoal.jsx
        ├── FormBuatSesi.jsx
        ├── FormSoal.jsx
        ├── GambarQr.jsx
        ├── HalamanBankSoal.jsx
        ├── HalamanKelas.jsx
        ├── HalamanLaporan.jsx
        ├── HalamanLogin.jsx
        ├── HalamanPengaturan.jsx
        ├── HalamanSesi.jsx
        ├── HeroBanner.jsx
        ├── ImporTerakhir.jsx
        ├── KartuStatistik.jsx
        ├── KartuTemplate.jsx
        ├── ModalQrRoom.jsx
        ├── ModalQrSiswa.jsx
        ├── PanelKanan.jsx
        ├── PratinjauSoal.jsx
        ├── Sidebar.jsx
        ├── siswa/
        │   ├── AplikasiSiswa.jsx
        │   ├── BerandaSiswa.jsx
        │   ├── JoinRoomSiswa.jsx
        │   ├── LayarHasilSiswa.jsx
        │   ├── LayarSoalSiswa.jsx
        │   ├── LoginSiswa.jsx
        │   ├── PemindaiQr.jsx
        │   ├── SplashDolan.jsx
        │   ├── TerritoryDiskusiSiswa.jsx
        │   └── TerritoryKaptenSiswa.jsx
        └── smartboard/
            ├── AplikasiSmartboard.jsx
            ├── BerandaSmartboard.jsx
            ├── LayarRebutSawah.jsx
            └── LayarSpeedClash.jsx
```

---

## Cara Menjalankan

### 1. Mode Pengembangan Lokal (Laptop)
```bash
npm install
npm run dev
```
Buka `http://localhost:5173` di browser.

### 2. Mode HTTPS Lokal (Uji Scan QR Kamera Langsung di HP)
Pastikan laptop dan HP berada pada Wi-Fi/hotspot yang sama (profil jaringan **Private**), lalu jalankan:
```bash
npm run dev:hp
```
Buka alamat `https://<IP-LAPTOP>:5173` di browser HP (klik *Lanjutan / Advanced → Lanjutkan* saat peringatan sertifikat lokal muncul).

### 3. Mode Preview Produksi Lokal
Untuk mencoba hasil build produksi (`dist/`) secara lokal sebelum deploy:
```bash
npm run build
npm run preview
```
Buka alamat yang tampil di terminal (biasanya `http://localhost:4173`).

### 4. Pengujian Fungsi Murni & Linter
```bash
node uji-soal.mjs
npm run lint
```

---

## Deploy & Live Preview (GitHub Pages)

Repository ini sudah dilengkapi workflow otomatis di `.github/workflows/deploy.yml`:

1. Buat repository baru bernama **`GameEdu`** dengan visibility **Public** di GitHub.
2. Push folder `GameEdu` ke branch `main`.
3. Buka menu **Settings → Pages** pada repository GitHub Anda.
4. Pada bagian **Build and deployment → Source**, pilih **GitHub Actions**.
5. Tunggu ~1 menit sampai workflow selesai, maka aplikasi langsung dapat dibuka secara online (sudah **HTTPS**, sehingga kamera scan QR di HP langsung aktif) di:
   [https://zuhalaabdillah.github.io/GameEdu/](https://zuhalaabdillah.github.io/GameEdu/)
