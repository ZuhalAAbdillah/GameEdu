# Dokumentasi REST API — DOLAN (Kelompok ZB)

Dokumen ini menjadi kontrak resmi antara **Backend API (`api/`)**, **Frontend Web Guru & Smartboard (`web/`)**, serta **Aplikasi Mobile Siswa (`/siswa/*` & tim Mobile)** sesuai ERD 12 tabel DOLAN.

- **Base URL Lokal**: `http://localhost:3000/api`
- **Base URL LAN (uji dari HP di Wi-Fi sama)**: `http://<IP-LAPTOP>:3000/api`
- **Format Respons Seragam**:
  - Berhasil: `{ "data": ..., "pesan": "..." }`
  - Gagal: `{ "data": null, "pesan": "..." }`
- **Autentikasi Header**: `Authorization: Bearer <token>`
  - 🔒 Token Guru (diperoleh dari `POST /api/auth/login` atau `POST /api/auth/pairing`)
  - 🔑 Token Siswa (diperoleh dari `POST /api/mobile/masuk`)

## Warna Tim Wajib (A–D)

| Tim | Nama | Background (`bg`) | Teks (`fg`) |
| --- | --- | --- | --- |
| `A` | Komering | `#A5B4FC` | `#1E1B4B` |
| `B` | Ogan | `#FDBA74` | `#431407` |
| `C` | Lematang | `#5EEAD4` | `#042F2E` |
| `D` | Musi | `#F9A8D4` | `#500724` |

---

## 1. Endpoint Web Guru & Smartboard

### `GET /api/health`
Cek status server API.
- **200**: `{ "data": { "status": "ok", "realtime": true }, "pesan": "API DOLAN aktif." }`

### Autentikasi, Profil & Smartboard
| Method | Endpoint | Body / Keterangan | Status |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | `{ "email": "uli@unuha.ac.id", "password": "dosen123" }` → mengembalikan `{ token, guru }` | `200` / `401` |
| `GET` | `/api/auth/pairing-aktif` | Mengambil kode pairing & nama ruang Smartboard aktif untuk layar `/arena` | `200` / `404` |
| `POST` | `/api/auth/pairing` | `{ "kodePairing": "K7Q-29D" }` → menghubungkan Smartboard & mengembalikan `{ token, smartboard, guru }` | `200` / `404` |
| `PUT` | `/api/auth/profil` 🔒 | `{ "nama", "email", "mapel", "sekolah" }` → memperbarui profil dosen/guru di tabel `guru` | `200` / `400` / `409` |
| `GET` | `/api/auth/smartboard` 🔒 | Mengambil daftar perangkat smartboard terhubung milik guru | `200` |
| `POST` | `/api/auth/smartboard` 🔒 | `{ "nama": "Smartboard Lab Informatika 2" }` → membuat perangkat baru beserta `kodePairing` otomatis | `201` / `400` |
| `DELETE` | `/api/auth/smartboard/:id` 🔒 | Memutuskan koneksi perangkat smartboard | `200` / `404` |

### Kuis & Soal 🔒
| Method | Endpoint | Body / Keterangan | Status |
| --- | --- | --- | --- |
| `GET` | `/api/kuis` | Ambil semua kuis milik guru beserta `soal` & `opsi` | `200` |
| `POST` | `/api/kuis` | `{ "judul", "mapel", "bab", "kelasSasaran", "status" }` | `201` / `400` |
| `GET` | `/api/kuis/:id` | Detail 1 kuis + soal | `200` / `404` |
| `PUT` | `/api/kuis/:id` | Ubah judul/bab/kelasSasaran/status (`draf`/`siap`) | `200` / `404` |
| `DELETE` | `/api/kuis/:id` | Hapus kuis (cascade soal & opsi) | `200` / `404` |
| `POST` | `/api/soal` | `{ "kuisId", "tipe": "pilihan_ganda"\|"benar_salah"\|"isian", "teks", "bloom", "kesulitan", "durasiDetik", "pembahasan", "opsi": [{ "huruf", "teks", "isKunci" }], "kunciIsian" }` | `201` / `400` |
| `PUT` | `/api/soal/:id` | Ubah butir soal & opsi (wajib tepat 1 kunci untuk PG/BS) | `200` / `400` / `404` |
| `DELETE` | `/api/soal/:id` | Hapus butir soal | `200` / `404` |

### Kelas & Siswa 🔒
| Method | Endpoint | Body / Keterangan | Status |
| --- | --- | --- | --- |
| `GET` | `/api/kelas` | Daftar kelas beserta daftar siswa | `200` |
| `POST` | `/api/kelas` | `{ "nama", "tahunAjaran" }` (`kodeGabung` dibuat otomatis) | `201` / `400` |
| `PUT` | `/api/kelas/:id` | `{ "nama", "tahunAjaran" }` | `200` / `404` |
| `DELETE` | `/api/kelas/:id` | Hapus kelas | `200` / `404` |
| `GET` | `/api/kelas/:id/siswa` | Daftar siswa satu kelas | `200` / `404` |
| `POST` | `/api/kelas/:id/siswa` | `{ "nama", "nis", "timDefault": "A"\|"B"\|"C"\|"D" }` | `201` / `400` / `409` |
| `PUT` | `/api/siswa/:id` | `{ "nama", "nis", "timDefault" }` | `200` / `404` / `409` |
| `DELETE` | `/api/siswa/:id` | Hapus siswa | `200` / `404` |

