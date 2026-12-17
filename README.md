# DOLAN · GameEdu — Kelompok ZB

Aplikasi **DOLAN (Digital Olah Logika Ajar Nusantara)** — platform kuis interaktif kelas berbasis web untuk tugas **Pemrograman Web II**, Program Studi Informatika, Universitas Nurul Huda.

- **Dosen Pengampu**: Uli Rizki, M.Kom
- **Mata Pelajaran / Konten**: Informatika (React, DOM, Event Handling, REST API, Basis Data MySQL, Algoritma)
- **Live Preview UI (GitHub Pages)**: [https://zuhalaabdillah.github.io/GameEdu/](https://zuhalaabdillah.github.io/GameEdu/)
  *(Catatan: GitHub Pages adalah static hosting tanpa Node.js/MySQL sehingga otomatis berjalan pada mode preview statis `PAKAI_DUMMY=true`. Untuk uji penuh database MySQL 12 tabel & Socket.io realtime, jalankan lokal mengikuti panduan di bawah.)*

---

## Anggota & Pembagian Tugas Kelompok ZB

| No | Nama & GitHub | NIM | Branch | Peran | Tanggung Jawab Utama |
| --- | --- | --- | --- | --- | --- |
| 1 | **Muhammad Zuhal Abdillah Ismail** ([@ZuhalAAbdillah](https://github.com/ZuhalAAbdillah)) | `2455202098` | `main` | Ketua & Lead Developer | Seluruh arsitektur monorepo (`api/`, `web/`, `docs/`), perancangan & seed MySQL (12 tabel, 84 kolom, 19 FK, 9 `CHECK` constraint sesuai ERD), seluruh REST API Express 5 (`auth`, `kuis`, `soal`, `kelas`, `siswa`, `sesi`, `petak_sawah`, `laporan`, `/api/mobile/*`), engine realtime Socket.io & logika game server-authoritative (*Speed Clash* & *Rebut Sawah* 5×5), seluruh 23 layar frontend React (Dashboard Guru, Smartboard Arena, & Mobile Siswa), modularisasi CSS, `services/api.js` & `socket.js`, dokumentasi API/EVENTS/Postman, suite pengujian otomatis (`npm test` · 37 cek), serta konfigurasi deploy GitHub Pages. |
| 2 | **Achsan Wicaksono** ([@MACHSANWICAKSONO](https://github.com/MACHSANWICAKSONO)) | *diisi via PR* | `feat/achsan` | Anggota | Pengujian fungsional & dukungan dokumentasi / presentasi. |
| 3 | **Rezal Permadi** ([@REZALPERMADI](https://github.com/REZALPERMADI)) | *diisi via PR* | `feat/rezal` | Anggota | Pengujian fungsional & dukungan dokumentasi / presentasi. |
| 4 | **Yoga Pradika** ([@Yogapradika](https://github.com/Yogapradika)) | *diisi via PR* | `feat/yoga` | Anggota | Pengujian fungsional & dukungan dokumentasi / presentasi. |
| 5 | **Mustofa** ([@mustofa717](https://github.com/mustofa717)) | *diisi via PR* | `feat/mustofa` | Anggota | Pengujian fungsional & dukungan dokumentasi / presentasi. |

### Alur Kerja Branch
- **`main`**: Branch utama produksi & sumber auto-deploy GitHub Pages (dikelola oleh Lead Developer).
- **`feat/achsan`**, **`feat/rezal`**, **`feat/yoga`**, **`feat/mustofa`**: Branch kontribusi masing-masing anggota untuk mengirim perubahan melalui **Pull Request → `main`**.

---

## Fitur Utama & Logika Game (100% Real Server-Authoritative)

1. **Dashboard Guru (`/guru/*`) — 8 Layar**:
   - Beranda ringkasan kelas, Bank Soal (Kuis → Soal → Opsi + distribusi Bloom `C1`–`C6`), Form Tambah/Edit Soal (Pilihan Ganda, Benar/Salah, Isian Singkat), Sesi Game, Wizard Buat Sesi, Kelas & Siswa (`kode_gabung`, impor CSV, bagi tim A–D), Laporan (grafik akurasi Bloom, deteksi miskonsepsi *yakin tapi salah*, ekspor Excel CSV & PDF), serta Pengaturan (profil guru, pairing smartboard, preferensi, tema, UU PDP).
2. **Smartboard Arena (`/arena/*` & `/login`) — 4 Layar**:
   - Login akun & Pairing QR Smartboard, Beranda Smartboard (filter sesi per kelas), serta layar live game:
   - **Speed Clash**: Dimulai dari **Lobby tunggu (`menunggu`)** agar siswa sempat masuk sebelum timer berjalan, guru menekan **Mulai permainan**, validasi ketat server (menolak jawaban saat lobby/jeda/waktu habis), **auto-reveal** otomatis saat timer habis atau semua peserta menjawab, bonus kecepatan, **Mode Arena (Eliminasi + Revival `+75` poin)**, dan rekap distribusi jawaban kelas nyata dari MySQL.
   - **Rebut Sawah / Territory Grid (5×5)**: Papan awal adil (**1 petak sudut bernilai 100 poin** per tim aktif), giliran otomatis hanya berputar di tim yang memiliki pemain (anti-macet), validasi petak bersebelahan & fallback anti-deadlock bila terkepung, soal tidak berulang sesuai level Bloom (`100→C2`, `200→C3`, `300→C4`, `500→C5`), voting tim realtime, **auto-timeout** penilaian suara mayoritas, dan persistensi ke tabel `petak_sawah`.
3. **Mobile Siswa (`/siswa/*`) — 11 Layar + Profil**:
   - Login Kode Kelas + NIM/NIS, Beranda Siswa (sesi aktif & statistik nyata), Gabung Room + pindai QR kamera (`BarcodeDetector`), Live *Speed Clash* (lobby, jawab, hasil, podium), Live *Rebut Sawah* (pilih petak, diskusi & voting tim, hasil giliran lawan), **Latihan Mandiri** (filter topik dinamis, pemilih keyakinan `Ragu / Cukup yakin / Yakin`, hasil + deteksi miskonsepsi), Peringkat Siswa & Tim (filter `Minggu ini / Bulan ini / Semua`), dan Profil.
4. **Keamanan & Realtime (Socket.io)**:
   - Password guru di-hash `bcrypt`, autentikasi JWT terpisah (`authGuru` & `authSiswa`), seluruh query memakai *prepared statement* (`?`) anti SQL Injection, validasi kepemilikan `guru_id`, kunci jawaban (`is_kunci`) & `pembahasan` tidak pernah dikirim ke siswa sebelum jawab/reveal, serta verifikasi kelas & pemilik room pada Socket.io `room:join` sebelum masuk room.

---

## Struktur Repositori

```text
GameEdu/
├── .github/workflows/deploy.yml       # Deploy otomatis web/ ke GitHub Pages (mode preview)
├── api/                               # Backend Express 5 + Socket.io + MySQL 2 (12 tabel ERD)
│   ├── database/                      # schema.sql, seed.sql, setup.js
│   ├── scripts/                       # verify-all.mjs (37 pengujian otomatis end-to-end)
│   └── src/                           # config/, routes/, controllers/, models/, middleware/, realtime/
├── web/                               # Frontend React + Vite + React Router (23 layar)
│   └── src/
│       ├── router.jsx                 # /login, /guru/*, /arena/*, /siswa/*
│       ├── layouts/                   # GuruLayout, ArenaLayout, SiswaLayout
│       ├── pages/                     # guru/, arena/, siswa/
│       ├── components/                # ui/, guru/, arena/
│       ├── styles/                    # tokens.css, base.css, guru.css, arena.css, mobile.css
│       ├── services/                  # api.js (MySQL + PAKAI_DUMMY) & socket.js
│       ├── hooks/                     # useKuis, useSesi, useArena
│       ├── theme/                     # tokens.js (warna tetap tim A–D)
│       └── data/dummy.js              # Data Informatika selaras 12 tabel ERD
├── docs/                              # API.md, EVENTS.md, dolan.postman_collection.json
└── README.md
```

---

## Akun Uji Terdaftar (Seed MySQL & Mode Preview)

- **Dosen / Guru**: `uli@unuha.ac.id` / `dosen123` (*Uli Rizki, M.Kom*)
- **Pairing Smartboard (`/arena`)**: `K7Q-29D`
- **Siswa (`/siswa`) — Kelas `Informatika 2024` (Kode kelas `KLS-7Q2`)**:
  - `2455202098` — Muhammad Zuhal Abdillah Ismail (Tim A · Komering)
  - `2455202099` — Bagas (Tim B · Ogan)
- **Room Aktif Awal**: `482913` (*Speed Clash*) & `615207` (*Rebut Sawah*)

---

## Cara Menjalankan Lokal (Full-Stack MySQL + Socket.io)

Pastikan **MySQL 8 (Laragon/XAMPP)** aktif dan gunakan **Node.js v20+** lewat **PowerShell** / Terminal VS Code.

### 1. Siapkan Database & Jalankan Backend (`api/`)
```powershell
cd api
copy .env.example .env
npm install
npm run db:setup
npm run dev
```
Server REST API + Socket.io aktif di `http://localhost:3000` (cek `GET /api/health` → `{ "status": "ok", "realtime": true }`).
*(Atau impor manual sesuai panduan: `mysql -u root -p < api/database/schema.sql` dan `mysql -u root -p dolan < api/database/seed.sql`.)*

### 2. Jalankan Frontend (`web/`)
Buka terminal kedua:
```powershell
cd web
copy .env.example .env
npm install
npm run dev
```
*(Untuk uji dari HP di Wi-Fi/hotspot yang sama, ubah `VITE_API_URL=http://<IP-LAPTOP>:3000` di `web/.env` lalu jalankan `npm run dev -- --host`.)*

Buka di browser:
- **Dashboard Guru**: `http://localhost:5173/guru` (otomatis ke `/login` jika belum masuk)
- **Smartboard Arena**: `http://localhost:5173/arena`
- **Aplikasi Mobile Siswa**: `http://localhost:5173/siswa`

### 3. Lint, Pengujian Otomatis & Build Produksi
```powershell
# Pastikan backend (npm run dev) sedang berjalan saat menjalankan npm test
cd api; npm run lint; npm test
cd ..\web; npm run lint; npm run build
```
