import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import RoomCode from '../../components/arena/RoomCode.jsx';
import SawahBoard from '../../components/arena/SawahBoard.jsx';
import TeamBadge from '../../components/arena/TeamBadge.jsx';
import ModalQrRoom from '../../components/guru/ModalQrRoom.jsx';
import { DAFTAR_TIM, TIM } from '../../theme/tokens.js';
import {
  TOTAL_RONDE_SAWAH,
  buatPapanSawahAwal,
  nilaiPetak,
  bloomDariNilai,
  hitungSkorTim,
  pilihSoalUntukPetak,
  useArena,
} from '../../hooks/useArena.js';
import {
  ambilStatusLiveSesi,
  kirimAksiHostSesi,
  ubahStatusSesi,
} from '../../services/api.js';
import { hubungkanRoomRealtime } from '../../services/socket.js';

function petakanBarisKeObjek(dataPapan, timAktif) {
  if (!dataPapan) return buatPapanSawahAwal(timAktif);
  if (Array.isArray(dataPapan)) {
    const hasil = {};
    for (const p of dataPapan) {
      if (p.timPemilik) hasil[`${p.baris}-${p.kolom}`] = p.timPemilik;
    }
    return Object.keys(hasil).length > 0 ? hasil : buatPapanSawahAwal(timAktif);
  }
  return { ...buatPapanSawahAwal(timAktif), ...dataPapan };
}

