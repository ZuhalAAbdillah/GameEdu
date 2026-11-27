function kelasBadgeBloom(bloom) {
  if (bloom === 'C1' || bloom === 'C2') return 'badge-bloom badge-oranye';
  if (bloom === 'C3') return 'badge-bloom badge-mint';
  return 'badge-bloom badge-biru';
}

export default function DaftarSoal({
  daftarSoal,
  onTambah,
  onLihatSemua,
  onLihat,
  onEdit,
  onToggleReview,
}) {
  const tigaTerbaru = daftarSoal.slice(0, 3);

  return (
    <section className="kartu-daftar-soal" aria-labelledby="h-soal">
      <div className="daftar-soal-header">
        <h2 id="h-soal" className="judul-bagian">
          Soal terbaru · Informatika
        </h2>
        <button type="button" className="btn-link-tambah" onClick={onTambah}>
          + Tambah soal
        </button>
      </div>

      {tigaTerbaru.length === 0 ? (
        <p className="teks-kosong">
          Belum ada soal. Klik &ldquo;+ Tambah soal&rdquo; untuk membuat soal baru.
        </p>
      ) : (
        <div className="daftar-soal-list">
          {tigaTerbaru.map((item) => (
            <div key={item.id} className="baris-soal">
              <div className={kelasBadgeBloom(item.bloom)}>{item.bloom}</div>

              <div className="soal-info">
                <button
                  type="button"
                  className="btn-teks-soal"
                  title="Klik untuk melihat pratinjau soal"
                  onClick={() => onLihat(item.id)}
                >
                  {item.teks}
                </button>
                <div className="soal-meta">
                  <span>{item.tipe}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.durasi} dtk</span>
                  <button
                    type="button"
                    className={
                      item.sudahDireview ? 'pill-review pill-sudah' : 'pill-review pill-belum'
                    }
                    onClick={() => onToggleReview(item.id)}
                    title="Klik untuk mengubah status review"
                  >
                    {item.sudahDireview ? 'Direview' : 'Perlu review'}
                  </button>
                </div>
              </div>

              <div className="soal-aksi">
                <button
                  type="button"
                  className="btn-edit"
                  onClick={() => onEdit(item.id)}
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {daftarSoal.length > 0 && (
        <div className="beranda-footer-soal">
          <span className="soal-meta">
            Menampilkan {tigaTerbaru.length} dari {daftarSoal.length} soal
          </span>
          <button
            type="button"
            className="btn-link-tambah"
            onClick={onLihatSemua}
          >
            Kelola semua di Bank soal →
          </button>
        </div>
      )}
    </section>
  );
}
