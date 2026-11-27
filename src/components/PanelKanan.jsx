import { useState } from 'react';

const DAFTAR_TIPS = [
  {
    judul: 'Campur level Bloom',
    isi: 'Sisipkan 1 soal C4 tiap 3 soal C1–C2 supaya siswa tidak hanya adu cepat.',
  },
  {
    judul: 'Bahas setelah menjawab',
    isi: 'Isi kolom pembahasan agar siswa langsung melihat langkah penyelesaian di HP.',
  },
  {
    judul: 'Gunakan mode tim',
    isi: 'Territory Grid melatih diskusi kelompok sebelum kapten mengirim jawaban akhir.',
  },
];

function ikonNotif(jenis) {
  if (jenis === 'sukses') {
    return {
      kelas: 'notif-ikon stat-ikon-mint',
      path: 'M5 12l5 5L20 7',
    };
  }
  if (jenis === 'peringatan') {
    return {
      kelas: 'notif-ikon stat-ikon-oranye',
      path: 'M12 8v5M12 16h.01M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
    };
  }
  return {
    kelas: 'notif-ikon stat-ikon-biru',
    path: 'M3 5h18v11H3zM8 20h8M12 16v4',
  };
}

export default function PanelKanan({
  notifikasi,
  belumDireview,
  ajakanBerbagi,
  onTerimaAjakan,
  onBukaSesi,
}) {
  const [indeksTips, setIndeksTips] = useState(0);
  const tipsAktif = DAFTAR_TIPS[indeksTips];

  return (
    <aside className="panel-kanan" aria-label="Panel samping">
      <div className="panel-kanan-dalam">
        <section className="panel-blok" aria-labelledby="h-notif">
          <div className="panel-header">
            <h2 id="h-notif" className="panel-judul">
              Notifikasi
            </h2>
            <button
              type="button"
              className="btn-panah"
              aria-label="Buka halaman sesi game"
              onClick={onBukaSesi}
            >
              →
            </button>
          </div>

          {notifikasi.map((n) => {
            const ikon = ikonNotif(n.jenis);
            const judulTampil =
              n.jenis === 'peringatan'
                ? `${belumDireview} soal perlu review`
                : n.judul;
            return (
              <div key={n.id} className="notif-item">
                <div className={ikon.kelas}>
                  <svg
                    aria-hidden="true"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={ikon.path} />
                  </svg>
                </div>
                <div className="notif-teks">
                  <div className="notif-judul">{judulTampil}</div>
                  <div className="notif-sub">{n.sub}</div>
                </div>
              </div>
            );
          })}
        </section>

        <div className="panel-garis" />

        <section className="panel-blok" aria-labelledby="h-tips">
          <div className="panel-header">
            <h2 id="h-tips" className="panel-judul">
              Tips hari ini
            </h2>
            <button
              type="button"
              className="btn-panah"
              aria-label="Lihat tips berikutnya"
              onClick={() => setIndeksTips((prev) => (prev + 1) % DAFTAR_TIPS.length)}
            >
              →
            </button>
          </div>
          <div className="kartu-tips">
            <div className="tips-thumb" aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <div>
              <div className="tips-judul">{tipsAktif.judul}</div>
              <div className="tips-desc">{tipsAktif.isi}</div>
            </div>
          </div>
        </section>

        <div className="panel-garis" />

        <section className="panel-blok" aria-labelledby="h-kolab">
          <div className="panel-header">
            <h2 id="h-kolab" className="panel-judul">
              Ajakan berbagi soal
            </h2>
            <span className="panel-panah" aria-hidden="true">
              →
            </span>
          </div>

          {ajakanBerbagi.map((k) => (
            <div key={k.id} className="kartu-kolab">
              <div className={`kolab-avatar ${k.warnaKelas}`}>{k.inisial}</div>
              <div className="kolab-info">
                <div className="kolab-nama">{k.nama}</div>
                <div className="kolab-sub">{k.sub}</div>
                <button
                  type="button"
                  className={k.diterima ? 'btn-terima btn-terima-selesai' : 'btn-terima'}
                  disabled={k.diterima}
                  onClick={() => onTerimaAjakan(k.id)}
                >
                  {k.diterima ? 'Diterima' : 'Terima'}
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>
    </aside>
  );
}
