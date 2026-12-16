# Dokumentasi Event Realtime (Socket.io) — DOLAN

Kontrak event realtime bersama antara **Smartboard (`/arena`)**, **Server API (`api/src/realtime/index.js`)**, dan **Aplikasi Siswa (`/siswa` / Pemrograman Mobile)**.

Server Socket.io berjalan aktif pada host & port yang sama dengan REST API (`http://localhost:3000`, endpoint cek kesehatan: `GET /api/health` → `{ "status": "ok", "realtime": true }`).

## Aturan Keamanan Wajib

1. **Kunci jawaban tidak pernah dikirim** pada event `question:show` maupun `GET /api/mobile/sesi/:sesiId/state`. Kunci & pembahasan baru dikirim setelah siswa mengirim jawaban atau host memicu `answer:reveal`.
2. **Perhitungan poin, eliminasi/revival, dan giliran tim selalu dilakukan di server** (`api/src/realtime/gameEngine.js`). Aplikasi siswa hanya mengirim pilihan jawaban dan waktu respons (`waktuMs`).

## Daftar Event

| Event | Arah | Payload | Keterangan |
| --- | --- | --- | --- |
| `room:join` | HP / Smartboard → Server | `{ "kodeRoom": "482913", "token": "<jwt>" }` | Bergabung ke room sesi terautentikasi JWT |
| `room:player-joined` | Server → Room | `{ "nama": "Muhammad Zuhal...", "tim": "A" }` | Notifikasi peserta masuk ke layar kelas |
| `game:start` | Smartboard → Server | `{ "sesiId": 1 }` | Host memulai permainan |
| `question:show` | Server → Semua | `{ "nomor": 1, "teks": "...", "opsi": [...], "durasiDetik": 30 }` | Menampilkan soal serentak (tanpa kunci) |
| `answer:submit` | HP → Server | `{ "soalId": 2, "opsiId": 5, "waktuMs": 6400 }` | Siswa mengirim jawaban |
| `answer:count` | Server → Room | `{ "soalId": 2, "sudah": 1, "total": 2 }` | Jumlah siswa yang sudah menjawab |
| `answer:reveal` | Smartboard → Server | `{ "sesiId": 1, "soalId": 2 }` | Host membuka kunci jawaban |
| `answer:result` | Server → HP | `{ "benar": true, "poin": 140, "kunci": "B", "pembahasan": "..." }` | Hasil & pembahasan pribadi siswa |
| `leaderboard:update` | Server → Semua | `[{ "nama": "...", "poin": 950 }]` | Pembaruan papan peringkat |
| `sawah:pick` | HP Kapten → Server | `{ "sesiId": 2, "baris": 1, "kolom": 2 }` | Kapten memilih petak sawah 5×5 |
| `sawah:update` | Server → Semua | `{ "petak": [...], "timGiliran": "B" }` | Sinkronisasi kepemilikan papan 5×5 & suara tim |
| `question:next` | Smartboard → Server | `{ "sesiId": 1 }` | Host melanjutkan ke soal berikutnya |
| `game:end` | Server → Semua | `{ "juara": "...", "skorAkhir": [...] }` | Menutup sesi dan menampilkan hasil akhir |
| `room:sync` | Server → Semua | `{ "sesiId": 1, "event": "...", "waktu": 173... }` | Sinyal sinkronisasi instan ke Smartboard & HP siswa |
