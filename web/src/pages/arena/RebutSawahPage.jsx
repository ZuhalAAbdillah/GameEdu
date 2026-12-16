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
  PAKAI_DUMMY,
  ambilStatusLiveSesi,
  kirimAksiHostSesi,
  simpanPetakSawah,
  ubahStatusSesi,
} from '../../services/api.js';
import { hubungkanRoomRealtime } from '../../services/socket.js';

function petakanBarisKeObjek(dataPapan) {
  if (!dataPapan) return buatPapanSawahAwal();
  if (Array.isArray(dataPapan)) {
    const hasil = {};
    for (const p of dataPapan) {
      if (p.timPemilik) hasil[`${p.baris}-${p.kolom}`] = p.timPemilik;
    }
    return Object.keys(hasil).length > 0 ? hasil : buatPapanSawahAwal();
  }
  return { ...buatPapanSawahAwal(), ...dataPapan };
}

export default function RebutSawahPage() {
  const navigate = useNavigate();
  const { kodeRoom } = useParams();
  const { sesi, soalSesi, memuat, error } = useArena(kodeRoom);

  const [papan, setPapan] = useState(() => buatPapanSawahAwal());
  const [timGiliranId, setTimGiliranId] = useState('A');
  const [petakTerpilih, setPetakTerpilih] = useState(null);
  const [soalIdServer, setSoalIdServer] = useState(null);
  const [suaraPerHuruf, setSuaraPerHuruf] = useState({ A: 0, B: 0, C: 0, D: 0 });
  const [ronde, setRonde] = useState(1);
  const [sisaDetik, setSisaDetik] = useState(35);
  const [tampilKunci, setTampilKunci] = useState(false);
  const [selesai, setSelesai] = useState(false);
  const [tampilQr, setTampilQr] = useState(false);

  const terapkanStatusServer = useCallback((res) => {
    if (!res) return;
    if (res.papan) setPapan(petakanBarisKeObjek(res.papan));
    if (res.state) {
      setTimGiliranId(res.state.timGiliran || 'A');
      setRonde(Number(res.state.ronde) || 1);
      setSisaDetik(Number(res.state.sisaDetik) || 0);
      setTampilKunci(Boolean(res.state.kunciTerbuka));
      setSelesai(res.state.fase === 'selesai');
      setSuaraPerHuruf(res.state.suaraPerHuruf ?? { A: 0, B: 0, C: 0, D: 0 });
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
    const idPoll = window.setInterval(muatStatus, 1500);
    return () => {
      aktif = false;
      tutupSocket();
      window.clearInterval(idPoll);
    };
  }, [sesi?.id, sesi?.kodeRoom, kodeRoom, terapkanStatusServer]);

  const timSekarang = TIM[timGiliranId] ?? DAFTAR_TIM[0];
  const skorTim = hitungSkorTim(papan);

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

  const kunciOpsi = soalPetak?.opsi?.find((o) => o.isKunci);
  const teksKunci = !soalPetak
    ? '-'
    : soalPetak.tipe === 'isian'
      ? soalPetak.kunciIsian
      : kunciOpsi
        ? `${kunciOpsi.huruf}. ${kunciOpsi.teks}`
        : '-';

  async function handlePilihPetak(kunci) {
    const [baris, kolom] = kunci.split('-').map(Number);
    if (PAKAI_DUMMY) {
      setPetakTerpilih(kunci);
      setTampilKunci(false);
      return;
    }
    try {
      const res = await kirimAksiHostSesi(sesi.id, {
        aksi: 'pilih_petak',
        baris,
        kolom,
      });
      terapkanStatusServer(res);
    } catch {
      // abaikan bila gagal
    }
  }

  async function handlePutuskanPetak(benar) {
    if (!petakTerpilih) return;
    if (PAKAI_DUMMY) {
      const [baris, kolom] = petakTerpilih.split('-').map(Number);
      if (benar) {
        setPapan((prev) => ({ ...prev, [petakTerpilih]: timSekarang.id }));
        await simpanPetakSawah(sesi.id, { baris, kolom, timPemilik: timSekarang.id });
      }
      const idx = DAFTAR_TIM.findIndex((t) => t.id === timSekarang.id);
      setTimGiliranId(DAFTAR_TIM[(idx + 1) % DAFTAR_TIM.length].id);
      setPetakTerpilih(null);
      setTampilKunci(false);
      setRonde((r) => r + 1);
      return;
    }
    try {
      const res = await kirimAksiHostSesi(sesi.id, {
        aksi: 'selesaikan_petak',
        benar,
      });
      terapkanStatusServer(res);
    } catch {
      // abaikan bila gagal
    }
  }

  async function handleToggleKunci() {
    if (PAKAI_DUMMY) {
      setTampilKunci((prev) => !prev);
      return;
    }
    try {
      const res = await kirimAksiHostSesi(sesi.id, { aksi: 'buka_jawaban' });
      terapkanStatusServer(res);
    } catch {
      // abaikan
    }
  }

  async function handleUlangPapan() {
    if (PAKAI_DUMMY) {
      setPapan(buatPapanSawahAwal());
      setTimGiliranId('A');
      setPetakTerpilih(null);
      setRonde(1);
      setSelesai(false);
      await simpanPetakSawah(sesi.id, { reset: true });
      return;
    }
    try {
      const res = await kirimAksiHostSesi(sesi.id, { aksi: 'ulang' });
      terapkanStatusServer(res);
    } catch {
      // abaikan
    }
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
            <span className="sawah-tag">Territory Grid</span>
            <span className="sawah-sub">
              Informatika · {sesi.kuisJudul} · mode Arena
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
            onPilihPetak={handlePilihPetak}
          />

          <div className="sawah-kanan">
            <div className="sawah-kanan-atas">
              {selesai ? (
                <div className="sawah-kartu-menang">
                  <div className="sawah-giliran-label">Panen selesai!</div>
                  <div className="sawah-giliran-nama">
                    Pemenang: Tim {skorTim[0].nama} ({skorTim[0].poin} poin)
                  </div>
                  <div className="sawah-aksi-baris">
                    <button
                      type="button"
                      className="btn-sawah-benar"
                      onClick={async () => {
                        try {
                          await kirimAksiHostSesi(sesi.id, { aksi: 'selesai' });
                          await ubahStatusSesi(sesi.id, 'selesai');
                        } catch {
                          // tetap kembali ke beranda
                        }
                        navigate('/arena/beranda');
                      }}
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
                  <div className="sawah-giliran-nama">Tim {timSekarang.nama}</div>
                  <div className="sawah-giliran-ket">
                    Kapten memilih petak bertanda tunas, yang bersebelahan dengan sawah tim.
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
                          <div
                            key={o.id ?? o.huruf}
                            className={
                              tampilKunci && o.isKunci
                                ? 'sawah-opsi-item sawah-opsi-benar'
                                : 'sawah-opsi-item'
                            }
                          >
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

                  {tampilKunci && (
                    <div className="sawah-kunci-box">
                      <strong>Kunci: {teksKunci}</strong>
                      {soalPetak.pembahasan && <div>{soalPetak.pembahasan}</div>}
                    </div>
                  )}

                  <div className="sawah-aksi-baris">
                    <button
                      type="button"
                      className="btn-sawah-kecil"
                      onClick={handleToggleKunci}
                    >
                      {tampilKunci ? 'Tutup kunci' : 'Lihat kunci'}
                    </button>
                    <button
                      type="button"
                      className="btn-sawah-benar"
                      onClick={() => handlePutuskanPetak(true)}
                    >
                      Benar · tanami petak
                    </button>
                    <button
                      type="button"
                      className="btn-sawah-salah"
                      onClick={() => handlePutuskanPetak(false)}
                    >
                      Salah · giliran berikut
                    </button>
                  </div>
                </div>
              ) : (
                !selesai && (
                  <div className="sawah-petunjuk">
                    Ketuk petak bertanda tunas di Smartboard atau dari HP Kapten{' '}
                    <strong>Tim {timSekarang.nama}</strong> untuk membuka soal. Petak tengah
                    adalah <strong>lumbung padi (500)</strong>: soal tersulit, panen terbesar.
                  </div>
                )
              )}
            </div>

            <div className="sawah-klasemen">
              <div className="sawah-sub">Hasil panen sementara</div>
              {skorTim.map((t) => (
                <div key={t.id} className="sawah-klasemen-baris">
                  <TeamBadge tim={t} />
                  <span className="sawah-klasemen-nama">Tim {t.nama}</span>
                  <span className="sawah-sub">{t.petak} petak</span>
                  <span className="sawah-klasemen-poin">{t.poin}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ModalQrRoom sesi={tampilQr ? sesi : null} onTutup={() => setTampilQr(false)} />
    </div>
  );
}
