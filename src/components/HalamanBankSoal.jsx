import { useState } from 'react';
import KartuStatistik from './KartuStatistik.jsx';
import { DAFTAR_BAB, DAFTAR_TIPE, DAFTAR_BLOOM } from '../lib/dataAwal.js';
import { saringSoalLengkap } from '../lib/soal.js';

function kelasBadgeBloom(bloom) {
  if (bloom === 'C1' || bloom === 'C2') return 'badge-bloom badge-oranye';
  if (bloom === 'C3') return 'badge-bloom badge-mint';
  return 'badge-bloom badge-biru';
}

export default function HalamanBankSoal({
  daftarSoal,
  statistik,
  onTambah,
  onLihat,
  onEdit,
  onHapus,
  onToggleReview,
}) {
  const [kataKunci, setKataKunci] = useState('');
  const [filterBab, setFilterBab] = useState('semua');
  const [filterTipe, setFilterTipe] = useState('semua');
  const [filterBloom, setFilterBloom] = useState('semua');
  const [filterReview, setFilterReview] = useState('semua');

  const hasil = saringSoalLengkap(daftarSoal, {
    kataKunci,
    bab: filterBab,
    tipe: filterTipe,
    bloom: filterBloom,
    statusReview: filterReview,
  });

  const adaFilterAktif =
    kataKunci !== '' ||
    filterBab !== 'semua' ||
    filterTipe !== 'semua' ||
    filterBloom !== 'semua' ||
    filterReview !== 'semua';

  function handleResetFilter() {
    setKataKunci('');
    setFilterBab('semua');
    setFilterTipe('semua');
    setFilterBloom('semua');
    setFilterReview('semua');
  }

  return (
    <div className="halaman-sub">
      <div className="sub-header">
        <div>
          <h1 className="sub-judul">Bank soal · Informatika</h1>
          <p className="sub-ket">
            Kelola, saring, review, dan pratinjau seluruh butir soal sebelum dipakai di sesi game.
          </p>
        </div>
        <button type="button" className="btn-utama" onClick={onTambah}>
          + Tambah soal baru
        </button>
      </div>

      <KartuStatistik statistik={statistik} />

      <section className="kartu-konten" aria-labelledby="h-bank-penuh">
        <div className="daftar-soal-header">
          <h2 id="h-bank-penuh" className="judul-bagian">
            Semua butir soal ({hasil.length} dari {daftarSoal.length})
          </h2>
          {adaFilterAktif && (
            <button
              type="button"
              className="btn-link-tambah"
              onClick={handleResetFilter}
            >
              Reset filter
            </button>
          )}
        </div>

        <div className="grid-filter-bank">
          <input
            id="bank-cari"
            name="bankCari"
            type="search"
            className="input-cari"
            placeholder="Cari teks soal atau pembahasan..."
            aria-label="Cari di bank soal"
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
          />

          <select
            id="bank-bab"
            name="bankBab"
            className="select-filter"
            aria-label="Filter bab"
            value={filterBab}
            onChange={(e) => setFilterBab(e.target.value)}
          >
            <option value="semua">Semua bab</option>
            {DAFTAR_BAB.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            id="bank-tipe"
            name="bankTipe"
            className="select-filter"
            aria-label="Filter tipe soal"
            value={filterTipe}
            onChange={(e) => setFilterTipe(e.target.value)}
          >
            <option value="semua">Semua tipe</option>
            {DAFTAR_TIPE.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            id="bank-bloom"
            name="bankBloom"
            className="select-filter"
            aria-label="Filter level Bloom"
            value={filterBloom}
            onChange={(e) => setFilterBloom(e.target.value)}
          >
            <option value="semua">Semua level</option>
            {DAFTAR_BLOOM.map((b) => (
              <option key={b.kode} value={b.kode}>
                {b.label}
              </option>
            ))}
          </select>

          <select
            id="bank-review"
            name="bankReview"
            className="select-filter"
            aria-label="Filter status review"
            value={filterReview}
            onChange={(e) => setFilterReview(e.target.value)}
          >
            <option value="semua">Semua status</option>
            <option value="sudah">Sudah direview</option>
            <option value="belum">Perlu review</option>
          </select>
        </div>

        {hasil.length === 0 ? (
          <p className="teks-kosong">
            Tidak ada soal yang cocok dengan filter saat ini.
          </p>
        ) : (
          <div className="daftar-bank-penuh">
            {hasil.map((item) => (
              <article key={item.id} className="kartu-butir-soal">
                <div className={kelasBadgeBloom(item.bloom)}>{item.bloom}</div>

                <div className="butir-soal-isi">
                  <button
                    type="button"
                    className="btn-butir-judul"
                    onClick={() => onLihat(item.id)}
                  >
                    {item.teks}
                  </button>
                  <div className="butir-soal-tags">
                    <span className="tag-netral">{item.bab}</span>
                    <span className="tag-netral">{item.tipe}</span>
                    <span className="tag-netral">{item.kesulitan}</span>
                    <span className="tag-netral">{item.durasi} dtk</span>
                    <button
                      type="button"
                      className={
                        item.sudahDireview
                          ? 'pill-review pill-sudah'
                          : 'pill-review pill-belum'
                      }
                      onClick={() => onToggleReview(item.id)}
                    >
                      {item.sudahDireview ? 'Direview' : 'Perlu review'}
                    </button>
                  </div>
                </div>

                <div className="soal-aksi">
                  <button
                    type="button"
                    className="btn-lihat"
                    onClick={() => onLihat(item.id)}
                  >
                    Lihat
                  </button>
                  <button
                    type="button"
                    className="btn-edit"
                    onClick={() => onEdit(item.id)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-hapus-soal"
                    onClick={() => onHapus(item.id)}
                  >
                    Hapus
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
