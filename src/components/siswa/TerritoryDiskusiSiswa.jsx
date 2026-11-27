import { useEffect, useState } from 'react';
import { cekJawabanBenar } from '../../lib/kuis.js';

const WARNA_TIM_OPSI = {
  A: 'dolan-btn-a',
  B: 'dolan-btn-b',
  C: 'dolan-btn-c',
  D: 'dolan-btn-d',
};

export default function TerritoryDiskusiSiswa({
  namaTim,
  petakInfo,
  soal,
  onSelesaiJawab,
  onBatalPilih,
}) {
  const durasiAwal = Number(soal.durasi) || 45;
  const [sisaDetik, setSisaDetik] = useState(durasiAwal);
  const [pilihan, setPilihan] = useState(soal.opsi?.[0]?.huruf ?? '');
  const [teksIsian, setTeksIsian] = useState('');
  const [hasilDikirim, setHasilDikirim] = useState(null);

  useEffect(() => {
    if (hasilDikirim || sisaDetik <= 0) return;
    const idTimer = window.setInterval(() => {
      setSisaDetik((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(idTimer);
  }, [hasilDikirim, sisaDetik]);

  const suaraAnggotaLain = {};
  if (soal.opsi && soal.opsi.length > 0) {
    soal.opsi.forEach((o) => {
      if (o.huruf === soal.kunci) suaraAnggotaLain[o.huruf] = 2;
      else if (o.huruf === 'A' || o.huruf === 'B') suaraAnggotaLain[o.huruf] = 1;
      else suaraAnggotaLain[o.huruf] = 0;
    });
  }

  let hurufTerbanyak = '';
  let maksSuara = -1;
  if (soal.opsi && soal.opsi.length > 0) {
    soal.opsi.forEach((o) => {
      const total = (suaraAnggotaLain[o.huruf] ?? 0) + (pilihan === o.huruf ? 1 : 0);
      if (total > maksSuara) {
        maksSuara = total;
        hurufTerbanyak = o.huruf;
      }
    });
  }

  function handleKirimJawaban() {
    const jawabanAkhir = soal.tipe === 'Isian singkat' ? teksIsian.trim() : pilihan;
    if (!jawabanAkhir) return;
    const benar = cekJawabanBenar(soal, jawabanAkhir);
    const kunciTampil =
      soal.tipe === 'Isian singkat'
        ? soal.kunci
        : (() => {
            const item = soal.opsi.find((o) => o.huruf === soal.kunci);
            return item ? `${item.huruf}. ${item.teks}` : soal.kunci;
          })();
    setHasilDikirim({ benar, kunciTampil });
  }

  return (
    <div className="dolan-gelap">
      <div className="dolan-diskusi-kepala">
        <span className="dolan-diskusi-meta">
          {namaTim} · {petakInfo.judul.toLowerCase()} · {petakInfo.nilai} poin
        </span>
        <span className="dolan-diskusi-timer">{sisaDetik} dtk</span>
      </div>

      <div className="dolan-soal-card">
        <p className="dolan-diskusi-soal">{soal.teks}</p>
      </div>

      {!hasilDikirim ? (
        <>
          <div className="dolan-label">
            Pilih jawabanmu. Suara tim terlihat oleh semua anggota.
          </div>

          {soal.tipe === 'Isian singkat' ? (
            <div className="dolan-field">
              <input
                id="diskusi-isian"
                name="diskusiIsian"
                type="text"
                className="dolan-input"
                placeholder="Ketik jawaban kesepakatan tim..."
                value={teksIsian}
                onChange={(e) => setTeksIsian(e.target.value)}
              />
            </div>
          ) : (
            <div className="dolan-diskusi-list" role="group" aria-label="Pilihan jawaban tim">
              {soal.opsi.map((o) => {
                const dipilih = pilihan === o.huruf;
                const totalSuara =
                  (suaraAnggotaLain[o.huruf] ?? 0) + (dipilih ? 1 : 0);
                return (
                  <button
                    key={o.huruf}
                    type="button"
                    aria-pressed={dipilih}
                    className={`dolan-btn-diskusi ${WARNA_TIM_OPSI[o.huruf] ?? 'dolan-btn-a'} ${dipilih ? 'dolan-btn-dipilih' : ''}`}
                    onClick={() => setPilihan(o.huruf)}
                  >
                    <span className="dolan-diskusi-huruf">{o.huruf}</span>
                    <span className="dolan-diskusi-teks">{o.teks}</span>
                    <span className="dolan-diskusi-suara">{totalSuara} suara</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="dolan-spacer" />

          <div className="dolan-diskusi-info">
            Kapten mengirim jawaban akhir tim.
            {hurufTerbanyak && (
              <>
                {' '}
                Saran terbanyak saat ini: <strong>Opsi {hurufTerbanyak}</strong>.
              </>
            )}
          </div>

          <button
            type="button"
            className="btn-dolan-oranye"
            onClick={handleKirimJawaban}
          >
            Kirim jawaban tim (kapten)
          </button>
          <button
            type="button"
            className="btn-dolan-link"
            onClick={onBatalPilih}
          >
            ← Ganti petak lain
          </button>
        </>
      ) : (
        <>
          <div
            className={
              hasilDikirim.benar ? 'dolan-hasil-benar' : 'dolan-hasil-salah'
            }
          >
            <div className="dolan-hasil-judul">
              {hasilDikirim.benar ? 'Petak Direbut!' : 'Belum Tepat'}
            </div>
            <div className="dolan-hasil-sub">
              {hasilDikirim.benar
                ? `+${petakInfo.nilai} poin panen untuk ${namaTim}`
                : `Kunci jawaban: ${hasilDikirim.kunciTampil}`}
            </div>
          </div>

          {soal.pembahasan && (
            <div className="dolan-hasil-bahas">
              <div className="dolan-hasil-stat-label">Pembahasan</div>
              <p className="dolan-bahas-teks">{soal.pembahasan}</p>
            </div>
          )}

          <div className="dolan-spacer" />

          <button
            type="button"
            className="btn-dolan-oranye"
            onClick={() => onSelesaiJawab(hasilDikirim.benar)}
          >
            Kembali ke papan sawah →
          </button>
        </>
      )}
    </div>
  );
}