export default function RebutSawahPage() {
  const navigate = useNavigate();
  const { kodeRoom } = useParams();
  const { sesi, soalSesi, memuat, error } = useArena(kodeRoom);

  const [timAktif, setTimAktif] = useState(['A', 'B']);
  const [papan, setPapan] = useState(() => buatPapanSawahAwal(['A', 'B']));
  const [pesertaLive, setPesertaLive] = useState([]);
  const [timGiliranId, setTimGiliranId] = useState('A');
  const [petakTerpilih, setPetakTerpilih] = useState(null);
  const [soalIdServer, setSoalIdServer] = useState(null);
  const [suaraPerHuruf, setSuaraPerHuruf] = useState({ A: 0, B: 0, C: 0, D: 0 });
  const [totalSuara, setTotalSuara] = useState(0);
  const [hasilTerakhir, setHasilTerakhir] = useState(null);
  const [ronde, setRonde] = useState(1);
  const [sisaDetik, setSisaDetik] = useState(35);
  const [selesai, setSelesai] = useState(false);
  const [tampilQr, setTampilQr] = useState(false);

  const terapkanStatusServer = useCallback((res) => {
    if (!res) return;
    const daftarTim =
      Array.isArray(res.state?.timAktif) && res.state.timAktif.length > 0
        ? res.state.timAktif
        : ['A', 'B'];
    setTimAktif(daftarTim);
    if (res.papan) setPapan(petakanBarisKeObjek(res.papan, daftarTim));
    if (Array.isArray(res.peserta)) setPesertaLive(res.peserta);
    if (res.state) {
      setTimGiliranId(res.state.timGiliran || daftarTim[0] || 'A');
      setRonde(Number(res.state.ronde) || 1);
      setSisaDetik(Number(res.state.sisaDetik) || 0);
      setSelesai(res.state.fase === 'selesai');
      setSuaraPerHuruf(res.state.suaraPerHuruf ?? { A: 0, B: 0, C: 0, D: 0 });
      setTotalSuara(Number(res.state.totalSuara) || 0);
      setHasilTerakhir(res.state.hasilTerakhir ?? null);
      if (res.state.petakTerpilih) {
        setPetakTerpilih(
          `${res.state.petakTerpilih.baris}-${res.state.petakTerpilih.kolom}`
        );
        setSoalIdServer(res.state.petakTerpilih.soalId ?? null);
      } else {
        setPetakTerpilih(null);
        setSoalIdServer(null);
      }
    }
  }, []);

  useEffect(() => {
    if (!sesi?.id) return;
    let aktif = true;
    const muatStatus = () => {
      ambilStatusLiveSesi(sesi.id)
        .then((res) => {
          if (aktif && res) terapkanStatusServer(res);
        })
        .catch(() => {});
    };
    muatStatus();
    const tutupSocket = hubungkanRoomRealtime(sesi.kodeRoom || kodeRoom, 'guru', muatStatus);
    const idPoll = window.setInterval(muatStatus, 1000);
    return () => {
      aktif = false;
      tutupSocket();
      window.clearInterval(idPoll);
    };
  }, [sesi?.id, sesi?.kodeRoom, kodeRoom, terapkanStatusServer]);

  const timSekarang = TIM[timGiliranId] ?? DAFTAR_TIM[0];
  const skorTim = hitungSkorTim(papan, timAktif);

  let nilaiDipilih = 0;
  let judulDipilih = '';
  let soalPetak = null;

  if (petakTerpilih) {
    const [r, c] = petakTerpilih.split('-').map(Number);
    nilaiDipilih = nilaiPetak(r, c);
    judulDipilih =
      nilaiDipilih === 500 ? 'Lumbung padi' : `Petak ${r + 1}·${c + 1}`;
    soalPetak =
      (soalIdServer ? soalSesi.find((s) => s.id === soalIdServer) : null) ??
      pilihSoalUntukPetak(soalSesi, nilaiDipilih, ronde + r + c);
  }

  const durasiSoal = Number(soalPetak?.durasiDetik) || 35;

  if (memuat) {
    return (
      <div className="sawah-halaman">
        <div className="sb-kontainer">Memuat papan Rebut Sawah…</div>
      </div>
    );
  }

  if (!sesi) {
    return (
      <div className="sawah-halaman">
        <div className="sb-kontainer">
          <p>{error || 'Sesi tidak ditemukan.'}</p>
          <button
            type="button"
            className="btn-sawah-kecil"
            onClick={() => navigate('/arena/beranda')}
          >
            ← Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  const anggotaTimGiliran = pesertaLive.filter((p) => p.tim === timSekarang.id);
  const infoHasilTim = hasilTerakhir ? TIM[hasilTerakhir.tim] ?? TIM.A : null;

  async function handleLewatiGiliran() {
    try {
      const res = await kirimAksiHostSesi(sesi.id, { aksi: 'ganti_giliran' });
      terapkanStatusServer(res);
    } catch {
      // abaikan bila koneksi terganggu sementara
    }
  }

  async function handleUlangPapan() {
    try {
      const res = await kirimAksiHostSesi(sesi.id, { aksi: 'ulang' });
      terapkanStatusServer(res);
    } catch {
      // abaikan
    }
  }

  async function handleAkhiriSesi() {
    try {
      await kirimAksiHostSesi(sesi.id, { aksi: 'selesai' });
      await ubahStatusSesi(sesi.id, 'selesai');
    } catch {
      // tetap kembali ke beranda
    }
    navigate('/arena/beranda');
  }

  return (
    <div className="sawah-halaman">
      <div className="sb-kontainer">
        <header className="sb-topbar">
          <div className="sawah-judul-baris">
            <Link
              to="/arena/beranda"
              className="sawah-judul btn-link-polos"
              title="Kembali ke Beranda Smartboard"
            >
              Rebut Sawah
            </Link>
            <span className="sawah-tag">Territory Grid · Live</span>
            <span className="sawah-sub">
              Informatika · {sesi.kuisJudul} · {pesertaLive.length} pemain masuk
            </span>
          </div>

          <div className="sb-topbar-kanan">
            <div className="sawah-sub">
              Musim tanam {Math.min(ronde, TOTAL_RONDE_SAWAH)} / {TOTAL_RONDE_SAWAH}
            </div>
            <button
              type="button"
              className="sawah-kode-pill"
              onClick={() => setTampilQr(true)}
              title="Klik untuk membuka QR Room"
              style={{ cursor: 'pointer' }}
            >
              <RoomCode kodeRoom={sesi.kodeRoom} gelapSawah inline />
            </button>
          </div>
        </header>

        <div className="sawah-grid-utama">
          <SawahBoard
            papan={papan}
            idTimGiliran={timSekarang.id}
            petakTerpilih={petakTerpilih}
            selesai={selesai}
            readOnly
          />

          <div className="sawah-kanan">
            <div className="sawah-kanan-atas">
              {selesai ? (
                <div className="sawah-kartu-menang">
                  <div className="sawah-giliran-label">Panen selesai!</div>
                  <div className="sawah-giliran-nama">
                    Pemenang: Tim {skorTim[0]?.nama ?? '-'} ({skorTim[0]?.poin ?? 0} poin)
                  </div>
                  <div className="sawah-aksi-baris">
                    <button
                      type="button"
                      className="btn-sawah-benar"
                      onClick={handleAkhiriSesi}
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
                  <div className="sawah-giliran-label">
                    {petakTerpilih ? 'Sedang menjawab soal' : 'Giliran menanam'}
                  </div>
                  <div className="sawah-giliran-nama">Tim {timSekarang.nama}</div>
                  <div className="sawah-giliran-ket">
                    {anggotaTimGiliran.length > 0
                      ? `Pemain aktif: ${anggotaTimGiliran.map((p) => p.nama.split(' ')[0]).join(', ')}`
                      : 'Menunggu pemain tim bergabung lewat kode room atau QR.'}
                  </div>
                </div>
              )}

              {!selesai && soalPetak ? (
                <div className="sawah-kartu-soal">
                  <div className="sawah-soal-kepala">
                    <span className="sawah-soal-tag">
                      {judulDipilih} · {nilaiDipilih} poin · {bloomDariNilai(nilaiDipilih)}
                    </span>
                    <span className="sawah-soal-durasi">
                      {sisaDetik} / {durasiSoal} dtk
                    </span>
                  </div>
                  <p className="sawah-soal-teks">{soalPetak.teks}</p>

                  {soalPetak.tipe !== 'isian' && (soalPetak.opsi?.length ?? 0) > 0 && (
                    <div className="sawah-opsi-grid">
                      {soalPetak.opsi.map((o) => {
                        const jmlSuara = Number(suaraPerHuruf?.[o.huruf]) || 0;
                        return (
                          <div key={o.id ?? o.huruf} className="sawah-opsi-item">
                            <span className="sawah-opsi-huruf">{o.huruf}</span>
                            <span style={{ flex: 1 }}>{o.teks}</span>
                            {jmlSuara > 0 && (
                              <span style={{ fontSize: 11.5, opacity: 0.85 }}>
                                {jmlSuara} suara
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="sawah-petunjuk" style={{ marginTop: 4 }}>
                    {totalSuara > 0
                      ? `${totalSuara} suara tim sudah masuk. Menunggu Tim ${timSekarang.nama} mengunci jawaban di HP (otomatis dinilai saat waktu habis).`
                      : `Menunggu Tim ${timSekarang.nama} berdiskusi dan mengirim jawaban dari HP…`}
                  </div>
                </div>
              ) : (
                !selesai && (
                  <>
                    {hasilTerakhir && infoHasilTim && (
                      <div className="sawah-kunci-box">
                        <strong>
                          {hasilTerakhir.benar
                            ? `✓ Tim ${infoHasilTim.nama} menanami petak ${hasilTerakhir.baris + 1}·${hasilTerakhir.kolom + 1} (+${hasilTerakhir.nilai} poin)`
                            : hasilTerakhir.waktuHabis
                              ? `⏱ Waktu Tim ${infoHasilTim.nama} habis · Kunci: ${hasilTerakhir.kunci || '-'}`
                              : `✕ Jawaban Tim ${infoHasilTim.nama} belum tepat · Kunci: ${hasilTerakhir.kunci || '-'}`}
                        </strong>
                        {hasilTerakhir.pembahasan && (
                          <div style={{ marginTop: 4 }}>{hasilTerakhir.pembahasan}</div>
                        )}
                      </div>
                    )}

                    <div className="sawah-petunjuk">
                      Menunggu Kapten <strong>Tim {timSekarang.nama}</strong> memilih petak
                      bertanda tunas dari HP. Jawaban dinilai otomatis di server dan langsung
                      memperbarui papan.
                    </div>
                  </>
                )
              )}

              {!selesai && (
                <div className="sawah-aksi-baris">
                  <button
                    type="button"
                    className="btn-sawah-kecil"
                    onClick={handleLewatiGiliran}
                  >
                    Lewati giliran
                  </button>
                  <button
                    type="button"
                    className="btn-sawah-kecil"
                    onClick={handleUlangPapan}
                  >
                    Main ulang
                  </button>
                  <button
                    type="button"
                    className="btn-sawah-salah"
                    onClick={handleAkhiriSesi}
                  >
                    Akhiri sesi
                  </button>
                </div>
              )}
            </div>

            <div className="sawah-klasemen">
              <div className="sawah-sub">Hasil panen sementara</div>
              {skorTim.map((t) => {
                const jmlPemain = pesertaLive.filter((p) => p.tim === t.id).length;
                return (
                  <div key={t.id} className="sawah-klasemen-baris">
                    <TeamBadge tim={t} />
                    <span className="sawah-klasemen-nama">
                      Tim {t.nama}
                      {jmlPemain > 0 ? ` (${jmlPemain})` : ''}
                    </span>
                    <span className="sawah-sub">{t.petak} petak</span>
                    <span className="sawah-klasemen-poin">{t.poin}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <ModalQrRoom sesi={tampilQr ? sesi : null} onTutup={() => setTampilQr(false)} />
    </div>
  );
}
