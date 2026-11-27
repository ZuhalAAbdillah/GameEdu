import { useState } from 'react';
import SplashDolan from './SplashDolan.jsx';
import LoginSiswa from './LoginSiswa.jsx';
import BerandaSiswa from './BerandaSiswa.jsx';
import JoinRoomSiswa from './JoinRoomSiswa.jsx';
import LayarSoalSiswa from './LayarSoalSiswa.jsx';
import LayarHasilSiswa from './LayarHasilSiswa.jsx';
import TerritoryKaptenSiswa from './TerritoryKaptenSiswa.jsx';
import TerritoryDiskusiSiswa from './TerritoryDiskusiSiswa.jsx';
import {
  cekJawabanBenar,
  hitungPoinJawaban,
  hitungPeringkatDiKelas,
} from '../../lib/kuis.js';
import {
  TIM_SAWAH,
  buatPapanSawahAwal,
  rebutPetak,
  pilihSoalUntukPetak,
} from '../../lib/smartboard.js';

export default function AplikasiSiswa({
  siswaAktif,
  profilGuru,
  daftarSoal,
  daftarSesi,
  daftarKelas,
  kodeRoomDariUrl = '',
  errorLoginUrl = '',
  onLoginSiswa,
  onKeluarSiswa,
  onSimpanHasilSiswa,
  onBukaPortalGuru,
}) {
  const [layar, setLayar] = useState(() => {
    if (!siswaAktif) {
      return kodeRoomDariUrl || errorLoginUrl ? 'login' : 'splash';
    }
    return kodeRoomDariUrl ? 'join' : 'beranda';
  });

  const [kodeJoinAwal, setKodeJoinAwal] = useState(kodeRoomDariUrl);
  const [infoJoinAwal, setInfoJoinAwal] = useState(
    kodeRoomDariUrl
      ? `Kode room ${kodeRoomDariUrl} otomatis terisi dari tautan QR.`
      : ''
  );
  const [bukaScannerLogin, setBukaScannerLogin] = useState(false);

  const [soalKuis, setSoalKuis] = useState([]);
  const [indeksSoal, setIndeksSoal] = useState(0);
  const [poinSesi, setPoinSesi] = useState(0);
  const [jumlahBenar, setJumlahBenar] = useState(0);
  const [hasilTerakhir, setHasilTerakhir] = useState(null);
  const [judulKuis, setJudulKuis] = useState('');

  const [papanTim, setPapanTim] = useState(() => buatPapanSawahAwal());
  const [timIdAktif, setTimIdAktif] = useState('A');
  const [rondeTim, setRondeTim] = useState(1);
  const [petakTimAktif, setPetakTimAktif] = useState(null);
  const [poinTimDidapat, setPoinTimDidapat] = useState(0);
  const [benarTim, setBenarTim] = useState(0);
  const [totalJawabTim, setTotalJawabTim] = useState(0);

  if (!siswaAktif) {
    const layarTamu = layar === 'login' ? 'login' : 'splash';
    return (
      <div className="dolan-wrapper">
        <div className="dolan-phone-frame">
          {layarTamu === 'splash' && (
            <SplashDolan
              sudahLogin={false}
              onMasukSiswa={() => {
                setBukaScannerLogin(false);
                setLayar('login');
              }}
              onMasukDenganQr={() => {
                setBukaScannerLogin(true);
                setLayar('login');
              }}
              onBukaPortalGuru={onBukaPortalGuru}
            />
          )}

          {layarTamu === 'login' && (
            <LoginSiswa
              key={bukaScannerLogin ? 'login-qr' : 'login-nis'}
              daftarKelas={daftarKelas}
              kodeRoomTertunda={kodeJoinAwal}
              errorAwal={errorLoginUrl}
              bukaScannerAwal={bukaScannerLogin}
              onLoginBerhasil={(siswa) => {
                onLoginSiswa(siswa);
                setBukaScannerLogin(false);
                setLayar(kodeJoinAwal ? 'join' : 'beranda');
              }}
              onKembaliSplash={() => {
                setBukaScannerLogin(false);
                setLayar('splash');
              }}
              onBukaPortalGuru={onBukaPortalGuru}
            />
          )}
        </div>
      </div>
    );
  }

  const kelasObj =
    daftarKelas.find((k) => k.nama === siswaAktif.kelas) ?? daftarKelas[0];
  const siswaDiKelas = kelasObj?.siswa ?? [];
  const dataSiswaTercatat = siswaDiKelas.find(
    (s) => String(s.nis) === String(siswaAktif.nis)
  );
  const poinDasar = dataSiswaTercatat?.poin ?? siswaAktif.poin;

  function mulaiDaftarSoal(daftarDipilih, namaKuis) {
    const pakai = daftarDipilih.length > 0 ? daftarDipilih : daftarSoal;
    if (pakai.length === 0) return;
    setSoalKuis(pakai);
    setIndeksSoal(0);
    setPoinSesi(0);
    setJumlahBenar(0);
    setHasilTerakhir(null);
    setJudulKuis(namaKuis);
    setLayar('soal');
  }

  function mulaiModeTim() {
    setPapanTim(buatPapanSawahAwal());
    setTimIdAktif('A');
    setRondeTim(1);
    setPetakTimAktif(null);
    setPoinTimDidapat(0);
    setBenarTim(0);
    setTotalJawabTim(0);
    setLayar('tim-kapten');
  }

  function handleMasukArena({ sesi }) {
    if (sesi.templateId === 'grid' || sesi.kodeTemplate === 'TG') {
      mulaiModeTim();
      return;
    }

    const soalBab = daftarSoal.filter((s) => s.bab === sesi.bab);
    const dipilih = (soalBab.length > 0 ? soalBab : daftarSoal).slice(
      0,
      sesi.jumlahSoal
    );
    mulaiDaftarSoal(dipilih, `${sesi.templateNama} · ${sesi.bab}`);
  }

  function handleMulaiLatihan(babDipilih) {
    const soalBab = daftarSoal.filter((s) => s.bab === babDipilih);
    mulaiDaftarSoal(soalBab, `Latihan mandiri · ${babDipilih}`);
  }

  function handleLihatHasil({ jawaban, sisaDetik, detikTerpakai }) {
    const soalSekarang = soalKuis[indeksSoal];
    const benar = cekJawabanBenar(soalSekarang, jawaban);
    const poinDidapat = hitungPoinJawaban(benar, sisaDetik, soalSekarang.durasi);

    setPoinSesi((prev) => prev + poinDidapat);
    if (benar) setJumlahBenar((prev) => prev + 1);
    setHasilTerakhir({ benar, poinDidapat, detikTerpakai });
    setLayar('hasil');
  }

  function handleLanjutSoal() {
    if (indeksSoal + 1 < soalKuis.length) {
      setIndeksSoal((prev) => prev + 1);
      setHasilTerakhir(null);
      setLayar('soal');
      return;
    }

    const akurasiSesi = Math.round((jumlahBenar / soalKuis.length) * 100);
    onSimpanHasilSiswa({
      namaKelas: siswaAktif.kelas,
      namaSiswa: siswaAktif.nama,
      tambahanPoin: poinSesi,
      akurasiBaru: akurasiSesi,
    });
    setLayar('ringkasan');
  }

  function handleSelesaiJawabTim(benar) {
    setTotalJawabTim((prev) => prev + 1);
    if (benar && petakTimAktif) {
      setPapanTim((prev) => rebutPetak(prev, petakTimAktif.kunci, timIdAktif));
      setPoinTimDidapat((prev) => prev + petakTimAktif.nilai);
      setBenarTim((prev) => prev + 1);
    }
    setPetakTimAktif(null);
    setRondeTim((prev) => prev + 1);
    setLayar('tim-kapten');
  }

  function handleSelesaiModeTim() {
    const akurasiTim =
      totalJawabTim > 0 ? Math.round((benarTim / totalJawabTim) * 100) : 80;
    onSimpanHasilSiswa({
      namaKelas: siswaAktif.kelas,
      namaSiswa: siswaAktif.nama,
      tambahanPoin: poinTimDidapat,
      akurasiBaru: akurasiTim,
    });
    setPoinSesi(poinTimDidapat);
    setJumlahBenar(benarTim);
    setSoalKuis(new Array(Math.max(1, totalJawabTim)).fill(null));
    setJudulKuis('Territory Grid · Rebut Sawah (Tim)');
    setLayar('ringkasan');
  }

  function handleKeluar() {
    setKodeJoinAwal('');
    setInfoJoinAwal('');
    setLayar('login');
    onKeluarSiswa();
  }

  const totalPoinLive = poinDasar + (layar === 'ringkasan' ? 0 : poinSesi);
  const { peringkat } = hitungPeringkatDiKelas(
    siswaDiKelas,
    siswaAktif.nama,
    totalPoinLive
  );

  const timObj = TIM_SAWAH.find((t) => t.id === timIdAktif) ?? TIM_SAWAH[0];
  const soalDiskusiAktif = petakTimAktif
    ? pilihSoalUntukPetak(daftarSoal, petakTimAktif.nilai, rondeTim)
    : null;

  const layarAktif = layar === 'splash' || layar === 'login' ? 'beranda' : layar;

  return (
    <div className="dolan-wrapper">
      <div className="dolan-phone-frame">
        {layarAktif === 'beranda' && (
          <BerandaSiswa
            siswaAktif={siswaAktif}
            profilGuru={profilGuru}
            daftarSoal={daftarSoal}
            daftarSesi={daftarSesi}
            daftarKelas={daftarKelas}
            onBukaJoin={(kode) => {
              setKodeJoinAwal(kode || '');
              setInfoJoinAwal('');
              setLayar('join');
            }}
            onMulaiLatihan={handleMulaiLatihan}
            onMulaiModeTim={mulaiModeTim}
            onKeluarSiswa={handleKeluar}
          />
        )}

        {layarAktif === 'join' && (
          <JoinRoomSiswa
            key={kodeJoinAwal || 'join-kosong'}
            daftarSesi={daftarSesi}
            siswaAktif={siswaAktif}
            kodeAwal={kodeJoinAwal}
            infoAwal={infoJoinAwal}
            onMasukArena={handleMasukArena}
            onBukaBeranda={() => setLayar('beranda')}
          />
        )}

        {layarAktif === 'soal' && soalKuis[indeksSoal] && (
          <LayarSoalSiswa
            key={soalKuis[indeksSoal].id}
            soal={soalKuis[indeksSoal]}
            nomorSoal={indeksSoal + 1}
            totalSoal={soalKuis.length}
            namaSiswa={siswaAktif.nama}
            poinSaatIni={totalPoinLive}
            onLihatHasil={handleLihatHasil}
            onKeluarKuis={() => setLayar('beranda')}
          />
        )}

        {layarAktif === 'hasil' && soalKuis[indeksSoal] && hasilTerakhir && (
          <LayarHasilSiswa
            soal={soalKuis[indeksSoal]}
            nomorSoal={indeksSoal + 1}
            totalSoal={soalKuis.length}
            benar={hasilTerakhir.benar}
            poinDidapat={hasilTerakhir.poinDidapat}
            detikTerpakai={hasilTerakhir.detikTerpakai}
            totalPoin={totalPoinLive}
            peringkat={peringkat}
            onLanjut={handleLanjutSoal}
          />
        )}

        {layarAktif === 'tim-kapten' && (
          <TerritoryKaptenSiswa
            papan={papanTim}
            timId={timIdAktif}
            ronde={rondeTim}
            poinTimDidapat={poinTimDidapat}
            onGantiTim={setTimIdAktif}
            onPilihPetak={(info) => {
              setPetakTimAktif(info);
              setLayar('tim-diskusi');
            }}
            onSelesaiModeTim={handleSelesaiModeTim}
            onKembaliBeranda={() => setLayar('beranda')}
          />
        )}

        {layarAktif === 'tim-diskusi' && petakTimAktif && soalDiskusiAktif && (
          <TerritoryDiskusiSiswa
            key={`${petakTimAktif.kunci}-${rondeTim}`}
            namaTim={timObj.nama}
            petakInfo={petakTimAktif}
            soal={soalDiskusiAktif}
            onSelesaiJawab={handleSelesaiJawabTim}
            onBatalPilih={() => {
              setPetakTimAktif(null);
              setLayar('tim-kapten');
            }}
          />
        )}

        {layarAktif === 'ringkasan' && (
          <div className="dolan-gelap">
            <div className="dolan-hasil-benar">
              <div className="dolan-hasil-judul">Sesi Selesai!</div>
              <div className="dolan-hasil-sub">{judulKuis}</div>
            </div>

            <div className="dolan-hasil-grid">
              <div className="dolan-hasil-stat">
                <div className="dolan-hasil-stat-label">Jawaban benar</div>
                <div className="dolan-hasil-stat-angka">
                  {jumlahBenar}/{soalKuis.length}
                </div>
              </div>
              <div className="dolan-hasil-stat">
                <div className="dolan-hasil-stat-label">Poin diperoleh</div>
                <div className="dolan-hasil-stat-angka dolan-angka-oranye">
                  +{poinSesi}
                </div>
              </div>
            </div>

            <div className="dolan-hasil-bahas">
              <div className="dolan-hasil-stat-label">Skor Tersimpan</div>
              <p className="dolan-bahas-teks">
                Nilai {siswaAktif.nama} ({siswaAktif.kelas}) berhasil diperbarui
                menjadi {totalPoinLive} poin (peringkat #{peringkat}).
              </p>
            </div>

            <div className="dolan-spacer" />

            <button
              type="button"
              className="btn-dolan-oranye"
              onClick={() => setLayar('beranda')}
            >
              Kembali ke Beranda DOLAN
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