### Sesi Game, Papan Rebut Sawah & Laporan 🔒
| Method | Endpoint | Body / Keterangan | Status |
| --- | --- | --- | --- |
| `GET` | `/api/sesi?status=` | Daftar sesi (`status`: `draf`/`terjadwal`/`berlangsung`/`selesai`) | `200` |
| `POST` | `/api/sesi` | `{ "kuisId", "kelasId", "nama", "template": "speed_clash"\|"rebut_sawah", "mode": "latihan"\|"arena" }` → menghasilkan `kodeRoom` 6 digit (otomatis buat 25 petak jika `rebut_sawah`) | `201` / `400` |
| `PUT` | `/api/sesi/:id` | Ubah `nama`, `kuisId`, `kelasId`, `template`, `mode`, `status`, atau `jadwal` (otomatis inisialisasi 25 `petak_sawah` bila diubah ke `rebut_sawah`) | `200` / `404` |
| `DELETE` | `/api/sesi/:id` | Hapus sesi | `200` / `404` |
| `GET` | `/api/sesi/:id/papan` | Ambil kondisi papan 5×5 (`petak_sawah`) untuk sesi `rebut_sawah` | `200` / `404` |
| `PUT` | `/api/sesi/:id/papan` | Simpan klaim petak `{ "baris": 0..4, "kolom": 0..4, "timPemilik": "A"\|"B"\|"C"\|"D" }` atau reset papan `{ "reset": true }` | `200` / `400` / `404` |
| `GET` | `/api/sesi/:id/status` | Status live sesi untuk Smartboard: `state` gameEngine (termasuk `timAktif`, `fase`, `hasilTerakhir`), daftar `peserta` (`peserta_sesi`), `menjawabPerSoal`, `distribusiOpsi` (`A/B/C/D`, `benar`, `salah`), dan `papan` | `200` / `404` |
| `POST` | `/api/sesi/:id/aksi` | Kontrol host Smartboard (`aksi`: `mulai` \| `jeda` \| `buka_jawaban` \| `lanjut_soal` \| `selesai` \| `ulang` \| `ganti_giliran`) | `200` / `400` / `404` |
| `POST` | `/api/sesi/:id/poin` | `{ "siswaId", "tambahan": 100 }` → menambah poin langsung ke `peserta_sesi` | `200` / `400` / `404` |
| `GET` | `/api/laporan/kelas/:id?kuisId=&periode=` | Rekap akurasi per level Bloom (`C1`–`C6`), `siswaAktif`, `persenPartisipasi`, peringkat siswa, dan soal sulit/miskonsepsi (`persenBenar` + `jumlahYakinSalah`). Gunakan `:id = 0` untuk semua kelas; `periode`: `semester` \| `bulan` \| `minggu` | `200` |

---

## 2. Endpoint Aplikasi Mobile Siswa (`/api/mobile`)

### `POST /api/mobile/masuk`
Siswa masuk dengan kode gabung kelas dan NIM/NIS.
- **Body**:
  ```json
  { "kodeKelas": "KLS-7Q2", "nis": "2455202098" }
  ```
- **200**:
  ```json
  {
    "data": {
      "token": "eyJhbGciOi...",
      "siswa": {
        "id": 101,
        "kelasId": 1,
        "nama": "Muhammad Zuhal Abdillah Ismail",
        "nis": "2455202098",
        "kelasNama": "Informatika 2024",
        "timDefault": "A"
      }
    },
    "pesan": "Berhasil masuk."
  }
  ```
- **404**: `{ "data": null, "pesan": "Kode kelas atau NIS tidak ditemukan." }`

### `GET /api/mobile/beranda` 🔑
Mengembalikan sesi aktif di kelas siswa (`berlangsung` / `terjadwal`), statistik (`totalPoin`, `akurasi`, `totalLatihan`), dan 3 riwayat latihan terakhir.

### `POST /api/mobile/sesi/gabung` 🔑
Bergabung ke sesi room kelas yang sedang berlangsung/terjadwal. Soal dikirim **tanpa kunci jawaban dan pembahasan**.
- **Body**: `{ "kodeRoom": "482913" }`
- **200**: `{ "data": { "sesi": { ... }, "tim": "A", "poinSesi": 0, "soal": [ ... ], "papan": [ ... ] }, "pesan": "Berhasil bergabung ke sesi." }`
- **400 / 403 / 404**: ditolak bila sesi sudah selesai, masih draf, bukan kelas siswa, atau kode room tidak ditemukan.

### `GET /api/mobile/sesi/:sesiId/state` 🔑
Sinkronisasi status live permainan dari server untuk perangkat siswa (fase aktif, soal aktif tanpa kunci, sisa detik, status eliminasi/revival, peringkat, papan sawah, giliran tim, dan rekap suara tim).

