export default function LayarHasilSiswa({
  soal,
  nomorSoal,
  totalSoal,
  benar,
  poinDidapat,
  detikTerpakai,
  totalPoin,
  peringkat,
  onLanjut,
}) {
  const adalahTerakhir = nomorSoal >= totalSoal;

  const teksKunci =
    soal.tipe === 'Isian singkat'
      ? soal.kunci
      : (() => {
          const itemKunci = soal.opsi.find((o) => o.huruf === soal.kunci);
          return itemKunci ? `${itemKunci.huruf}. ${itemKunci.teks}` : soal.kunci;
        })();

  return (
    <div className="dolan-gelap">
      <div className="dolan-soal-meta">
        <span>
          Soal {nomorSoal} / {totalSoal}
        </span>
        <span>{soal.bloom}</span>
      </div>

      <div className={benar ? 'dolan-hasil-benar' : 'dolan-hasil-salah'}>
        {benar ? (
          <svg
            aria-hidden="true"
            width="44"
            height="44"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12l5 5L20 7" />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            width="44"
            height="44"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        )}

        <div className="dolan-hasil-judul">{benar ? 'Benar!' : 'Belum tepat'}</div>
        <div className="dolan-hasil-sub">
          {benar
            ? `+${poinDidapat} poin · menjawab dalam ${detikTerpakai} detik`
            : `Kunci jawaban: ${teksKunci}`}
        </div>
      </div>

      <div className="dolan-hasil-grid">
        <div className="dolan-hasil-stat">
          <div className="dolan-hasil-stat-label">Peringkat</div>
          <div className="dolan-hasil-stat-angka">#{peringkat}</div>
        </div>
        <div className="dolan-hasil-stat">
          <div className="dolan-hasil-stat-label">Total poin</div>
          <div className="dolan-hasil-stat-angka dolan-angka-oranye">
            {totalPoin}
          </div>
        </div>
      </div>

      <div className="dolan-hasil-bahas">
        <div className="dolan-hasil-stat-label">Pembahasan</div>
        <p className="dolan-bahas-teks">
          {soal.pembahasan || 'Belum ada catatan pembahasan untuk soal ini.'}
        </p>
      </div>

      <div className="dolan-spacer" />

      <div className="dolan-hasil-catatan">
        {adalahTerakhir
          ? 'Semua soal sudah selesai dijawab!'
          : 'Lanjut ke soal berikutnya untuk menambah poinmu.'}
      </div>

      <button type="button" className="btn-dolan-oranye" onClick={onLanjut}>
        {adalahTerakhir ? 'Selesai & simpan skor' : 'Soal berikutnya →'}
      </button>
    </div>
  );
}
