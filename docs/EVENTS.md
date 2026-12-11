# Dokumentasi Event Realtime (Socket.io) — DOLAN

Kontrak event realtime bersama antara **Smartboard (`/arena`)**, **Server API (`api/src/realtime/`)**, dan **Aplikasi Siswa (Pemrograman Mobile)**.

## Aturan Keamanan Wajib

1. **Kunci jawaban tidak pernah dikirim** pada event `question:show`. Kunci & pembahasan baru dikirim setelah host memicu `answer:reveal`.
2. **Perhitungan poin selalu dilakukan di server.** Aplikasi siswa hanya mengirim pilihan jawaban dan waktu respons (`waktuMs`).

## Daftar Event

| Event | Arah | Payload | Keterangan |
| --- | --- | --- | --- |
| `room:join` | HP → Server | `{ "kodeRoom": "482913", "token": "<jwt_siswa>" }` | Siswa bergabung ke room sesi |
| `room:player-joined` | Server → Smartboard | `{ "nama": "Muhammad Zuhal...", "tim": "A" }` | Notifikasi peserta masuk ke layar kelas |
| `game:start` | Smartboard → Server | `{ "sesiId": 1 }` | Host memulai permainan |
| `question:show` | Server → Semua | `{ "nomor": 1, "teks": "...", "opsi": [...], "durasiDetik": 30 }` | Menampilkan soal serentak (tanpa kunci) |
| `answer:submit` | HP → Server | `{ "soalId": 2, "opsi": "B", "waktuMs": 6400 }` | Siswa mengirim jawaban |
| `answer:count` | Server → Smartboard | `{ "sudah": 1, "total": 2 }` | Jumlah siswa yang sudah menjawab |
| `answer:reveal` | Smartboard → Server | `{ "soalId": 2 }` | Host membuka kunci jawaban |
| `answer:result` | Server → HP | `{ "benar": true, "poin": 140, "kunci": "B", "pembahasan": "..." }` | Hasil & pembahasan pribadi siswa |
| `leaderboard:update` | Server → Semua | `[{ "nama": "...", "poin": 950 }]` | Pembaruan papan peringkat |
| `sawah:pick` | HP Kapten → Server | `{ "baris": 1, "kolom": 2 }` | Kapten memilih petak sawah 5×5 |
| `sawah:update` | Server → Semua | `{ "petak": [...], "timGiliran": "B" }` | Sinkronisasi kepemilikan papan 5×5 |
| `question:next` | Smartboard → Server | `{}` | Host melanjutkan ke soal berikutnya |
| `game:end` | Server → Semua | `{ "juara": "...", "skorAkhir": [...] }` | Menutup sesi dan menampilkan hasil akhir |
