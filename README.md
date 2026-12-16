# DOLAN · GameEdu — Kelompok ZB

Aplikasi **DOLAN (Digital Olah Logika Ajar Nusantara)** untuk tugas **Pemrograman Web II**, Program Studi Informatika, Universitas Nurul Huda.

- **Dosen Pengampu**: Uli Rizki, M.Kom
- **Mata Pelajaran / Konten**: Informatika (React, DOM, Event, REST API, Basis Data MySQL, Algoritma)
- **Live Preview (GitHub Pages — Mode Dummy)**: [https://zuhalaabdillah.github.io/GameEdu/](https://zuhalaabdillah.github.io/GameEdu/)

---

## Anggota & Pembagian Tugas Kelompok ZB

| No | Nama | NIM | Peran | Tanggung Jawab Utama |
| --- | --- | --- | --- | --- |
| 1 | **Muhammad Zuhal Abdillah Ismail** | `2455202098` | Ketua & Lead Developer | Arsitektur monorepo (`api/`, `web/`, `docs/`), skema & seed MySQL 12 tabel ERD, seluruh REST API Express (`auth`, `kuis`, `soal`, `kelas`, `siswa`, `sesi`, `petak_sawah`, `laporan`, `/api/mobile/*`), engine realtime Socket.io & logika game server-authoritative (`gameEngine.js`), modularisasi CSS (`tokens`, `base`, `guru`, `arena`, `mobile`), React Router (`/login`, `/guru/*`, `/arena/*`, `/siswa/*`), `services/api.js` (mode MySQL & `PAKAI_DUMMY`), `services/socket.js`, seluruh layar **Smartboard** (*Speed Clash* & *Rebut Sawah* 5×5), seluruh **11 layar Mobile Siswa**, dokumentasi API/Postman, serta konfigurasi deploy GitHub Pages. |
| 2 | **Bagas** | `2455202099` | Anggota & Frontend Support | Halaman **Kelas & Siswa** (`kode_gabung` & `tim_default` A–D), halaman **Laporan** (grafik akurasi Bloom & deteksi miskonsepsi), halaman **Pengaturan** (profil guru, tema warna, pairing Smartboard), penyusunan butir soal Informatika di `data/dummy.js`, uji coba responsivitas HP/desktop, serta penyempurnaan `README.md`. |

**Akun GitHub Tim**: `@ZuhalAAbdillah` (Ketua & Lead Developer), `@MACHSANWICAKSONO`, `@REZALPERMADI`, dan Yoga Pradika.

---

## Cakupan 23 Layar Fungsional

1. **Dashboard Guru (`/guru/*`) — 8 Layar**: Beranda, Bank Soal (Kuis → Soal → Opsi + Bloom bar), Form Tambah/Edit Soal mandiri, Sesi Game, Wizard Buat Sesi mandiri, Kelas & Siswa (impor CSV & bagi tim acak), Laporan (grafik C1–C5, miskonsepsi, ekspor Excel/PDF), dan Pengaturan (profil, smartboard terhubung, preferensi, tema, UU PDP).
2. **Smartboard Arena (`/arena/*` & `/login`) — 4 Layar**: Login & Pairing QR 60 detik, Beranda Smartboard, Host View *Speed Clash*, dan Papan 5×5 *Rebut Sawah / Territory Grid* (tersimpan ke MySQL `petak_sawah`).
3. **Mobile Siswa (`/siswa/*`) — 11 Layar + Profil**: Splash & Login Kode Kelas + NIM/NIS, Beranda Siswa, Join Room + Pindai QR kamera, Live *Speed Clash* & Hasil per soal, Latihan Mandiri (daftar, soal + pemilih keyakinan, hasil + deteksi miskonsepsi), Peringkat Siswa/Tim + Podium, serta *Rebut Sawah* (Kapten pilih petak + Diskusi & voting tim).

---

## Struktur Repositori

```text
GameEdu/
├── .github/workflows/deploy.yml       # Deploy otomatis web/ ke GitHub Pages (mode dummy)
├── api/                               # Backend Express 5 + Socket.io + MySQL 2 (12 tabel ERD)
│   ├── database/                      # schema.sql, seed.sql, setup.js
│   └── src/                           # routes/, controllers/, models/, middleware/, realtime/
├── web/                               # Frontend React + Vite + React Router (23 layar)
│   └── src/
│       ├── router.jsx                 # /login, /guru/*, /arena/*, /siswa/*
│       ├── layouts/                   # GuruLayout, ArenaLayout, SiswaLayout
│       ├── pages/                     # guru/, arena/, siswa/
│       ├── components/                # ui/, guru/, arena/
│       ├── styles/                    # tokens.css, base.css, guru.css, arena.css, mobile.css
│       ├── services/                  # api.js (MySQL + PAKAI_DUMMY) & socket.js
│       ├── hooks/                     # useKuis, useSesi, useArena
│       └── data/dummy.js              # Data Informatika selaras 12 tabel ERD
├── docs/                              # API.md, EVENTS.md, dolan.postman_collection.json
└── README.md
```

---

## Akun Terdaftar (Seed MySQL & Mode Dummy)

- **Dosen / Guru**: `uli@unuha.ac.id` / `dosen123` (*Uli Rizki, M.Kom*)
- **Pairing Smartboard (`/arena`)**: `K7Q-29D`
- **Siswa (`/siswa`) — Kelas `Informatika 2024` (Kode kelas `KLS-7Q2`)**:
  - **Muhammad Zuhal Abdillah Ismail** — NIM `2455202098` (Tim A · Komering)
  - **Bagas** — NIM `2455202099` (Tim B · Ogan)
- **Room Aktif Awal**: `482913` (*Speed Clash*) & `615207` (*Rebut Sawah*)

---

## Cara Menjalankan Lokal (Full-Stack MySQL)

Pastikan **MySQL (Laragon/XAMPP)** aktif dan gunakan **Node.js v20+** lewat **PowerShell** / Terminal VS Code.

### 1. Siapkan Database & Jalankan Backend (`api/`)
```powershell
cd api
npm install
npm run db:setup
npm run dev
```
Server REST API + Socket.io realtime aktif di `http://localhost:3000`.

### 2. Jalankan Frontend (`web/`)
Buka terminal kedua:
```powershell
cd web
npm install
npm run dev
```
Buka di browser:
- **Dashboard Guru**: `http://localhost:5173/guru` (otomatis ke `/login` jika belum masuk)
- **Smartboard Arena**: `http://localhost:5173/arena`
- **Aplikasi Mobile Siswa**: `http://localhost:5173/siswa`

### 3. Lint, Pengujian Otomatis & Build Produksi
```powershell
cd api; npm run lint; npm test
cd ..\web; npm run lint; npm run build
```
