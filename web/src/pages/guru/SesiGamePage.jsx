import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SesiTable from '../../components/guru/SesiTable.jsx';
import ModalQrRoom from '../../components/guru/ModalQrRoom.jsx';
import { useSesi } from '../../hooks/useSesi.js';
import { ambilDaftarKelas, ambilDaftarKuis } from '../../services/api.js';

function keInputDatetime(jadwal) {
  if (!jadwal) return '';
  const d = new Date(jadwal);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function SesiGamePage() {
  const navigate = useNavigate();
  const [tabStatus, setTabStatus] = useState('semua');
  const [sesiQr, setSesiQr] = useState(null);
  const [pesan, setPesan] = useState('');
  const [pesanError, setPesanError] = useState('');

  const [daftarKuis, setDaftarKuis] = useState([]);
  const [daftarKelas, setDaftarKelas] = useState([]);
  const [sesiDiedit, setSesiDiedit] = useState(null);
  const [namaEdit, setNamaEdit] = useState('');
  const [kuisIdEdit, setKuisIdEdit] = useState('');
  const [kelasIdEdit, setKelasIdEdit] = useState('');
  const [templateEdit, setTemplateEdit] = useState('speed_clash');
  const [modeEdit, setModeEdit] = useState('latihan');
  const [statusEdit, setStatusEdit] = useState('terjadwal');
  const [jadwalEdit, setJadwalEdit] = useState('');
  const [menyimpanEdit, setMenyimpanEdit] = useState(false);

  const {
    daftarSesi: semuaSesi,
    memuat,
    error: errorMuat,
    muatUlang,
    tambahSesiBaru,
    editSesi,
    setStatus,
    buangSesi,
  } = useSesi('semua');

  useEffect(() => {
    let aktif = true;
    Promise.all([ambilDaftarKuis(), ambilDaftarKelas()])
      .then(([kuis, kelas]) => {
        if (!aktif) return;
        setDaftarKuis(Array.isArray(kuis) ? kuis : []);
        setDaftarKelas(Array.isArray(kelas) ? kelas : []);
      })
      .catch(() => {
        // biarkan kosong bila gagal memuat opsi dropdown
      });
    return () => {
      aktif = false;
    };
  }, []);

  const jumlahBerlangsung = semuaSesi.filter((s) => s.status === 'berlangsung').length;
  const jumlahTerjadwal = semuaSesi.filter((s) => s.status === 'terjadwal').length;
  const jumlahSelesai = semuaSesi.filter((s) => s.status === 'selesai').length;
  const jumlahDraf = semuaSesi.filter((s) => s.status === 'draf').length;

  const sesiTampil =
    tabStatus === 'semua'
      ? semuaSesi
      : semuaSesi.filter((s) => s.status === tabStatus);

  const DAFTAR_TAB = [
    { id: 'semua', label: `Semua (${semuaSesi.length})` },
    { id: 'berlangsung', label: `Berlangsung (${jumlahBerlangsung})` },
    { id: 'terjadwal', label: `Terjadwal (${jumlahTerjadwal})` },
    { id: 'selesai', label: `Selesai (${jumlahSelesai})` },
    { id: 'draf', label: `Draf (${jumlahDraf})` },
  ];

  function handleBukaSmartboard(sesi) {
    navigate(
      sesi.template === 'rebut_sawah'
        ? `/arena/sawah/${sesi.kodeRoom}`
        : `/arena/speed/${sesi.kodeRoom}`
    );
  }

  function handleBukaEdit(sesi) {
    setSesiDiedit(sesi);
    setNamaEdit(sesi.nama);
    setKuisIdEdit(String(sesi.kuisId));
    setKelasIdEdit(String(sesi.kelasId));
    setTemplateEdit(sesi.template || 'speed_clash');
    setModeEdit(sesi.mode || 'latihan');
    setStatusEdit(sesi.status || 'terjadwal');
    setJadwalEdit(keInputDatetime(sesi.jadwal));
    setPesanError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSimpanEdit(e) {
    e.preventDefault();
    if (!sesiDiedit || !namaEdit.trim()) {
      setPesanError('Nama sesi wajib diisi.');
      return;
    }
    setPesanError('');
    setMenyimpanEdit(true);
    try {
      await editSesi(sesiDiedit.id, {
        nama: namaEdit.trim(),
        kuisId: Number(kuisIdEdit),
        kelasId: Number(kelasIdEdit),
        template: templateEdit,
        mode: modeEdit,
        status: statusEdit,
        jadwal: jadwalEdit ? jadwalEdit.replace('T', ' ') + ':00' : null,
      });
      setSesiDiedit(null);
      setPesan('Perubahan sesi berhasil disimpan.');
    } catch (err) {
      setPesanError(err.message || 'Gagal memperbarui sesi.');
    } finally {
      setMenyimpanEdit(false);
    }
  }

  async function handleUbahStatus(id, statusBaru) {
    setPesanError('');
    try {
      await setStatus(id, statusBaru);
      setPesan(`Status sesi diubah menjadi ${statusBaru}.`);
    } catch (err) {
      setPesanError(err.message || 'Gagal mengubah status sesi.');
    }
  }

  async function handleDuplikat(sesi) {
    setPesanError('');
    try {
      await tambahSesiBaru({
        kuisId: sesi.kuisId,
        kelasId: sesi.kelasId,
        nama: `${sesi.nama} (Salinan)`,
        template: sesi.template,
        mode: sesi.mode,
        status: 'draf',
      });
      setPesan(`Sesi "${sesi.nama}" berhasil diduplikat sebagai draf.`);
    } catch (err) {
      setPesanError(err.message || 'Gagal menduplikat sesi.');
    }
  }

  async function handleHapus(id) {
    setPesanError('');
    try {
      await buangSesi(id);
      if (sesiDiedit?.id === id) setSesiDiedit(null);
      setPesan('Sesi game berhasil dihapus.');
    } catch (err) {
      setPesanError(err.message || 'Gagal menghapus sesi.');
    }
  }

  return (
    <div className="halaman-sub">
      <div className="sub-header">
        <div>
          <h1 className="sub-judul">Sesi game</h1>
          <p className="sub-ket">
            Sesi = kuis + template game + kelas + jadwal. Buka sesi di smartboard saat pelajaran dimulai.
          </p>
        </div>
        <Link to="/guru/sesi/baru" className="btn-utama-besar btn-link-polos">
          + Buat sesi
        </Link>
      </div>

      {pesan !== '' && (
        <div className="banner-info" role="status">
          <span>{pesan}</span>
          <button
            type="button"
            className="banner-tutup"
            onClick={() => setPesan('')}
            aria-label="Tutup pesan"
          >
            ×
          </button>
        </div>
      )}

      {(pesanError !== '' || errorMuat !== '') && (
        <div className="pesan-error" role="alert">
          <span>{pesanError || errorMuat} </span>
          {errorMuat && (
            <button type="button" className="btn-link-tambah" onClick={muatUlang}>
              Muat ulang
            </button>
          )}
        </div>
      )}

      {sesiDiedit && (
        <section className="kartu-konten" aria-label="Edit sesi game">
          <div className="daftar-soal-header">
            <h2 className="judul-bagian">Edit sesi: {sesiDiedit.nama}</h2>
            <button
              type="button"
              className="btn-link-tambah"
              onClick={() => setSesiDiedit(null)}
            >
              Batal
            </button>
          </div>
          <form className="grid-tiga-form" onSubmit={handleSimpanEdit}>
            <div className="grup-input">
              <label className="label-form" htmlFor="edit-sesi-nama">
                Nama sesi
              </label>
              <input
                id="edit-sesi-nama"
                type="text"
                className="input-cari"
                value={namaEdit}
                onChange={(e) => setNamaEdit(e.target.value)}
              />
            </div>

            <div className="grup-input">
              <label className="label-form" htmlFor="edit-sesi-kuis">
                Kuis
              </label>
              <select
                id="edit-sesi-kuis"
                className="select-filter"
                value={kuisIdEdit}
                onChange={(e) => setKuisIdEdit(e.target.value)}
              >
                {daftarKuis.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.judul}
                  </option>
                ))}
              </select>
            </div>

            <div className="grup-input">
              <label className="label-form" htmlFor="edit-sesi-kelas">
                Kelas
              </label>
              <select
                id="edit-sesi-kelas"
                className="select-filter"
                value={kelasIdEdit}
                onChange={(e) => setKelasIdEdit(e.target.value)}
              >
                {daftarKelas.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama}
                  </option>
                ))}
              </select>
            </div>

            <div className="grup-input">
              <label className="label-form" htmlFor="edit-sesi-template">
                Template game
              </label>
              <select
                id="edit-sesi-template"
                className="select-filter"
                value={templateEdit}
                onChange={(e) => setTemplateEdit(e.target.value)}
              >
                <option value="speed_clash">Speed Clash</option>
                <option value="rebut_sawah">Rebut Sawah</option>
              </select>
            </div>

            <div className="grup-input">
              <label className="label-form" htmlFor="edit-sesi-mode">
                Mode &amp; Status
              </label>
              <div className="sesi-aksi">
                <select
                  id="edit-sesi-mode"
                  className="select-filter"
                  style={{ flex: 1 }}
                  value={modeEdit}
                  onChange={(e) => setModeEdit(e.target.value)}
                >
                  <option value="latihan">Latihan</option>
                  <option value="arena">Arena</option>
                </select>
                <select
                  aria-label="Status sesi"
                  className="select-filter"
                  style={{ flex: 1 }}
                  value={statusEdit}
                  onChange={(e) => setStatusEdit(e.target.value)}
                >
                  <option value="draf">Draf</option>
                  <option value="terjadwal">Terjadwal</option>
                  <option value="berlangsung">Berlangsung</option>
                  <option value="selesai">Selesai</option>
                </select>
              </div>
            </div>

            <div className="grup-input">
              <label className="label-form" htmlFor="edit-sesi-jadwal">
                Jadwal (opsional)
              </label>
              <div className="sesi-aksi">
                <input
                  id="edit-sesi-jadwal"
                  type="datetime-local"
                  className="input-cari"
                  value={jadwalEdit}
                  onChange={(e) => setJadwalEdit(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn-utama"
                  disabled={menyimpanEdit}
                >
                  {menyimpanEdit ? 'Menyimpan…' : 'Simpan'}
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      <div className="grid-stat-sesi">
        <button
          type="button"
          className={
            tabStatus === 'berlangsung'
              ? 'kartu-stat-sesi kartu-stat-sesi-aktif'
              : 'kartu-stat-sesi'
          }
          onClick={() =>
            setTabStatus((prev) => (prev === 'berlangsung' ? 'semua' : 'berlangsung'))
          }
        >
          <div className="kotak-angka-sesi stat-ikon-mint">{jumlahBerlangsung}</div>
          <div className="stat-sesi-teks">
            <div className="stat-judul">Berlangsung</div>
            <div className="stat-sub">Sedang dimainkan</div>
          </div>
        </button>
        <button
          type="button"
          className={
            tabStatus === 'terjadwal'
              ? 'kartu-stat-sesi kartu-stat-sesi-aktif'
              : 'kartu-stat-sesi'
          }
          onClick={() =>
            setTabStatus((prev) => (prev === 'terjadwal' ? 'semua' : 'terjadwal'))
          }
        >
          <div className="kotak-angka-sesi stat-ikon-biru">{jumlahTerjadwal}</div>
          <div className="stat-sesi-teks">
            <div className="stat-judul">Terjadwal</div>
            <div className="stat-sub">Minggu ini</div>
          </div>
        </button>
        <button
          type="button"
          className={
            tabStatus === 'draf'
              ? 'kartu-stat-sesi kartu-stat-sesi-aktif'
              : 'kartu-stat-sesi'
          }
          onClick={() =>
            setTabStatus((prev) => (prev === 'draf' ? 'semua' : 'draf'))
          }
        >
          <div className="kotak-angka-sesi stat-ikon-oranye">{jumlahDraf}</div>
          <div className="stat-sesi-teks">
            <div className="stat-judul">Draf</div>
            <div className="stat-sub">Belum lengkap</div>
          </div>
        </button>
      </div>

      <div className="baris-pill-filter">
        {DAFTAR_TAB.map((t) => (
          <button
            key={t.id}
            type="button"
            className={tabStatus === t.id ? 'pill-tab pill-tab-aktif' : 'pill-tab'}
            onClick={() => setTabStatus(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <section className="kartu-konten">
        {memuat ? (
          <p className="teks-kosong">Memuat daftar sesi…</p>
        ) : (
          <SesiTable
            daftarSesi={sesiTampil}
            onBukaSmartboard={handleBukaSmartboard}
            onLihatLaporan={(kelasId) =>
              navigate(kelasId ? `/guru/laporan?kelasId=${kelasId}` : '/guru/laporan')
            }
            onEdit={handleBukaEdit}
            onTampilQr={setSesiQr}
            onUbahStatus={handleUbahStatus}
            onDuplikat={handleDuplikat}
            onHapus={handleHapus}
          />
        )}
      </section>

      <ModalQrRoom sesi={sesiQr} onTutup={() => setSesiQr(null)} />
    </div>
  );
}
