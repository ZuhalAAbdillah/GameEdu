USE dolan;

-- Password default dosen: dosen123
INSERT INTO guru (id, nama, email, password_hash, mapel, sekolah) VALUES
(1, 'Uli Rizki, M.Kom', 'uli@unuha.ac.id', '$2b$10$fcqUu.AUxzc9Pyvw9/IhIuy6otSKjiQkXkrU5usa55sBZ1.Zq4F3W', 'Informatika', 'Universitas Nurul Huda')
ON DUPLICATE KEY UPDATE nama = VALUES(nama);

INSERT INTO smartboard (id, guru_id, nama, kode_pairing, terakhir_aktif) VALUES
(1, 1, 'Smartboard Lab Informatika 1', 'K7Q-29D', NOW())
ON DUPLICATE KEY UPDATE kode_pairing = VALUES(kode_pairing);

INSERT INTO kelas (id, guru_id, nama, tahun_ajaran, kode_gabung) VALUES
(1, 1, 'Informatika 2024', '2025/2026', 'KLS-7Q2')
ON DUPLICATE KEY UPDATE nama = VALUES(nama);

INSERT INTO siswa (id, kelas_id, nama, nis, tim_default, login_terakhir) VALUES
(101, 1, 'Muhammad Zuhal Abdillah Ismail', '2455202098', 'A', NOW()),
(102, 1, 'Bagas', '2455202099', 'B', NOW())
ON DUPLICATE KEY UPDATE nama = VALUES(nama);

INSERT INTO kuis (id, guru_id, judul, mapel, bab, kelas_sasaran, status) VALUES
(1, 1, 'Komponen, Props & State React', 'Informatika', 'Bab 3 · Komponen & State React', 'IF-2024', 'siap'),
(2, 1, 'DOM, Event Handling & CRUD', 'Informatika', 'Bab 2 · DOM, Event & CRUD', 'IF-2024', 'siap'),
(3, 1, 'Dasar HTML, CSS & JavaScript', 'Informatika', 'Bab 1 · HTML, CSS & JavaScript', 'IF-2024', 'draf')
ON DUPLICATE KEY UPDATE judul = VALUES(judul);

INSERT INTO soal (id, kuis_id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan) VALUES
(1, 3, 'pilihan_ganda', 'Tag HTML yang tepat untuk membuat daftar berurutan (bernomor) adalah?', 'C1', 'mudah', 20, '<ol> (ordered list) digunakan untuk daftar bernomor, sedangkan <ul> untuk daftar simbol.'),
(2, 1, 'pilihan_ganda', 'Di React, bagaimana cara mengirim data dari komponen induk ke komponen anak?', 'C2', 'mudah', 25, 'Aliran data React bersifat satu arah: data turun dari komponen induk ke anak lewat props.'),
(3, 1, 'pilihan_ganda', 'Metode array JavaScript manakah yang menghapus item tanpa memutasi array asli?', 'C3', 'sedang', 30, 'filter() mengembalikan salinan array baru berisi elemen yang lolos syarat tanpa memutasi array asal.'),
(4, 1, 'isian', 'Fungsi apa yang dipanggil di handler submit form React agar halaman tidak reload?', 'C4', 'sulit', 45, 'e.preventDefault() mencegah perilaku bawaan form HTML yang memuat ulang halaman browser.'),
(5, 1, 'benar_salah', 'Memakai index array sebagai prop key pada daftar dinamis aman dan disarankan di React.', 'C2', 'mudah', 20, 'Salah, gunakan ID unik yang stabil seperti item.id agar React tidak keliru memetakan elemen saat item dihapus.'),
(6, 1, 'pilihan_ganda', 'Mengapa penyimpanan ke localStorage ditaruh di useEffect dan bukan di dalam reducer?', 'C5', 'sulit', 50, 'Reducer wajib berupa fungsi murni; efek samping seperti localStorage ditempatkan di useEffect.'),
(7, 2, 'pilihan_ganda', 'Properti DOM manakah yang aman untuk menampilkan teks pengguna agar terhindar dari XSS?', 'C3', 'sedang', 30, 'textContent memperlakukan teks murni sebagai karakter biasa, bukan markup HTML.'),
(8, 2, 'pilihan_ganda', 'Mengapa query SQL pada REST API wajib memakai placeholder (?) daripada menyambung string langsung?', 'C4', 'sedang', 40, 'Placeholder (?) memisahkan perintah SQL dari data masukan sehingga mencegah SQL Injection.')
ON DUPLICATE KEY UPDATE teks = VALUES(teks);

