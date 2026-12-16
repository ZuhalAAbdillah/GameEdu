import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { ambilHasilLatihanSiswa } from '../../services/api.js';

export default function SiswaLatihanHasilPage() {
  const navigate = useNavigate();
  const { percobaanId } = useParams();
  const { profilSiswa } = useOutletContext();

  const [hasil, setHasil] = useState(null);
  const [tampilBahas, setTampilBahas] = useState(false);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let aktif = true;
    ambilHasilLatihanSiswa(percobaanId)
      .then((res) => {
        if (aktif) setHasil(res);
      })
      .catch((err) => {
        if (aktif) setError(err.message || 'Gagal memuat hasil latihan.');
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [percobaanId]);

  if (memuat) {
    return (
      <div className="m-body">
        <p className="m-page-sub">Menghitung hasil latihan…</p>
      </div>
    );
  }

  if (error || !hasil) {
    return (
      <div className="m-body">
        <div className="alert-error">{error || 'Hasil latihan tidak ditemukan.'}</div>
        <Link to="/siswa/latihan" className="m-btn-petunjuk btn-link-polos">
          ← Kembali ke Latihan
        </Link>
      </div>
    );
  }

  const percobaan = hasil.percobaan;
  const bloomList = hasil.akurasiPerBloom ?? [];
  const soalSalah = hasil.soalSalah ?? [];
  const daftarJawaban = hasil.daftarJawaban ?? [];
  const yakinSalah = soalSalah.filter((s) => s.yakin === 'yakin');

  const totalJawab = daftarJawaban.length || bloomList.reduce((a, b) => a + Number(b.total), 0);
  const jumlahBenar = daftarJawaban.filter((j) => j.benar).length;
  const namaDepan = String(profilSiswa?.nama || 'Siswa').split(' ')[0];

  return (
    <div className="m-body">
      <header className="m-header-bar">
        <h1 className="m-sec-judul" style={{ fontSize: 16 }}>
          Hasil latihan
        </h1>
        <Link
          to="/siswa/latihan"
          className="m-btn-bulat-putih"
          aria-label="Tutup hasil latihan"
        >
          ×
        </Link>
      </header>

      <section className="m-skor-hero">
        <div className="m-skor-lingkar">{percobaan.skor}</div>
        <div>
          <div style={{ fontSize: 19, fontWeight: 700 }}>
            {percobaan.skor >= 75 ? `Bagus, ${namaDepan}!` : `Terus berlatih, ${namaDepan}!`}
          </div>
          <div style={{ fontSize: 12.5, opacity: 0.9, marginTop: 3 }}>
            {percobaan.kuis_judul} · {jumlahBenar} dari {totalJawab} benar
          </div>
          <div style={{ fontSize: 11.5, opacity: 0.8, marginTop: 3 }}>
            Akurasi {percobaan.skor}% · Tersimpan ke riwayat latihan
          </div>
        </div>
      </section>

      <section className="m-kartu-putih">
        <h2 className="m-sec-judul" style={{ fontSize: 14 }}>
          Per level berpikir
        </h2>
        {bloomList.length === 0 ? (
          <p className="m-page-sub">Belum ada rincian level Bloom.</p>
        ) : (
          bloomList.map((b) => {
            const warna =
              b.bloom === 'C4' || b.bloom === 'C5' || b.bloom === 'C6'
                ? 'var(--oranye-bar)'
                : b.bloom === 'C3'
                  ? 'var(--aksen)'
                  : 'var(--teal)';
            return (
              <div key={b.bloom} className="m-bloom-bar-row">
                <span>{b.bloom}</span>
                <div className="m-bloom-track">
                  <div
                    style={{
                      width: `${Number(b.persen_benar) || 0}%`,
                      height: '100%',
                      background: warna,
                      borderRadius: 999,
                    }}
                  />
                </div>
                <span style={{ textAlign: 'right' }}>{b.persen_benar}%</span>
              </div>
            );
          })
        )}
      </section>

      {yakinSalah.length > 0 && (
        <div className="m-miskonsepsi-box">
          <strong>Indikasi miskonsepsi:</strong> Kamu <strong>yakin</strong> di{' '}
          {yakinSalah.length} soal yang ternyata salah. Buka pembahasan di bawah
          supaya konsepnya lurus sebelum lanjut.
        </div>
      )}

      {daftarJawaban.length > 0 && (
        <section>
          <div className="m-sec-head" style={{ marginBottom: 8 }}>
            <h2 className="m-sec-judul" style={{ fontSize: 14 }}>
              Jawabanmu
            </h2>
          </div>
          <div className="m-jawaban-grid">
            {daftarJawaban.map((j, idx) => (
              <div
                key={j.soalId}
                className={j.benar ? 'm-jawaban-sel m-sel-ok' : 'm-jawaban-sel m-sel-no'}
              >
                {idx + 1}
              </div>
            ))}
          </div>
        </section>
      )}

      {tampilBahas && soalSalah.length > 0 && (
        <section className="m-kartu-putih">
          <h2 className="m-sec-judul" style={{ fontSize: 14 }}>
            Pembahasan soal yang perlu diperbaiki
          </h2>
          {soalSalah.map((s) => (
            <div
              key={s.soal_id}
              style={{
                borderTop: '1px solid var(--garis-halus)',
                paddingTop: 8,
                fontSize: 12.5,
                lineHeight: 1.5,
              }}
            >
              <strong>
                [{s.bloom}] {s.teks}
              </strong>
              <div style={{ color: 'var(--teks-sekunder)', marginTop: 3 }}>
                {s.pembahasan || 'Pelajari kembali materi bab ini bersama dosen.'}
              </div>
            </div>
          ))}
        </section>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
        <button
          type="button"
          className="m-btn-biru-penuh"
          onClick={() => navigate(`/siswa/latihan/${percobaan.kuis_id}`)}
        >
          {soalSalah.length > 0
            ? `Ulangi latihan (${soalSalah.length} soal salah)`
            : 'Latihan ulang kuis ini'}
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button
            type="button"
            className="m-btn-petunjuk"
            onClick={() => setTampilBahas((prev) => !prev)}
          >
            {tampilBahas ? 'Tutup bahas' : 'Lihat pembahasan'}
          </button>
          <button
            type="button"
            className="m-btn-petunjuk"
            onClick={() => navigate('/siswa/peringkat')}
          >
            Peringkat
          </button>
        </div>
      </div>
    </div>
  );
}
