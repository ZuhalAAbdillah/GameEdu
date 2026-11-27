export default function ImporTerakhir({ tampil, onBatal }) {
  if (!tampil) return null;

  return (
    <section className="bagian-impor" aria-labelledby="h-impor">
      <h2 id="h-impor" className="judul-bagian">
        Impor terakhir
      </h2>
      <div className="kartu-impor">
        <div className="impor-badge">CSV</div>
        <div className="impor-nama">bank_soal_bab3_informatika.csv</div>
        <div className="impor-progres">
          <div className="impor-ket">65% · 13 dari 20 soal</div>
          <div className="stat-bar">
            <div className="stat-bar-isi stat-bar-biru" style={{ width: '65%' }} />
          </div>
        </div>
        <button type="button" className="btn-bahaya" onClick={onBatal}>
          Batal
        </button>
      </div>
    </section>
  );
}