### `POST /api/mobile/sesi/:sesiId/jawab` 🔑
Mengirim jawaban siswa pada sesi live *Speed Clash*. Penilaian benar/salah, poin kecepatan, serta logika **Mode Arena (Eliminasi & Revival pada `peserta_sesi.tereliminasi`)** dihitung di server dan dicatat ke tabel `jawaban` & `peserta_sesi`.
- **Body**: `{ "soalId": 2, "opsiId": 22, "isian": null, "waktuMs": 6000 }`
- **200**: `{ "data": { "benar": true, "poinTambahan": 138, "totalPoinSesi": 138, "peringkat": 1, "tereliminasi": false, "revived": false, "kunci": "B. Melalui props", "pembahasan": "..." }, "pesan": "Jawaban sesi dicatat." }`
- **409**: ditolak jika soal yang sama sudah pernah dijawab pada sesi tersebut.

### `POST /api/mobile/sesi/:sesiId/sawah/pilih` 🔑
Kapten tim yang sedang mendapat giliran memilih petak bertanda tunas `(baris, kolom)` untuk membuka fase diskusi tim secara serentak di Smartboard dan seluruh perangkat siswa.
- **Body**: `{ "baris": 1, "kolom": 1 }`

### `POST /api/mobile/sesi/:sesiId/sawah/vote` 🔑
Anggota tim aktif mengirim suara pilihan (`A`/`B`/`C`/`D`) saat fase diskusi *Rebut Sawah* agar hitung suara tersinkron ke seluruh anggota tim dan Smartboard.
- **Body**: `{ "huruf": "C" }`

### `POST /api/mobile/sesi/:sesiId/sawah/klaim` 🔑
Kapten tim aktif mengirim jawaban akhir untuk merebut petak `(baris, kolom)`. Server memvalidasi giliran tim & ketetanggaan petak, menilai jawaban, mencatat ke `jawaban`, memperbarui `petak_sawah` & poin tim di `peserta_sesi`, lalu memajukan giliran & ronde untuk semua layar.
- **Body**: `{ "baris": 1, "kolom": 1, "soalId": 7, "opsiId": 73, "isian": null, "waktuMs": 12000 }`
- **200**: `{ "data": { "benar": true, "tim": "A", "nilai": 300, "kunci": "...", "pembahasan": "...", "papan": [ ... ], "state": { ... } }, "pesan": "Jawaban tim diproses." }`

### `GET /api/mobile/latihan` 🔑
Daftar kuis berstatus `siap` untuk kelas siswa.

### `POST /api/mobile/latihan/:kuisId/mulai` 🔑
Memulai percobaan latihan mandiri pada kuis berstatus `siap`. Mengembalikan `percobaanId`, `kuisJudul`, dan daftar soal **tanpa kunci jawaban**.

### `POST /api/mobile/latihan/percobaan/:id/jawab` 🔑
Mengirim jawaban satu soal + tingkat keyakinan (`ragu` / `cukup` / `yakin`). Dilindungi guard duplikat (`409` jika soal sudah dijawab pada percobaan yang sama).
- **Body**:
  ```json
  { "soalId": 2, "opsiId": 22, "isian": null, "waktuMs": 8500, "yakin": "yakin" }
  ```
- **200**: `{ "data": { "benar": true, "kunci": "B. Melalui props", "pembahasan": "..." }, "pesan": "Jawaban dicatat." }`

### `GET /api/mobile/latihan/percobaan/:id/hasil` 🔑
Mengembalikan skor percobaan, akurasi per level Bloom (`akurasiPerBloom`), daftar soal salah (`soalSalah`), dan seluruh urutan jawaban (`daftarJawaban`) untuk grid nomor hasil.

### `GET /api/mobile/peringkat?periode=minggu` 🔑
Mengembalikan papan peringkat siswa dan agregasi poin tim (A–D) di kelas siswa.

---

## Riwayat Perubahan

- **v1.2.0** — Pembaruan game real 100%: *Speed Clash* dimulai dari lobby `menunggu`, auto-reveal saat timer habis atau semua peserta menjawab, serta statistik `distribusiOpsi` nyata; *Rebut Sawah* mulai dari papan awal adil (1 petak sudut per tim aktif), giliran tim aktif dinamis, anti-deadlock, soal tidak berulang, dan auto-timeout suara mayoritas; filter `periode` (`minggu` / `bulan` / `semua`) pada `GET /api/mobile/peringkat`; penguatan 9 `CHECK` constraint ERD di MySQL & verifikasi kepemilikan room pada Socket.io `room:join`.
- **v1.1.0** — Penambahan endpoint profil guru (`PUT /api/auth/profil`), manajemen smartboard (`GET/POST/DELETE /api/auth/smartboard`), persistensi papan 5×5 Rebut Sawah (`GET/PUT /api/sesi/:id/papan`), filter laporan (`kuisId`, `periode`), serta perluasan respons `gabungSesi` & `hasilLatihan` untuk 11 layar Mobile Siswa.
- **v1.0.0** — Rilis awal seluruh endpoint Web Guru dan Mobile API selaras dengan ERD 12 tabel DOLAN.