INSERT INTO opsi (id, soal_id, huruf, teks, is_kunci) VALUES
(11, 1, 'A', '<ul>', FALSE),
(12, 1, 'B', '<ol>', TRUE),
(13, 1, 'C', '<li>', FALSE),
(14, 1, 'D', '<dl>', FALSE),
(21, 2, 'A', 'Melalui state lokal', FALSE),
(22, 2, 'B', 'Melalui props', TRUE),
(23, 2, 'C', 'Melalui innerHTML', FALSE),
(24, 2, 'D', 'Melalui localStorage', FALSE),
(31, 3, 'A', 'splice()', FALSE),
(32, 3, 'B', 'push()', FALSE),
(33, 3, 'C', 'filter()', TRUE),
(34, 3, 'D', 'pop()', FALSE),
(41, 4, 'K', 'e.preventDefault()', TRUE),
(51, 5, 'A', 'Benar', FALSE),
(52, 5, 'B', 'Salah', TRUE),
(61, 6, 'A', 'Reducer tidak bisa membaca JSON', FALSE),
(62, 6, 'B', 'Reducer harus murni tanpa efek samping', TRUE),
(63, 6, 'C', 'localStorage hanya jalan saat build', FALSE),
(64, 6, 'D', 'useEffect berjalan lebih lambat', FALSE),
(71, 7, 'A', 'innerHTML', FALSE),
(72, 7, 'B', 'outerHTML', FALSE),
(73, 7, 'C', 'textContent', TRUE),
(74, 7, 'D', 'document.write', FALSE),
(81, 8, 'A', 'Agar ukuran berkas JavaScript lebih kecil', FALSE),
(82, 8, 'B', 'Untuk mencegah serangan SQL Injection', TRUE),
(83, 8, 'C', 'Agar tabel tidak perlu primary key', FALSE),
(84, 8, 'D', 'Karena MySQL menolak tipe string', FALSE)
ON DUPLICATE KEY UPDATE teks = VALUES(teks);

INSERT INTO sesi (id, guru_id, kuis_id, kelas_id, nama, template, mode, kode_room, status, jadwal) VALUES
(1, 1, 1, 1, 'Speed Clash · Komponen React', 'speed_clash', 'latihan', '482913', 'berlangsung', NOW()),
(2, 1, 2, 1, 'Rebut Sawah · DOM & CRUD', 'rebut_sawah', 'arena', '615207', 'terjadwal', NOW()),
(3, 1, 1, 1, 'Evaluasi State & Reducer', 'speed_clash', 'arena', '309441', 'selesai', DATE_SUB(NOW(), INTERVAL 1 DAY))
ON DUPLICATE KEY UPDATE nama = VALUES(nama), status = VALUES(status);

INSERT INTO peserta_sesi (id, sesi_id, siswa_id, tim, poin, tereliminasi) VALUES
(1, 3, 101, 'A', 950, FALSE),
(2, 3, 102, 'B', 910, FALSE)
ON DUPLICATE KEY UPDATE poin = VALUES(poin);

INSERT INTO petak_sawah (sesi_id, baris, kolom, nilai, tim_pemilik) VALUES
(2, 0, 0, 100, 'A'), (2, 0, 1, 100, 'A'), (2, 0, 2, 200, NULL), (2, 0, 3, 100, 'B'), (2, 0, 4, 100, 'B'),
(2, 1, 0, 100, 'A'), (2, 1, 1, 300, NULL), (2, 1, 2, 300, NULL), (2, 1, 3, 300, NULL), (2, 1, 4, 100, 'B'),
(2, 2, 0, 200, NULL), (2, 2, 1, 300, NULL), (2, 2, 2, 500, NULL), (2, 2, 3, 300, NULL), (2, 2, 4, 200, NULL),
(2, 3, 0, 100, 'C'), (2, 3, 1, 300, NULL), (2, 3, 2, 300, NULL), (2, 3, 3, 300, NULL), (2, 3, 4, 100, 'D'),
(2, 4, 0, 100, 'C'), (2, 4, 1, 100, NULL), (2, 4, 2, 200, NULL), (2, 4, 3, 100, 'D'), (2, 4, 4, 100, 'D')
ON DUPLICATE KEY UPDATE nilai = VALUES(nilai);

INSERT INTO latihan (id, siswa_id, kuis_id, skor, mulai_at, selesai_at) VALUES
(1, 101, 1, 85, DATE_SUB(NOW(), INTERVAL 2 HOUR), DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(2, 102, 1, 80, DATE_SUB(NOW(), INTERVAL 2 HOUR), DATE_SUB(NOW(), INTERVAL 1 HOUR))
ON DUPLICATE KEY UPDATE skor = VALUES(skor);

INSERT INTO jawaban (id, siswa_id, soal_id, opsi_id, sesi_id, latihan_id, isian, benar, waktu_ms, yakin) VALUES
(1, 101, 5, 52, 3, NULL, NULL, TRUE, 6200, 'yakin'),
(2, 102, 5, 52, 3, NULL, NULL, TRUE, 7400, 'yakin'),
(3, 101, 2, 22, 3, NULL, NULL, TRUE, 8100, 'yakin'),
(4, 102, 2, 22, 3, NULL, NULL, TRUE, 9300, 'cukup'),
(5, 101, 3, 33, 3, NULL, NULL, TRUE, 11000, 'yakin'),
(6, 102, 3, 31, 3, NULL, NULL, FALSE, 14500, 'ragu'),
(7, 101, 4, NULL, NULL, 1, 'e.preventDefault()', TRUE, 16200, 'cukup'),
(8, 102, 5, 51, NULL, 2, NULL, FALSE, 9100, 'yakin'),
(9, 101, 6, 61, NULL, 1, NULL, FALSE, 21000, 'yakin'),
(10, 102, 6, 62, NULL, 2, NULL, TRUE, 19400, 'cukup')
ON DUPLICATE KEY UPDATE soal_id = VALUES(soal_id), opsi_id = VALUES(opsi_id), benar = VALUES(benar);
