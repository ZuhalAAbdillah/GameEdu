import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import RoomCode from '../../components/arena/RoomCode.jsx';
import SawahBoard from '../../components/arena/SawahBoard.jsx';
import TeamBadge from '../../components/arena/TeamBadge.jsx';
import ModalQrRoom from '../../components/guru/ModalQrRoom.jsx';
import { DAFTAR_TIM } from '../../theme/tokens.js';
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
  ambilPapanSawah,
  simpanPetakSawah,
  ubahStatusSesi,
} from '../../services/api.js';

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
  const [giliran, setGiliran] = useState(0);
  const [petakTerpilih, setPetakTerpilih] = useState(null);
  const [ronde, setRonde] = useState(1);
  const [detikTerpakai, setDetikTerpakai] = useState(0);
  const [tampilKunci, setTampilKunci] = useState(false);
  const [tampilQr, setTampilQr] = useState(false);

  useEffect(() => {
    if (!sesi?.id) return;
    let aktif = true;
    ambilPapanSawah(sesi.id)
      .then((data) => {
        if (aktif && data) setPapan(petakanBarisKeObjek(data));
      })
      .catch(() => {
        // gunakan papan awal bila API papan belum tersedia
      });
    return () => {
      aktif = false;
    };
  }, [sesi?.id]);

  const timSekarang = DAFTAR_TIM[giliran];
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
    soalPetak = pilihSoalUntukPetak(soalSesi, nilaiDipilih, ronde + r + c);
  }

  const durasiSoal = Number(soalPetak?.durasiDetik) || 30;
  const sisaDetik = Math.max(0, durasiSoal - detikTerpakai);

  useEffect(() => {
    if (!petakTerpilih || selesai || tampilKunci || sisaDetik <= 0) return;
    const idTimer = window.setInterval(() => {
      setDetikTerpakai((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(idTimer);
  }, [petakTerpilih, selesai, tampilKunci, sisaDetik]);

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

  function lanjutGiliran(papanBaru) {
    if (papanBaru) setPapan(papanBaru);
    setGiliran((prev) => (prev + 1) % DAFTAR_TIM.length);
    setPetakTerpilih(null);
    setDetikTerpakai(0);
    setTampilKunci(false);
    setRonde((prev) => prev + 1);
  }

  async function handleBenar() {
    if (!petakTerpilih) return;
    const [baris, kolom] = petakTerpilih.split('-').map(Number);
    const papanBaru = { ...papan, [petakTerpilih]: timSekarang.id };
    lanjutGiliran(papanBaru);
    try {
      await simpanPetakSawah(sesi.id, {
        baris,
        kolom,
        timPemilik: timSekarang.id,
      });
    } catch {
      // papan lokal tetap diperbarui
    }
  }

  async function handleUlangPapan() {
    setPapan(buatPapanSawahAwal());
    setGiliran(0);
    setPetakTerpilih(null);
    setDetikTerpakai(0);
    setTampilKunci(false);
    setRonde(1);
    try {
      await simpanPetakSawah(sesi.id, { reset: true });
    } catch {
      // abaikan bila offline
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
            onPilihPetak={(kunci) => {
              setPetakTerpilih(kunci);
              setDetikTerpakai(0);
              setTampilKunci(false);
            }}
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
                      {soalPetak.opsi.map((o) => (
                        <div
                          key={o.id ?? o.huruf}
                          className={
                            tampilKunci && o.isKunci
                              ? 'sawah-opsi-item sawah-opsi-benar'
                              : 'sawah-opsi-item'
                          }
                        >
                          <span className="sawah-opsi-huruf">{o.huruf}</span>
                          <span>{o.teks}</span>
                        </div>
                      ))}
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
                      onClick={() => lanjutGiliran(null)}
                    >
                      Salah · giliran berikut
                    </button>
                  </div>
                </div>
              ) : (
                !selesai && (
                  <div className="sawah-petunjuk">
                    Ketuk petak bertanda tunas untuk membuka soal. Petak tengah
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
