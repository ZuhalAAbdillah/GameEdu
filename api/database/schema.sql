CREATE DATABASE IF NOT EXISTS dolan
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE dolan;

CREATE TABLE IF NOT EXISTS guru (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  mapel VARCHAR(60) NOT NULL DEFAULT 'Informatika',
  sekolah VARCHAR(120) NOT NULL DEFAULT 'Universitas Nurul Huda',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS smartboard (
  id INT AUTO_INCREMENT PRIMARY KEY,
  guru_id INT NOT NULL,
  nama VARCHAR(80) NOT NULL,
  kode_pairing VARCHAR(10) NOT NULL,
  terakhir_aktif DATETIME NULL,
  CONSTRAINT fk_smartboard_guru FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS kelas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  guru_id INT NOT NULL,
  nama VARCHAR(40) NOT NULL,
  tahun_ajaran VARCHAR(20) NOT NULL,
  kode_gabung VARCHAR(10) NOT NULL UNIQUE,
  CONSTRAINT fk_kelas_guru FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS siswa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kelas_id INT NOT NULL,
  nama VARCHAR(100) NOT NULL,
  nis VARCHAR(20) NOT NULL,
  tim_default CHAR(1) NOT NULL DEFAULT 'A',
  login_terakhir DATETIME NULL,
  UNIQUE KEY uk_siswa_kelas_nis (kelas_id, nis),
  CONSTRAINT chk_siswa_tim CHECK (tim_default IN ('A', 'B', 'C', 'D')),
  CONSTRAINT fk_siswa_kelas FOREIGN KEY (kelas_id) REFERENCES kelas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS kuis (
  id INT AUTO_INCREMENT PRIMARY KEY,
  guru_id INT NOT NULL,
  judul VARCHAR(150) NOT NULL,
  mapel VARCHAR(60) NOT NULL DEFAULT 'Informatika',
  bab VARCHAR(60) NOT NULL,
  kelas_sasaran VARCHAR(10) NOT NULL,
  status ENUM('draf', 'siap') NOT NULL DEFAULT 'draf',
  CONSTRAINT fk_kuis_guru FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS soal (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kuis_id INT NOT NULL,
  tipe ENUM('pilihan_ganda', 'benar_salah', 'isian') NOT NULL DEFAULT 'pilihan_ganda',
  teks TEXT NOT NULL,
  bloom ENUM('C1', 'C2', 'C3', 'C4', 'C5', 'C6') NOT NULL DEFAULT 'C2',
  kesulitan ENUM('mudah', 'sedang', 'sulit') NOT NULL DEFAULT 'sedang',
  durasi_detik INT NOT NULL DEFAULT 30,
  pembahasan TEXT NULL,
  CONSTRAINT chk_soal_durasi CHECK (durasi_detik > 0),
  CONSTRAINT fk_soal_kuis FOREIGN KEY (kuis_id) REFERENCES kuis(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS opsi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  soal_id INT NOT NULL,
  huruf CHAR(1) NOT NULL,
  teks VARCHAR(255) NOT NULL,
  is_kunci BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE KEY uk_opsi_soal_huruf (soal_id, huruf),
  CONSTRAINT chk_opsi_huruf CHECK (huruf IN ('A', 'B', 'C', 'D')),
  CONSTRAINT fk_opsi_soal FOREIGN KEY (soal_id) REFERENCES soal(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sesi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  guru_id INT NOT NULL,
  kuis_id INT NOT NULL,
  kelas_id INT NOT NULL,
  nama VARCHAR(100) NOT NULL,
  template ENUM('speed_clash', 'rebut_sawah') NOT NULL DEFAULT 'speed_clash',
  mode ENUM('latihan', 'arena') NOT NULL DEFAULT 'latihan',
  kode_room CHAR(6) NOT NULL UNIQUE,
  status ENUM('draf', 'terjadwal', 'berlangsung', 'selesai') NOT NULL DEFAULT 'terjadwal',
  jadwal DATETIME NULL,
  mulai_at DATETIME NULL,
  selesai_at DATETIME NULL,
  CONSTRAINT fk_sesi_guru FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE,
  CONSTRAINT fk_sesi_kuis FOREIGN KEY (kuis_id) REFERENCES kuis(id) ON DELETE CASCADE,
  CONSTRAINT fk_sesi_kelas FOREIGN KEY (kelas_id) REFERENCES kelas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS peserta_sesi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sesi_id INT NOT NULL,
  siswa_id INT NOT NULL,
  tim CHAR(1) NOT NULL DEFAULT 'A',
  poin INT NOT NULL DEFAULT 0,
  tereliminasi BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE KEY uk_peserta_sesi (sesi_id, siswa_id),
  CONSTRAINT chk_peserta_tim CHECK (tim IN ('A', 'B', 'C', 'D')),
  CONSTRAINT fk_peserta_sesi FOREIGN KEY (sesi_id) REFERENCES sesi(id) ON DELETE CASCADE,
  CONSTRAINT fk_peserta_siswa FOREIGN KEY (siswa_id) REFERENCES siswa(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS petak_sawah (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sesi_id INT NOT NULL,
  baris TINYINT NOT NULL,
  kolom TINYINT NOT NULL,
  nilai INT NOT NULL,
  tim_pemilik CHAR(1) NULL,
  UNIQUE KEY uk_petak_koordinat (sesi_id, baris, kolom),
  CONSTRAINT chk_petak_baris CHECK (baris BETWEEN 0 AND 4),
  CONSTRAINT chk_petak_kolom CHECK (kolom BETWEEN 0 AND 4),
  CONSTRAINT chk_petak_nilai CHECK (nilai IN (100, 200, 300, 500)),
  CONSTRAINT chk_petak_tim CHECK (tim_pemilik IS NULL OR tim_pemilik IN ('A', 'B', 'C', 'D')),
  CONSTRAINT fk_petak_sesi FOREIGN KEY (sesi_id) REFERENCES sesi(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS latihan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  siswa_id INT NOT NULL,
  kuis_id INT NOT NULL,
  skor INT NOT NULL DEFAULT 0,
  mulai_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  selesai_at DATETIME NULL,
  CONSTRAINT fk_latihan_siswa FOREIGN KEY (siswa_id) REFERENCES siswa(id) ON DELETE CASCADE,
  CONSTRAINT fk_latihan_kuis FOREIGN KEY (kuis_id) REFERENCES kuis(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS jawaban (
  id INT AUTO_INCREMENT PRIMARY KEY,
  siswa_id INT NOT NULL,
  soal_id INT NOT NULL,
  opsi_id INT NULL,
  sesi_id INT NULL,
  latihan_id INT NULL,
  isian VARCHAR(255) NULL,
  benar BOOLEAN NOT NULL DEFAULT FALSE,
  waktu_ms INT NOT NULL DEFAULT 0,
  yakin ENUM('ragu', 'cukup', 'yakin') NOT NULL DEFAULT 'cukup',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_jawaban_siswa_soal (siswa_id, soal_id),
  INDEX idx_jawaban_sesi_soal (sesi_id, soal_id),
  INDEX idx_jawaban_latihan (latihan_id),
  CONSTRAINT chk_jawaban_sumber CHECK (
    (sesi_id IS NOT NULL AND latihan_id IS NULL)
    OR (sesi_id IS NULL AND latihan_id IS NOT NULL)
  ),
  CONSTRAINT fk_jawaban_siswa FOREIGN KEY (siswa_id) REFERENCES siswa(id) ON DELETE CASCADE,
  CONSTRAINT fk_jawaban_soal FOREIGN KEY (soal_id) REFERENCES soal(id) ON DELETE CASCADE,
  CONSTRAINT fk_jawaban_opsi FOREIGN KEY (opsi_id) REFERENCES opsi(id) ON DELETE SET NULL,
  CONSTRAINT fk_jawaban_sesi FOREIGN KEY (sesi_id) REFERENCES sesi(id) ON DELETE CASCADE,
  CONSTRAINT fk_jawaban_latihan FOREIGN KEY (latihan_id) REFERENCES latihan(id) ON DELETE CASCADE
) ENGINE=InnoDB;
