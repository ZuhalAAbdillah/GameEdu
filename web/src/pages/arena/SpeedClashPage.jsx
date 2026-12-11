import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import RoomCode from '../../components/arena/RoomCode.jsx';
import Timer from '../../components/arena/Timer.jsx';
import OptionTile from '../../components/arena/OptionTile.jsx';
import Leaderboard from '../../components/arena/Leaderboard.jsx';
import ModalQrRoom from '../../components/guru/ModalQrRoom.jsx';
import { useArena } from '../../hooks/useArena.js';
import { ubahStatusSesi } from '../../services/api.js';

export default function SpeedClashPage() {
  const navigate = useNavigate();
  const { kodeRoom } = useParams();
  const { sesi, soalSesi, siswaKelas, memuat, error } = useArena(kodeRoom);

  const [indeks, setIndeks] = useState(0);
  const [detikTerpakai, setDetikTerpakai] = useState(0);
  const [jeda, setJeda] = useState(false);
  const [jawabanTerbuka, setJawabanTerbuka] = useState(false);
  const [tampilPodium, setTampilPodium] = useState(false);
  const [tampilQr, setTampilQr] = useState(false);
  const [bonusPoin, setBonusPoin] = useState({});

  const soalAktif = soalSesi[indeks];
  const durasiAwal = Number(soalAktif?.durasiDetik) || 30;
  const sisaDetik = Math.max(0, durasiAwal - detikTerpakai);
  const adalahTerakhir = indeks + 1 >= soalSesi.length;

  useEffect(() => {
    if (memuat || jeda || jawabanTerbuka || tampilPodium || sisaDetik <= 0) return;
    const idTimer = window.setInterval(() => {
      setDetikTerpakai((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(idTimer);
  }, [memuat, jeda, jawabanTerbuka, tampilPodium, sisaDetik]);

  useEffect(() => {
    function handleKey(e) {
      if (tampilQr || tampilPodium || !soalAktif) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setJeda((prev) => !prev);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (!jawabanTerbuka) {
          setJawabanTerbuka(true);
        } else if (adalahTerakhir) {
          setTampilPodium(true);
        } else {
          setIndeks((prev) => prev + 1);
          setDetikTerpakai(0);
          setJawabanTerbuka(false);
          setJeda(false);
        }
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [tampilQr, tampilPodium, soalAktif, jawabanTerbuka, adalahTerakhir]);

  if (memuat) {
    return (
      <div className="sb-halaman">
        <div className="sb-kontainer">Memuat arena Speed Clash…</div>
      </div>
    );
  }

  if (!sesi || !soalAktif) {
    return (
      <div className="sb-halaman">
        <div className="sb-kontainer">
          <p>{error || 'Sesi atau soal tidak ditemukan.'}</p>
          <button
            type="button"
            className="btn-sb-outline"
            onClick={() => navigate('/arena/beranda')}
          >
            ← Kembali ke Beranda Smartboard
          </button>
        </div>
      </div>
    );
  }

  const siswaDenganSkor = siswaKelas.map((s) => ({
    ...s,
    poin: (Number(s.poin) || 0) + (bonusPoin[s.id] || 0),
  }));
  const peringkatTop5 = [...siswaDenganSkor]
    .sort((a, b) => b.poin - a.poin)
    .slice(0, 5);

  const totalSiswa = siswaKelas.length;
  const sudahMenjawab = jawabanTerbuka
    ? totalSiswa
    : Object.keys(bonusPoin).length;

  const kunciOpsi = (soalAktif.opsi ?? []).find((o) => o.isKunci);
  const teksKunci =
    soalAktif.tipe === 'isian'
      ? soalAktif.kunciIsian
      : kunciOpsi
        ? `${kunciOpsi.huruf}. ${kunciOpsi.teks}`
        : '-';

  function handleTambahPoinSiswa(siswaId, tambahan = 100) {
    setBonusPoin((prev) => ({
      ...prev,
      [siswaId]: (prev[siswaId] || 0) + tambahan,
    }));
  }

  function handleSoalBerikutnya() {
    if (adalahTerakhir) {
      setTampilPodium(true);
      return;
    }
    setIndeks((prev) => prev + 1);
    setDetikTerpakai(0);
    setJawabanTerbuka(false);
    setJeda(false);
  }

  async function handleSelesaikanSesi() {
    try {
      await ubahStatusSesi(sesi.id, 'selesai');
    } catch {
      // tetap kembali ke beranda smartboard
    }
    navigate('/arena/beranda');
  }

  function handleMainUlang() {
    setIndeks(0);
    setDetikTerpakai(0);
    setJeda(false);
    setJawabanTerbuka(false);
    setTampilPodium(false);
    setBonusPoin({});
  }

  return (
    <div className="sb-halaman">
      <div className="sb-kontainer">
        <header className="sb-topbar">
          <div className="sb-speed-brand-teks">
            <Link
              to="/arena/beranda"
              className="sb-speed-judul btn-link-polos"
              title="Kembali ke Beranda Smartboard"
            >
              DOLAN Arena
            </Link>
            <span className="sb-speed-sub">
              Speed Clash · Informatika · {sesi.kuisJudul}
            </span>
          </div>

          <div className="sb-topbar-kanan">
            <div className="sb-nomor-soal">
              Soal {indeks + 1} / {soalSesi.length}
            </div>
            <button
              type="button"
              className="sb-kode-pill"
              onClick={() => setTampilQr(true)}
              title="Klik untuk membuka QR Room"
              style={{ cursor: 'pointer' }}
            >
              <RoomCode kodeRoom={sesi.kodeRoom} inline />
            </button>
          </div>
        </header>

        {tampilPodium ? (
          <section className="sb-podium-kartu" aria-label="Podium pemenang">
            <div className="sb-label-bagian">Sesi selesai · Podium Speed Clash</div>
            <h1 className="sb-judul">
              {peringkatTop5[0]
                ? `Juara 1: ${peringkatTop5[0].nama}`
                : 'Semua soal selesai!'}
            </h1>
            <p className="sb-sub">
              Rekap peringkat akhir kelas {sesi.kelasNama} pada sesi {sesi.nama}.
            </p>

            <div className="sb-podium-grid">
              {peringkatTop5.slice(0, 3).map((s, idx) => (
                <div
                  key={s.id}
                  className={
                    idx === 0
                      ? 'sb-podium-slot sb-podium-juara1'
                      : 'sb-podium-slot'
                  }
                >
                  <div className="sb-podium-peringkat">#{idx + 1}</div>
                  <div className="sb-podium-nama">{s.nama}</div>
                  <div className="sb-podium-poin">{s.poin} poin</div>
                </div>
              ))}
            </div>

            <div className="sb-podium-aksi">
              <button
                type="button"
                className="btn-sb-outline"
                onClick={handleMainUlang}
              >
                Main ulang
              </button>
              <button
                type="button"
                className="btn-sb-oranye"
                onClick={handleSelesaikanSesi}
              >
                Simpan &amp; Selesaikan sesi
              </button>
            </div>
          </section>
        ) : (
          <div className="sb-live-grid">
            <div className="sb-live-kiri">
              <div className="sb-kotak-soal">
                <p className="sb-soal-besar">{soalAktif.teks}</p>

                {jawabanTerbuka && (
                  <div className="sb-kotak-bahas">
                    <strong>Kunci jawaban: {teksKunci}</strong>
                    {soalAktif.pembahasan && (
                      <p className="sb-bahas-teks">{soalAktif.pembahasan}</p>
                    )}
                  </div>
                )}
              </div>

              {soalAktif.tipe === 'isian' ? (
                <div className="sb-isian-box">
                  {jawabanTerbuka ? (
                    <>
                      <div className="sb-isian-label">Jawaban benar</div>
                      <div className="sb-isian-nilai">{soalAktif.kunciIsian}</div>
                    </>
                  ) : (
                    <div className="sb-isian-tunggu">
                      Siswa sedang mengetik jawaban singkat di aplikasi DOLAN…
                    </div>
                  )}
                </div>
              ) : (
                <div className="sb-grid-opsi">
                  {(soalAktif.opsi ?? []).map((o) => (
                    <OptionTile
                      key={o.huruf}
                      opsi={o}
                      jawabanTerbuka={jawabanTerbuka}
                    />
                  ))}
                </div>
              )}
            </div>

            <aside className="sb-live-kanan" aria-label="Status arena">
              <Timer
                sisaDetik={sisaDetik}
                durasiAwal={durasiAwal}
                sudahMenjawab={sudahMenjawab}
                totalSiswa={totalSiswa}
                jeda={jeda}
                onToggleJeda={() => setJeda((prev) => !prev)}
              />

              <Leaderboard judul="Papan peringkat" daftar={peringkatTop5} />

              {jawabanTerbuka && siswaDenganSkor.length > 0 && (
                <div className="sb-kartu">
                  <div className="sb-label-bagian">Beri poin jawaban benar</div>
                  <div className="sb-award-list">
                    {siswaDenganSkor.map((s) => (
                      <div key={s.id} className="sb-award-baris">
                        <span className="sb-rank-nama">{s.nama}</span>
                        <button
                          type="button"
                          className="btn-sb-kecil"
                          onClick={() => handleTambahPoinSiswa(s.id, 100)}
                        >
                          +100
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="sb-aksi-bawah">
                <button
                  type="button"
                  className="btn-sb-outline"
                  onClick={() => setJawabanTerbuka((prev) => !prev)}
                >
                  {jawabanTerbuka ? 'Tutup kunci' : 'Buka jawaban'}
                </button>
                <button
                  type="button"
                  className="btn-sb-oranye"
                  onClick={handleSoalBerikutnya}
                >
                  {adalahTerakhir ? 'Lihat podium' : 'Soal berikutnya'}
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>

      <ModalQrRoom sesi={tampilQr ? sesi : null} onTutup={() => setTampilQr(false)} />
    </div>
  );
}
