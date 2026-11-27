import { useState } from 'react';
import { hitungDistribusiBloom, hitungRingkasanLaporan } from '../lib/kelas.js';

export default function HalamanLaporan({ daftarSoal, daftarKelas, daftarSesi }) {
  const [filterKelas, setFilterKelas] = useState('semua');

  const laporan = hitungRingkasanLaporan(daftarKelas, daftarSesi, filterKelas);
  const distribusiBloom = hitungDistribusiBloom(daftarSoal);

  return (
    <div className="halaman-sub">
      <div className="sub-header">
        <div>
          <h1 className="sub-judul">Laporan pembelajaran</h1>
          <p className="sub-ket">
            Pantau hasil sesi game, distribusi level kognitif Bloom, dan peringkat siswa.
          </p>
        </div>
        <select
          id="filter-laporan-kelas"
          name="filterLaporanKelas"
          className="select-filter"
          aria-label="Filter laporan berdasarkan kelas"
          value={filterKelas}
          onChange={(e) => setFilterKelas(e.target.value)}
        >
          <option value="semua">Semua kelas</option>
          {daftarKelas.map((k) => (
            <option key={k.id} value={k.nama}>
              {k.nama}
            </option>
          ))}
        </select>
      </div>

      <div className="grid-ringkas-kecil grid-empat">
        <div className="kartu-mini">
          <div className="mini-label">Total siswa</div>
          <div className="mini-angka">{laporan.totalSiswa}</div>
        </div>
        <div className="kartu-mini">
          <div className="mini-label">Total sesi</div>
          <div className="mini-angka mini-angka-biru">{laporan.totalSesi}</div>
        </div>
        <div className="kartu-mini">
          <div className="mini-label">Sesi selesai</div>
          <div className="mini-angka mini-angka-mint">{laporan.sesiSelesai}</div>
        </div>
        <div className="kartu-mini">
          <div className="mini-label">Rata-rata akurasi</div>
          <div className="mini-angka mini-angka-oranye">{laporan.rataAkurasi}%</div>
        </div>
      </div>

      <div className="grid-dua-kolom">
        <section className="kartu-konten">
          <h2 className="judul-bagian">Distribusi level Bloom (Bank soal)</h2>
          <div className="daftar-bloom-bar">
            {distribusiBloom.map((d) => (
              <div key={d.kode} className="baris-bloom-bar">
                <div className="bloom-bar-kepala">
                  <strong>Level {d.kode}</strong>
                  <span>
                    {d.jumlah} soal ({d.persen}%)
                  </span>
                </div>
                <div className="stat-bar">
                  <div
                    className={
                      d.kode === 'C4' || d.kode === 'C5'
                        ? 'stat-bar-isi stat-bar-biru'
                        : d.kode === 'C3'
                          ? 'stat-bar-isi stat-bar-mint'
                          : 'stat-bar-isi stat-bar-oranye'
                    }
                    style={{ width: `${d.persen}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="kartu-konten">
          <h2 className="judul-bagian">Peringkat siswa</h2>
          {laporan.peringkatSiswa.length === 0 ? (
            <p className="teks-kosong">Belum ada data siswa.</p>
          ) : (
            <div className="daftar-soal-list">
              {laporan.peringkatSiswa.map((siswa, urutan) => (
                <div key={siswa.id} className="baris-soal">
                  <div className="badge-bloom badge-oranye">#{urutan + 1}</div>
                  <div className="soal-info">
                    <div className="soal-teks">{siswa.nama}</div>
                    <div className="soal-meta">
                      <span>{siswa.namaKelas}</span>
                      <span aria-hidden="true">·</span>
                      <span>Akurasi {siswa.akurasi}%</span>
                    </div>
                  </div>
                  <div className="poin-peringkat">{siswa.poin} poin</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="kartu-konten">
        <h2 className="judul-bagian">Riwayat sesi game</h2>
        {laporan.sesiTersaring.length === 0 ? (
          <p className="teks-kosong">Belum ada sesi untuk kelas terpilih.</p>
        ) : (
          <div className="tabel-bungkus">
            <table className="tabel-laporan">
              <thead>
                <tr>
                  <th>Template</th>
                  <th>Kelas</th>
                  <th>Bab</th>
                  <th>Mode</th>
                  <th>Peserta</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {laporan.sesiTersaring.map((s) => (
                  <tr key={s.id}>
                    <td>{s.templateNama}</td>
                    <td>{s.kelas}</td>
                    <td>{s.bab}</td>
                    <td>{s.mode}</td>
                    <td>{s.peserta} siswa</td>
                    <td>{s.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
