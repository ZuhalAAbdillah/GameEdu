import { useState } from 'react';
import ModalQrRoom from '../ModalQrRoom.jsx';
import {
  TIM_SAWAH,
  TOTAL_RONDE_SAWAH,
  buatPapanSawahAwal,
  nilaiPetak,
  bloomDariNilai,
  bisaDitanami,
  rebutPetak,
  hitungSkorTim,
  pilihSoalUntukPetak,
} from '../../lib/smartboard.js';

export default function LayarRebutSawah({
  sesi,
  daftarSoal,
  onSelesaiSesi,
  onKembaliBeranda,
}) {
  const [papan, setPapan] = useState(() => buatPapanSawahAwal());
  const [giliran, setGiliran] = useState(0);
  const [petakTerpilih, setPetakTerpilih] = useState(null);
  const [ronde, setRonde] = useState(1);
  const [tampilKunci, setTampilKunci] = useState(false);
  const [tampilQr, setTampilQr] = useState(false);

  const timSekarang = TIM_SAWAH[giliran];
  const skorTim = hitungSkorTim(papan);
  const selesai = ronde > TOTAL_RONDE_SAWAH;

  let nilaiDipilih = 0;
  let judulDipilih = '';
  let soalPetak = null;

  if (petakTerpilih) {
    const [r, c] = petakTerpilih.split('-').map(Number);
    nilaiDipilih = nilaiPetak(r, c);
    judulDipilih =
      nilaiDipilih === 500 ? 'Lumbung padi' : `Petak ${r + 1}·${c + 1}`;
    soalPetak = pilihSoalUntukPetak(daftarSoal, nilaiDipilih, ronde + r + c);
  }

  function lanjutGiliran(papanBaru) {
    if (papanBaru) setPapan(papanBaru);
    setGiliran((prev) => (prev + 1) % TIM_SAWAH.length);
    setPetakTerpilih(null);
    setTampilKunci(false);
    setRonde((prev) => prev + 1);
  }

  function handleBenar() {
    if (!petakTerpilih) return;
    lanjutGiliran(rebutPetak(papan, petakTerpilih, timSekarang.id));
  }

  function handleSalah() {
    lanjutGiliran(null);
  }

  function handleUlangPapan() {
    setPapan(buatPapanSawahAwal());
    setGiliran(0);
    setPetakTerpilih(null);
    setTampilKunci(false);
    setRonde(1);
  }

  const daftarSel = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const kunci = `${r}-${c}`;
      const pemilikId = papan[kunci];
      const pemilik = pemilikId
        ? TIM_SAWAH.find((t) => t.id === pemilikId)
        : null;
      const nilai = nilaiPetak(r, c);
      const dapatDipilih = !selesai && bisaDitanami(papan, r, c, timSekarang.id);
      const sedangDipilih = petakTerpilih === kunci;
      const adalahLumbung = nilai === 500 && !pemilik;

      daftarSel.push({
        kunci,
        r,
        c,
        pemilik,
        nilai,
        dapatDipilih,
        sedangDipilih,
        adalahLumbung,
      });
    }
  }

  return (
    <div className="sawah-halaman">
      <div className="sb-kontainer">
        <header className="sb-topbar">
          <div className="sb-speed-brand">
            <button
              type="button"
              className="btn-sawah-kecil"
              onClick={onKembaliBeranda}
            >
              ← Beranda
            </button>
            <div className="sawah-judul-baris">
              <span className="sawah-judul">Rebut Sawah</span>
              <span className="sawah-tag">Territory Grid</span>
              <span className="sawah-sub">
                {sesi.bab} · {sesi.kelas} · Mode {sesi.mode}
              </span>
            </div>
          </div>

          <div className="sb-topbar-kanan">
            <div className="sawah-sub">
              Musim tanam {Math.min(ronde, TOTAL_RONDE_SAWAH)} / {TOTAL_RONDE_SAWAH}
            </div>
            <button
              type="button"
              className="btn-sawah-kecil"
              onClick={() => setTampilQr(true)}
            >
              QR Room
            </button>
            <div className="sawah-kode-pill">
              <span className="sawah-sub">Kode room</span>
              <span className="sawah-kode-angka">{sesi.kodeRoom}</span>
            </div>
          </div>
        </header>

        <div className="sawah-grid-utama">
          <div className="sawah-papan-bingkai">
            <div
              className="sawah-papan"
              role="grid"
              aria-label="Papan sawah 5 kali 5"
            >
              {daftarSel.map((sel) => {
                let kelasSel = 'sawah-sel ';
                if (sel.pemilik) kelasSel += 'sawah-sel-padi';
                else if (sel.nilai === 500) kelasSel += 'sawah-sel-emas';
                else kelasSel += 'sawah-sel-air';

                if (sel.sedangDipilih) kelasSel += ' sawah-sel-dipilih';
                else if (sel.dapatDipilih) kelasSel += ' sawah-sel-tunas';

                return (
                  <button
                    key={sel.kunci}
                    type="button"
                    disabled={!sel.dapatDipilih}
                    className={kelasSel}
                    style={
                      sel.pemilik
                        ? { boxShadow: `inset 0 0 0 4px ${sel.pemilik.bg}` }
                        : undefined
                    }
                    aria-label={`Petak baris ${sel.r + 1} kolom ${sel.c + 1}, ${sel.nilai} poin`}
                    onClick={() => {
                      setPetakTerpilih(sel.kunci);
                      setTampilKunci(false);
                    }}
                  >
                    {sel.pemilik && (
                      <span
                        className="sawah-bendera"
                        style={{
                          background: sel.pemilik.bg,
                          color: sel.pemilik.fg,
                        }}
                      >
                        {sel.pemilik.id}
                      </span>
                    )}

                    {sel.adalahLumbung && (
                      <svg
                        aria-hidden="true"
                        width="34"
                        height="34"
                        viewBox="0 0 48 48"
                        fill="none"
                        stroke="#4A2F0E"
                        strokeWidth="3"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                      >
                        <path d="M6 22L24 8l18 14" />
                        <path d="M11 19v21h26V19" />
                        <path d="M19 40V29h10v11" />
                        <path d="M24 29v11" />
                      </svg>
                    )}

                    {sel.dapatDipilih && !sel.sedangDipilih && !sel.adalahLumbung && (
                      <svg
                        aria-hidden="true"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#FFF6D6"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 21v-9" />
                        <path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z" />
                        <path d="M12 15c0-3-2-5-6-5 0 3 2 5 6 5z" />
                      </svg>
                    )}

                    <span
                      className={
                        sel.nilai === 500 && !sel.pemilik
                          ? 'sawah-nilai sawah-nilai-emas'
                          : 'sawah-nilai'
                      }
                    >
                      {sel.nilai === 500 ? 'Lumbung 500' : sel.nilai}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sawah-kanan">
            {selesai ? (
              <div className="sawah-kartu-menang">
                <div className="sawah-giliran-label">Panen selesai!</div>
                <div className="sawah-giliran-nama">
                  Pemenang: {skorTim[0].nama} ({skorTim[0].poin} poin)
                </div>
                <div className="sawah-aksi-baris">
                  <button
                    type="button"
                    className="btn-sawah-benar"
                    onClick={() => onSelesaiSesi(sesi.id)}
                  >
                    Simpan &amp; Selesaikan sesi
                  </button>
                  <button
                    type="button"
                    className="btn-sawah-salah"
                    onClick={handleUlangPapan}
                  >
                    Main ulang
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="sawah-giliran"
                style={{ background: timSekarang.bg, color: timSekarang.fg }}
              >
                <div className="sawah-giliran-label">Giliran menanam</div>
                <div className="sawah-giliran-nama">{timSekarang.nama}</div>
                <div className="sawah-giliran-ket">
                  Kapten memilih petak bertanda tunas yang bersebelahan dengan sawah tim.
                </div>
              </div>
            )}

            {!selesai && soalPetak ? (
              <div className="sawah-kartu-soal">
                <div className="sawah-soal-kepala">
                  <span className="sawah-soal-tag">
                    {judulDipilih} · {nilaiDipilih} poin · {bloomDariNilai(nilaiDipilih)}
                  </span>
                  <span className="sawah-soal-durasi">{soalPetak.durasi} dtk</span>
                </div>
                <p className="sawah-soal-teks">{soalPetak.teks}</p>

                {tampilKunci && (
                  <div className="sawah-kunci-box">
                    <strong>Kunci: {soalPetak.kunci}</strong>
                    {soalPetak.pembahasan && (
                      <div>{soalPetak.pembahasan}</div>
                    )}
                  </div>
                )}

                <div className="sawah-sub">
                  Tim berdiskusi di HP, kapten mengirim jawaban akhir tim.
                </div>

                <div className="sawah-aksi-baris">
                  <button
                    type="button"
                    className="btn-sawah-kecil"
                    onClick={() => setTampilKunci((prev) => !prev)}
                  >
                    {tampilKunci ? 'Tutup kunci' : 'Lihat kunci'}
                  </button>
                  <button
                    type="button"
                    className="btn-sawah-benar"
                    onClick={handleBenar}
                  >
                    Benar · tanami petak
                  </button>
                  <button
                    type="button"
                    className="btn-sawah-salah"
                    onClick={handleSalah}
                  >
                    Salah · giliran berikut
                  </button>
                </div>
              </div>
            ) : (
              !selesai && (
                <div className="sawah-petunjuk">
                  Ketuk petak bertanda tunas pada papan 5×5 untuk membuka soal. Petak tengah
                  adalah <strong>lumbung padi (500)</strong>: soal tersulit, panen terbesar.
                </div>
              )
            )}

            <div className="sawah-klasemen">
              <div className="sawah-sub">Hasil panen sementara</div>
              {skorTim.map((t) => (
                <div key={t.id} className="sawah-klasemen-baris">
                  <span
                    className="sawah-klasemen-badge"
                    style={{ background: t.bg, color: t.fg }}
                  >
                    {t.id}
                  </span>
                  <span className="sawah-klasemen-nama">{t.nama}</span>
                  <span className="sawah-sub">{t.petak} petak</span>
                  <span className="sawah-klasemen-poin">{t.poin}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {tampilQr && (
        <ModalQrRoom sesi={sesi} onTutup={() => setTampilQr(false)} />
      )}
    </div>
  );
}
