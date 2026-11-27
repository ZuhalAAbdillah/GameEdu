import { useEffect, useState } from 'react';

const WARNA_TOMBOL = {
  A: 'dolan-btn-a',
  B: 'dolan-btn-b',
  C: 'dolan-btn-c',
  D: 'dolan-btn-d',
};

export default function LayarSoalSiswa({
  soal,
  nomorSoal,
  totalSoal,
  namaSiswa,
  poinSaatIni,
  onLihatHasil,
  onKeluarKuis,
}) {
  const durasiTotal = Number(soal.durasi) || 30;
  const [sisaDetik, setSisaDetik] = useState(durasiTotal);
  const [pilihan, setPilihan] = useState(null);
  const [teksIsian, setTeksIsian] = useState('');
  const [waktuJawab, setWaktuJawab] = useState(0);

  const waktuHabis = sisaDetik <= 0 && pilihan === null;
  const sudahTerkunci = pilihan !== null || waktuHabis;

  useEffect(() => {
    if (sudahTerkunci) return;
    const idTimer = window.setInterval(() => {
      setSisaDetik((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(idTimer);
  }, [sudahTerkunci]);

  function handlePilihOpsi(huruf) {
    if (sudahTerkunci) return;
    setPilihan(huruf);
    setWaktuJawab(Math.max(1, durasiTotal - sisaDetik));
  }

  function handleKunciIsian(e) {
    e.preventDefault();
    if (sudahTerkunci) return;
    const bersih = teksIsian.trim();
    if (!bersih) return;
    setPilihan(bersih);
    setWaktuJawab(Math.max(1, durasiTotal - sisaDetik));
  }

  const persenWaktu = Math.round((sisaDetik / durasiTotal) * 100);
  const namaDepan = namaSiswa.trim().split(' ')[0] || 'Siswa';

  return (
    <div className="dolan-gelap">
      <div className="dolan-soal-meta">
        <span>
          Soal {nomorSoal} / {totalSoal}
        </span>
        <span>
          {namaDepan} · <strong className="dolan-poin-terang">{poinSaatIni}</strong> poin
        </span>
      </div>

      <div className="dolan-timer-track">
        <div
          className="dolan-timer-fill"
          style={{ width: `${persenWaktu}%` }}
        />
      </div>

      <div className="dolan-soal-card">
        <p className="dolan-soal-teks">{soal.teks}</p>
        <p className="dolan-soal-sub">
          Lihat juga di smartboard · sisa {sisaDetik} detik
        </p>
      </div>

      {soal.tipe === 'Isian singkat' ? (
        <form className="dolan-isian-form" onSubmit={handleKunciIsian}>
          <label htmlFor="dolan-isian" className="dolan-label">
            Ketik jawaban singkatmu
          </label>
          <input
            id="dolan-isian"
            name="jawabanIsian"
            type="text"
            className="dolan-input"
            placeholder="Tulis jawaban di sini..."
            disabled={sudahTerkunci}
            value={teksIsian}
            onChange={(e) => setTeksIsian(e.target.value)}
          />
          {!sudahTerkunci && (
            <button type="submit" className="btn-dolan-oranye">
              Kunci jawaban
            </button>
          )}
        </form>
      ) : (
        <div
          className="dolan-grid-jawaban"
          role="group"
          aria-label="Pilihan jawaban"
        >
          {soal.opsi.map((o) => {
            const dipilih = pilihan === o.huruf;
            const redup = sudahTerkunci && !dipilih;
            return (
              <button
                key={o.huruf}
                type="button"
                aria-pressed={dipilih}
                className={`dolan-btn-opsi ${WARNA_TOMBOL[o.huruf] ?? 'dolan-btn-a'} ${dipilih ? 'dolan-btn-dipilih' : ''} ${redup ? 'dolan-btn-redup' : ''}`}
                onClick={() => handlePilihOpsi(o.huruf)}
              >
                <span className="dolan-opsi-huruf">{o.huruf}</span>
                <span className="dolan-opsi-teks">{o.teks}</span>
              </button>
            );
          })}
        </div>
      )}

      {sudahTerkunci ? (
        <div className="dolan-kunci-panel">
          <div className="dolan-kunci-info">
            {waktuHabis
              ? 'Waktu habis! Jawaban tidak sempat terkunci.'
              : `Jawaban "${pilihan}" terkunci. Siap melihat hasil.`}
          </div>
          <button
            type="button"
            className="btn-dolan-oranye"
            onClick={() =>
              onLihatHasil({
                jawaban: pilihan,
                sisaDetik,
                detikTerpakai: waktuHabis ? durasiTotal : waktuJawab,
              })
            }
          >
            Lihat hasil →
          </button>
        </div>
      ) : (
        <div className="dolan-petunjuk-bawah">
          <div>
            Ketuk satu jawaban. Jawaban tercepat yang benar dapat poin lebih besar.
          </div>
          <button type="button" className="btn-dolan-link" onClick={onKeluarKuis}>
            Keluar kuis
          </button>
        </div>
      )}
    </div>
  );
}
