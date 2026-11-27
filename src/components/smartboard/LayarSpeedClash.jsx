import { useEffect, useState } from 'react';
import ModalQrRoom from '../ModalQrRoom.jsx';

const WARNA_TILE = {
  A: 'dolan-btn-a',
  B: 'dolan-btn-b',
  C: 'dolan-btn-c',
  D: 'dolan-btn-d',
};

export default function LayarSpeedClash({
  sesi,
  daftarSoal,
  daftarSiswaKelas,
  onSelesaiSesi,
  onKembaliBeranda,
}) {
  const soalBab = daftarSoal.filter((s) => s.bab === sesi.bab);
  const soalSesi = (soalBab.length > 0 ? soalBab : daftarSoal).slice(
    0,
    sesi.jumlahSoal
  );

  const [indeks, setIndeks] = useState(0);
  const soalAktif = soalSesi[indeks];
  const durasiAwal = Number(soalAktif?.durasi) || 30;

  const [sisaDetik, setSisaDetik] = useState(durasiAwal);
  const [jeda, setJeda] = useState(false);
  const [jawabanTerbuka, setJawabanTerbuka] = useState(false);
  const [tampilQr, setTampilQr] = useState(false);

  useEffect(() => {
    if (jeda || jawabanTerbuka || sisaDetik <= 0) return;
    const idTimer = window.setInterval(() => {
      setSisaDetik((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(idTimer);
  }, [jeda, jawabanTerbuka, sisaDetik]);

  if (!soalAktif) {
    return (
      <div className="sb-halaman">
        <div className="sb-kontainer">
          <p>Belum ada soal di Bank Soal untuk ditampilkan.</p>
          <button
            type="button"
            className="btn-sb-outline"
            onClick={onKembaliBeranda}
          >
            ← Kembali ke Beranda Smartboard
          </button>
        </div>
      </div>
    );
  }

  const totalSiswa = Math.max(daftarSiswaKelas.length, 1);
  const proporsiWaktu = 1 - sisaDetik / durasiAwal;
  const sudahMenjawab = jawabanTerbuka
    ? totalSiswa
    : Math.min(totalSiswa, Math.max(1, Math.round(proporsiWaktu * totalSiswa)));
  const persenWaktu = Math.round((sisaDetik / durasiAwal) * 100);

  const peringkatTop5 = [...daftarSiswaKelas]
    .sort((a, b) => b.poin - a.poin)
    .slice(0, 5);

  const adalahTerakhir = indeks + 1 >= soalSesi.length;

  function handleSoalBerikutnya() {
    if (adalahTerakhir) {
      onSelesaiSesi(sesi.id);
      return;
    }
    const soalSelanjutnya = soalSesi[indeks + 1];
    setIndeks((prev) => prev + 1);
    setSisaDetik(Number(soalSelanjutnya?.durasi) || 30);
    setJawabanTerbuka(false);
    setJeda(false);
  }

  return (
    <div className="sb-halaman">
      <div className="sb-kontainer">
        <header className="sb-topbar">
          <div className="sb-speed-brand">
            <button
              type="button"
              className="btn-sb-kecil"
              onClick={onKembaliBeranda}
            >
              ← Beranda
            </button>
            <div>
              <div className="sb-speed-judul">GameEdu Smartboard</div>
              <div className="sb-speed-sub">
                {sesi.templateNama} · {sesi.bab} · {sesi.kelas}
              </div>
            </div>
          </div>

          <div className="sb-topbar-kanan">
            <div className="sb-nomor-soal">
              Soal {indeks + 1} / {soalSesi.length}
            </div>
            <button
              type="button"
              className="btn-login-siswa"
              onClick={() => setTampilQr(true)}
            >
              QR Room
            </button>
            <div className="sb-kode-pill">
              <span className="sb-kode-label">Kode room</span>
              <span className="sb-kode-angka">{sesi.kodeRoom}</span>
            </div>
          </div>
        </header>

        <div className="sb-live-grid">
          <div className="sb-live-kiri">
            <div className="sb-kotak-soal">
              <div className="sb-soal-chip">
                {soalAktif.mapel} · Level {soalAktif.bloom} · {soalAktif.tipe}
              </div>
              <p className="sb-soal-besar">{soalAktif.teks}</p>

              {jawabanTerbuka && (
                <div className="sb-kotak-bahas">
                  <strong>
                    Kunci jawaban: {soalAktif.kunci}
                  </strong>
                  {soalAktif.pembahasan && (
                    <p className="sb-bahas-teks">{soalAktif.pembahasan}</p>
                  )}
                </div>
              )}
            </div>

            {soalAktif.tipe === 'Isian singkat' ? (
              <div className="sb-isian-box">
                {jawabanTerbuka ? (
                  <>
                    <div className="sb-isian-label">Jawaban benar</div>
                    <div className="sb-isian-nilai">{soalAktif.kunci}</div>
                  </>
                ) : (
                  <div className="sb-isian-tunggu">
                    Siswa sedang mengetik jawaban singkat di HP (DOLAN)…
                  </div>
                )}
              </div>
            ) : (
              <div className="sb-grid-opsi">
                {soalAktif.opsi.map((o) => {
                  const benar = soalAktif.kunci === o.huruf;
                  const redup = jawabanTerbuka && !benar;
                  return (
                    <div
                      key={o.huruf}
                      className={`sb-tile-opsi ${WARNA_TILE[o.huruf] ?? 'dolan-btn-a'} ${jawabanTerbuka && benar ? 'sb-tile-benar' : ''} ${redup ? 'dolan-btn-redup' : ''}`}
                    >
                      <span className="sb-tile-huruf">{o.huruf}</span>
                      <span className="sb-tile-teks">{o.teks}</span>
                      {jawabanTerbuka && benar && (
                        <span className="pratinjau-tanda-benar">Kunci ✓</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="sb-live-kanan" aria-label="Status sesi">
            <div className="sb-kartu sb-kartu-timer">
              <div className="sb-label-bagian">Sisa waktu</div>
              <div className="sb-angka-timer">{sisaDetik}</div>
              <div className="sb-label-bagian">detik</div>
              <div className="dolan-timer-track sb-timer-lebar">
                <div
                  className="dolan-timer-fill"
                  style={{ width: `${persenWaktu}%` }}
                />
              </div>
              <div className="sb-status-jawab">
                <strong>{sudahMenjawab}</strong> dari {totalSiswa} siswa sudah menjawab
              </div>
              <button
                type="button"
                className="btn-sb-kecil"
                onClick={() => setJeda((prev) => !prev)}
              >
                {jeda ? 'Lanjutkan waktu' : 'Jeda waktu'}
              </button>
            </div>

            <div className="sb-kartu sb-kartu-rank">
              <div className="sb-label-bagian">Papan peringkat ({sesi.kelas})</div>
              {peringkatTop5.map((r, urutan) => (
                <div key={r.id} className="sb-rank-baris">
                  <span className="sb-rank-no">#{urutan + 1}</span>
                  <span className="sb-rank-nama">{r.nama}</span>
                  <span className="sb-rank-poin">{r.poin}</span>
                </div>
              ))}
            </div>

            <div className="sb-aksi-bawah">
              <button
                type="button"
                className="btn-sb-outline"
                onClick={() => setJawabanTerbuka((prev) => !prev)}
              >
                {jawabanTerbuka ? 'Sembunyikan kunci' : 'Buka jawaban'}
              </button>
              <button
                type="button"
                className="btn-sb-oranye"
                onClick={handleSoalBerikutnya}
              >
                {adalahTerakhir ? 'Selesaikan sesi' : 'Soal berikutnya →'}
              </button>
            </div>
          </aside>
        </div>
      </div>

      {tampilQr && (
        <ModalQrRoom sesi={sesi} onTutup={() => setTampilQr(false)} />
      )}
    </div>
  );
}
