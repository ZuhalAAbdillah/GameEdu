import { useEffect, useReducer, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import HeroBanner from './components/HeroBanner.jsx';
import KartuStatistik from './components/KartuStatistik.jsx';
import KartuTemplate from './components/KartuTemplate.jsx';
import DaftarSoal from './components/DaftarSoal.jsx';
import ImporTerakhir from './components/ImporTerakhir.jsx';
import PanelKanan from './components/PanelKanan.jsx';
import FormSoal from './components/FormSoal.jsx';
import FormBuatSesi from './components/FormBuatSesi.jsx';
import PratinjauSoal from './components/PratinjauSoal.jsx';
import HalamanSesi from './components/HalamanSesi.jsx';
import HalamanBankSoal from './components/HalamanBankSoal.jsx';
import HalamanKelas from './components/HalamanKelas.jsx';
import HalamanLaporan from './components/HalamanLaporan.jsx';
import HalamanPengaturan from './components/HalamanPengaturan.jsx';
import HalamanLogin from './components/HalamanLogin.jsx';
import AplikasiSiswa from './components/siswa/AplikasiSiswa.jsx';
import AplikasiSmartboard from './components/smartboard/AplikasiSmartboard.jsx';
import {
  daftarSoalAwal,
  daftarSesiAwal,
  daftarKelasAwal,
  profilGuruAwal,
  PRESET_TEMA,
  TEMPLATE_GAME,
  NOTIFIKASI_AWAL,
  AJAKAN_BERBAGI_AWAL,
} from './lib/dataAwal.js';
import { hitungStatistik } from './lib/soal.js';
import { soalReducer } from './lib/soalReducer.js';
import { tambahSesi, ubahStatusSesi, hapusSesi } from './lib/sesi.js';
import {
  lengkapiPinSiswa,
  tambahKelas,
  hapusKelas,
  tambahSiswa,
  hapusSiswa,
  catatHasilSiswa,
} from './lib/kelas.js';
import { cariSiswaTerdaftar, validasiLoginSiswa } from './lib/auth.js';
import { muatData, simpanData } from './lib/penyimpanan.js';
import { bacaRoomDariUrl, bacaLoginSiswaDariUrl } from './lib/qr.js';

const KUNCI_STORAGE = {
  soal: 'gameedu_zb_soal_v3',
  sesi: 'gameedu_zb_sesi_v3',
  kelas: 'gameedu_zb_kelas_v3',
  profil: 'gameedu_zb_profil_v3',
  tema: 'gameedu_zb_tema_v3',
  login: 'gameedu_zb_login_v3',
  loginSiswa: 'gameedu_zb_login_siswa_v3',
};

const BATAS_TIDAK_AKTIF_MS = 30 * 60 * 1000;

function idBerikutnya(daftar, minimal = 1) {
  const terbesar = daftar.reduce((maks, item) => Math.max(maks, item.id ?? 0), 0);
  return Math.max(terbesar + 1, minimal);
}

let nextNotifId = 10;

function inisialisasiDariUrl(kelasTersedia) {
  if (typeof window === 'undefined') {
    return { room: '', siswaQr: null, errorQr: '', masukPortalSiswa: false };
  }
  const search = window.location.search;
  const room = bacaRoomDariUrl(search) ?? '';
  const kredensialQr = bacaLoginSiswaDariUrl(search);

  let siswaQr = null;
  let errorQr = '';
  if (kredensialQr) {
    const hasil = validasiLoginSiswa(
      kelasTersedia,
      kredensialQr.nis,
      kredensialQr.pin
    );
    if (hasil.ok) {
      siswaQr = { nis: hasil.siswa.nis };
    } else {
      errorQr = 'Kartu QR siswa tidak valid atau sudah tidak terdaftar.';
    }
    window.history.replaceState({}, '', window.location.pathname);
  }

  return {
    room,
    siswaQr,
    errorQr,
    masukPortalSiswa: Boolean(room || kredensialQr),
  };
}

export default function App() {
  const [daftarSoal, dispatchSoal] = useReducer(
    soalReducer,
    daftarSoalAwal,
    (bawaan) => muatData(KUNCI_STORAGE.soal, bawaan)
  );
  const [daftarSesi, setDaftarSesi] = useState(() =>
    muatData(KUNCI_STORAGE.sesi, daftarSesiAwal)
  );
  const [daftarKelas, setDaftarKelas] = useState(() =>
    lengkapiPinSiswa(muatData(KUNCI_STORAGE.kelas, daftarKelasAwal))
  );
  const [profilGuru, setProfilGuru] = useState(() =>
    muatData(KUNCI_STORAGE.profil, profilGuruAwal)
  );
  const [temaId, setTemaId] = useState(() =>
    muatData(KUNCI_STORAGE.tema, 'biru')
  );
  const [sesiLogin, setSesiLogin] = useState(() =>
    muatData(KUNCI_STORAGE.login, null)
  );

  const [awalUrl] = useState(() =>
    inisialisasiDariUrl(
      lengkapiPinSiswa(muatData(KUNCI_STORAGE.kelas, daftarKelasAwal))
    )
  );

  const [sesiSiswa, setSesiSiswa] = useState(() => {
    if (awalUrl.siswaQr) return awalUrl.siswaQr;
    return muatData(KUNCI_STORAGE.loginSiswa, null);
  });

  const [notifikasi, setNotifikasi] = useState(NOTIFIKASI_AWAL);
  const [ajakanBerbagi, setAjakanBerbagi] = useState(AJAKAN_BERBAGI_AWAL);

  const [kodeRoomUrl, setKodeRoomUrl] = useState(awalUrl.room);
  const [layarHp, setLayarHp] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 767px)').matches
      : false
  );
  const [modeManual, setModeManual] = useState(() =>
    awalUrl.masukPortalSiswa ? 'siswa' : null
  );
  const [layarPenuh, setLayarPenuh] = useState(null);
  const [menuAktif, setMenuAktif] = useState('beranda');
  const [idEditSoal, setIdEditSoal] = useState(null);
  const [idPratinjauSoal, setIdPratinjauSoal] = useState(null);
  const [idSesiSmartboard, setIdSesiSmartboard] = useState(null);
  const [templateSesiAwal, setTemplateSesiAwal] = useState('speed');

  const [tampilImpor, setTampilImpor] = useState(true);
  const [infoPesan, setInfoPesan] = useState('');

  useEffect(() => {
    simpanData(KUNCI_STORAGE.soal, daftarSoal);
  }, [daftarSoal]);

  useEffect(() => {
    simpanData(KUNCI_STORAGE.sesi, daftarSesi);
  }, [daftarSesi]);

  useEffect(() => {
    simpanData(KUNCI_STORAGE.kelas, daftarKelas);
  }, [daftarKelas]);

  useEffect(() => {
    simpanData(KUNCI_STORAGE.profil, profilGuru);
  }, [profilGuru]);

  useEffect(() => {
    simpanData(KUNCI_STORAGE.tema, temaId);
  }, [temaId]);

  useEffect(() => {
    simpanData(KUNCI_STORAGE.login, sesiLogin);
  }, [sesiLogin]);

  useEffect(() => {
    simpanData(KUNCI_STORAGE.loginSiswa, sesiSiswa);
  }, [sesiSiswa]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const media = window.matchMedia('(max-width: 767px)');
    function handleUbahLayar(e) {
      setLayarHp(e.matches);
    }
    media.addEventListener('change', handleUbahLayar);
    return () => media.removeEventListener('change', handleUbahLayar);
  }, []);

  useEffect(() => {
    if (!sesiLogin || !sesiLogin.autoLogout) return;
    let idTimer = window.setTimeout(() => {
      setSesiLogin(null);
      setLayarPenuh(null);
    }, BATAS_TIDAK_AKTIF_MS);

    function resetTimer() {
      window.clearTimeout(idTimer);
      idTimer = window.setTimeout(() => {
        setSesiLogin(null);
        setLayarPenuh(null);
      }, BATAS_TIDAK_AKTIF_MS);
    }

    window.addEventListener('click', resetTimer);
    window.addEventListener('keydown', resetTimer);
    return () => {
      window.clearTimeout(idTimer);
      window.removeEventListener('click', resetTimer);
      window.removeEventListener('keydown', resetTimer);
    };
  }, [sesiLogin]);

  const statistik = hitungStatistik(daftarSoal);
  const belumDireview = statistik.total - statistik.direview;
  const sesiAktifBeranda =
    daftarSesi.find((s) => s.status === 'Berlangsung') ?? daftarSesi[0] ?? null;
  const siswaAktifTerverifikasi = sesiSiswa
    ? cariSiswaTerdaftar(daftarKelas, sesiSiswa.nis)
    : null;
  const soalDiedit =
    idEditSoal === null
      ? null
      : daftarSoal.find((s) => s.id === idEditSoal) ?? null;
  const soalDipratinjau =
    idPratinjauSoal === null
      ? null
      : daftarSoal.find((s) => s.id === idPratinjauSoal) ?? null;

  const tema = PRESET_TEMA.find((t) => t.id === temaId) ?? PRESET_TEMA[0];
  const gayaTema = {
    '--aksen': tema.aksen,
    '--aksen-hover': tema.hover,
    '--aksen-muda': tema.muda,
    '--aksen-garis': tema.garis,
  };

  function handleBukaTambahSoal() {
    setIdEditSoal(null);
    setIdPratinjauSoal(null);
    setInfoPesan('');
    setLayarPenuh('form-soal');
  }

  function handleBukaEditSoal(id) {
    setIdEditSoal(id);
    setIdPratinjauSoal(null);
    setInfoPesan('');
    setLayarPenuh('form-soal');
  }

  function handleSimpanSoal(dataForm) {
    if (idEditSoal === null) {
      const idBaru = idBerikutnya(daftarSoal, 7);
      dispatchSoal({ type: 'tambah', id: idBaru, data: dataForm });
      setInfoPesan('Soal baru berhasil ditambahkan ke bank soal.');
    } else {
      dispatchSoal({ type: 'ubah', id: idEditSoal, data: dataForm });
      setInfoPesan('Perubahan soal berhasil disimpan.');
    }
    setIdEditSoal(null);
    setLayarPenuh(null);
  }

  function handleHapusSoal(id) {
    dispatchSoal({ type: 'hapus', id });
    if (idPratinjauSoal === id) setIdPratinjauSoal(null);
    setInfoPesan('Soal dihapus dari bank soal.');
  }

  function handleToggleReview(id) {
    dispatchSoal({ type: 'toggleReview', id });
  }

  function handleBukaBuatSesi(templateDipilih = 'speed') {
    setTemplateSesiAwal(templateDipilih);
    setInfoPesan('');
    setLayarPenuh('buat-sesi');
  }

  function handleSimpanSesi(dataSesi) {
    const idBaru = idBerikutnya(daftarSesi, 4);
    setDaftarSesi((prev) => tambahSesi(prev, dataSesi, idBaru));
    const idNotif = nextNotifId++;
    setNotifikasi((prev) => [
      {
        id: idNotif,
        judul: 'Sesi baru siap',
        sub: `${dataSesi.templateNama} · ${dataSesi.kelas}`,
        jenis: 'info',
      },
      ...prev.slice(0, 2),
    ]);
    setIdSesiSmartboard(idBaru);
    setLayarPenuh('smartboard');
    setMenuAktif('sesi-game');
    setInfoPesan(
      `Sesi ${dataSesi.templateNama} untuk ${dataSesi.kelas} berhasil disiapkan.`
    );
  }

  function handleUbahStatusSesi(id, statusBaru) {
    setDaftarSesi((prev) => ubahStatusSesi(prev, id, statusBaru));
    setInfoPesan(`Status sesi diperbarui menjadi "${statusBaru}".`);
  }

  function handleHapusSesi(id) {
    setDaftarSesi((prev) => hapusSesi(prev, id));
    setInfoPesan('Sesi game dihapus dari daftar.');
  }

  function handleTambahKelas(dataKelas) {
    const idBaru = idBerikutnya(daftarKelas, 3);
    setDaftarKelas((prev) => tambahKelas(prev, dataKelas, idBaru));
    setInfoPesan(`Kelas "${dataKelas.nama}" berhasil ditambahkan.`);
    return idBaru;
  }

  function handleHapusKelas(idKelas) {
    setDaftarKelas((prev) => hapusKelas(prev, idKelas));
    setInfoPesan('Kelas dihapus dari daftar.');
  }

  function handleTambahSiswa(idKelas, dataSiswa) {
    const semuaSiswa = daftarKelas.flatMap((k) => k.siswa);
    const idBaru = idBerikutnya(semuaSiswa, 301);
    setDaftarKelas((prev) => tambahSiswa(prev, idKelas, dataSiswa, idBaru));
    setInfoPesan(`Siswa "${dataSiswa.nama}" ditambahkan dengan akun akses aktif.`);
  }

  function handleHapusSiswa(idKelas, idSiswa) {
    setDaftarKelas((prev) => hapusSiswa(prev, idKelas, idSiswa));
    setInfoPesan('Siswa dihapus dari kelas.');
  }

  function handleSimpanHasilSiswa({
    namaKelas,
    namaSiswa,
    tambahanPoin,
    akurasiBaru,
  }) {
    const semuaSiswa = daftarKelas.flatMap((k) => k.siswa);
    const idBaru = idBerikutnya(semuaSiswa, 301);
    setDaftarKelas((prev) =>
      catatHasilSiswa(
        prev,
        namaKelas,
        namaSiswa,
        tambahanPoin,
        akurasiBaru,
        idBaru
      )
    );
  }

  function handleSimpanProfil(profilBaru) {
    setProfilGuru(profilBaru);
    setInfoPesan('Profil guru berhasil diperbarui.');
  }

  function handleUbahTema(idTemaBaru) {
    setTemaId(idTemaBaru);
    setInfoPesan('Tema warna dashboard diperbarui.');
  }

  function handleTerimaAjakan(idAjakan) {
    const target = ajakanBerbagi.find((item) => item.id === idAjakan);
    if (!target || target.diterima) return;

    setAjakanBerbagi((prev) =>
      prev.map((item) =>
        item.id === idAjakan ? { ...item, diterima: true } : item
      )
    );

    if (target.soalKiriman) {
      const idBaru = idBerikutnya(daftarSoal, 7);
      dispatchSoal({ type: 'tambah', id: idBaru, data: target.soalKiriman });
    }
    setInfoPesan(`Ajakan dari ${target.nama} diterima dan soal masuk ke Bank Soal.`);
  }

  function handlePilihMenu(idMenu) {
    setMenuAktif(idMenu);
    setInfoPesan('');
  }

  function handleLoginGuru({ email, profil, autoLogout, metode }) {
    setSesiLogin({ email, autoLogout, metode });
    setProfilGuru(profil);
    setIdSesiSmartboard(null);
    if (String(metode).startsWith('pairing')) {
      setLayarPenuh('smartboard');
    } else {
      setLayarPenuh(null);
    }
    setMenuAktif('beranda');
    setInfoPesan(`Selamat datang, ${profil.nama}! Berhasil masuk lewat ${metode}.`);
  }

  function handleKeluarGuru() {
    setSesiLogin(null);
    setLayarPenuh(null);
    setInfoPesan('');
  }

  const tampilModeSiswa =
    modeManual === 'siswa' || (modeManual === null && layarHp);

  if (tampilModeSiswa) {
    return (
      <div style={gayaTema}>
        <AplikasiSiswa
          siswaAktif={siswaAktifTerverifikasi}
          profilGuru={profilGuru}
          daftarSoal={daftarSoal}
          daftarSesi={daftarSesi}
          daftarKelas={daftarKelas}
          kodeRoomDariUrl={kodeRoomUrl}
          errorLoginUrl={awalUrl.errorQr}
          onLoginSiswa={(siswa) => setSesiSiswa({ nis: siswa.nis })}
          onKeluarSiswa={() => setSesiSiswa(null)}
          onSimpanHasilSiswa={handleSimpanHasilSiswa}
          onBukaPortalGuru={() => {
            setKodeRoomUrl('');
            if (typeof window !== 'undefined' && window.location.search) {
              window.history.replaceState({}, '', window.location.pathname);
            }
            setModeManual(layarHp ? 'guru' : null);
            setLayarPenuh(null);
          }}
        />
      </div>
    );
  }

  if (!sesiLogin) {
    return (
      <div style={gayaTema}>
        <HalamanLogin
          onLoginBerhasil={handleLoginGuru}
          onBukaPortalSiswa={() => setModeManual(layarHp ? null : 'siswa')}
        />
      </div>
    );
  }

  if (layarPenuh === 'form-soal') {
    return (
      <div style={gayaTema}>
        <FormSoal
          key={idEditSoal ?? 'baru'}
          soalAwal={soalDiedit}
          onSimpan={handleSimpanSoal}
          onBatal={() => {
            setIdEditSoal(null);
            setLayarPenuh(null);
          }}
        />
      </div>
    );
  }

  if (layarPenuh === 'buat-sesi') {
    return (
      <div style={gayaTema}>
        <FormBuatSesi
          key={templateSesiAwal}
          daftarKelas={daftarKelas}
          templateAwal={templateSesiAwal}
          onSimpanSesi={handleSimpanSesi}
          onBatal={() => setLayarPenuh(null)}
        />
      </div>
    );
  }

  if (layarPenuh === 'smartboard') {
    return (
      <div style={gayaTema}>
        <AplikasiSmartboard
          key={idSesiSmartboard ?? 'beranda-sb'}
          profilGuru={profilGuru}
          daftarSoal={daftarSoal}
          daftarSesi={daftarSesi}
          daftarKelas={daftarKelas}
          idSesiAwal={idSesiSmartboard}
          onUbahStatusSesi={handleUbahStatusSesi}
          onKembaliGuru={() => {
            setIdSesiSmartboard(null);
            setLayarPenuh(null);
          }}
          onKeluar={handleKeluarGuru}
        />
      </div>
    );
  }

  const tampilkanPanelKanan = menuAktif === 'beranda';

  return (
    <div className="halaman-dashboard" style={gayaTema}>
      <div className="shell-dashboard">
        <Sidebar
          menuAktif={menuAktif}
          profilGuru={profilGuru}
          onPilihMenu={handlePilihMenu}
          onBukaSmartboard={() => {
            setIdSesiSmartboard(null);
            setInfoPesan('');
            setLayarPenuh('smartboard');
          }}
          onKeluar={handleKeluarGuru}
        />

        <main className="konten-tengah">
          {infoPesan !== '' && (
            <div className="banner-info" role="status">
              <span>{infoPesan}</span>
              <button
                type="button"
                className="banner-tutup"
                onClick={() => setInfoPesan('')}
                aria-label="Tutup pemberitahuan"
              >
                ×
              </button>
            </div>
          )}

          {menuAktif === 'beranda' && (
            <>
              <HeroBanner onBuatSesi={() => handleBukaBuatSesi('speed')} />

              <KartuStatistik statistik={statistik} />

              {sesiAktifBeranda && (
                <section className="kartu-sesi-cepat" aria-label="Sesi aktif saat ini">
                  <div className="sesi-cepat-info">
                    <span className="pill-sesi pill-sesi-aktif">
                      {sesiAktifBeranda.status}
                    </span>
                    <div className="sesi-cepat-judul">
                      {sesiAktifBeranda.templateNama} · {sesiAktifBeranda.kelas}
                    </div>
                    <div className="sesi-meta">
                      {sesiAktifBeranda.bab} · Kode room{' '}
                      <code className="kode-room">{sesiAktifBeranda.kodeRoom}</code>
                    </div>
                  </div>
                  <div className="sesi-aksi">
                    <button
                      type="button"
                      className="btn-utama btn-kecil-sesi"
                      onClick={() => {
                        setIdSesiSmartboard(sesiAktifBeranda.id);
                        setLayarPenuh('smartboard');
                      }}
                    >
                      Buka di Smartboard
                    </button>
                    <button
                      type="button"
                      className="btn-edit"
                      onClick={() => handlePilihMenu('sesi-game')}
                    >
                      Semua sesi
                    </button>
                  </div>
                </section>
              )}

              <div className="baris-tengah-bawah">
                <KartuTemplate
                  daftarTemplate={TEMPLATE_GAME}
                  onPakaiTemplate={(idTpl) => handleBukaBuatSesi(idTpl)}
                />

                <DaftarSoal
                  daftarSoal={daftarSoal}
                  onTambah={handleBukaTambahSoal}
                  onLihatSemua={() => handlePilihMenu('bank-soal')}
                  onLihat={setIdPratinjauSoal}
                  onEdit={handleBukaEditSoal}
                  onToggleReview={handleToggleReview}
                />
              </div>

              <ImporTerakhir
                tampil={tampilImpor}
                onBatal={() => {
                  setTampilImpor(false);
                  setInfoPesan('Proses impor CSV dibatalkan.');
                }}
              />
            </>
          )}

          {menuAktif === 'bank-soal' && (
            <HalamanBankSoal
              daftarSoal={daftarSoal}
              statistik={statistik}
              onTambah={handleBukaTambahSoal}
              onLihat={setIdPratinjauSoal}
              onEdit={handleBukaEditSoal}
              onHapus={handleHapusSoal}
              onToggleReview={handleToggleReview}
            />
          )}

          {menuAktif === 'sesi-game' && (
            <HalamanSesi
              daftarSesi={daftarSesi}
              onBuatSesi={handleBukaBuatSesi}
              onBukaSmartboardSesi={(idSesi) => {
                setIdSesiSmartboard(idSesi);
                setLayarPenuh('smartboard');
              }}
              onUbahStatus={handleUbahStatusSesi}
              onHapusSesi={handleHapusSesi}
            />
          )}

          {menuAktif === 'kelas-siswa' && (
            <HalamanKelas
              daftarKelas={daftarKelas}
              onTambahKelas={handleTambahKelas}
              onHapusKelas={handleHapusKelas}
              onTambahSiswa={handleTambahSiswa}
              onHapusSiswa={handleHapusSiswa}
            />
          )}

          {menuAktif === 'laporan' && (
            <HalamanLaporan
              daftarSoal={daftarSoal}
              daftarKelas={daftarKelas}
              daftarSesi={daftarSesi}
            />
          )}

          {menuAktif === 'pengaturan' && (
            <HalamanPengaturan
              key={`${profilGuru.nama}-${profilGuru.inisial}-${profilGuru.mapel}-${profilGuru.sekolah}`}
              profilGuru={profilGuru}
              temaAktifId={temaId}
              onSimpanProfil={handleSimpanProfil}
              onUbahTema={handleUbahTema}
            />
          )}
        </main>

        {tampilkanPanelKanan && (
          <PanelKanan
            notifikasi={notifikasi}
            belumDireview={belumDireview}
            ajakanBerbagi={ajakanBerbagi}
            onTerimaAjakan={handleTerimaAjakan}
            onBukaSesi={() => handlePilihMenu('sesi-game')}
          />
        )}
      </div>

      <PratinjauSoal
        soal={soalDipratinjau}
        onEdit={handleBukaEditSoal}
        onTutup={() => setIdPratinjauSoal(null)}
      />
    </div>
  );
}
