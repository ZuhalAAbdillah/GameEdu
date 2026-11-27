export default function SplashDolan({
  sudahLogin,
  onMasukSiswa,
  onMasukDenganQr,
  onBukaPortalGuru,
}) {
  return (
    <div className="dolan-splash">
      <div className="dolan-dekor dolan-dekor-atas" aria-hidden="true">
        <span className="dolan-dekor-isi" />
        <span className="dolan-dekor-isi" />
        <span />
        <span />
        <span className="dolan-dekor-isi" />
        <span className="dolan-dekor-isi" />
      </div>

      <div className="dolan-dekor dolan-dekor-bawah" aria-hidden="true">
        <span className="dolan-dekor-isi" />
        <span />
        <span className="dolan-dekor-isi" />
        <span className="dolan-dekor-isi" />
        <span className="dolan-dekor-isi" />
        <span />
      </div>

      <div className="dolan-splash-tengah">
        <div className="dolan-logo-kotak" role="img" aria-label="Logo DOLAN">
          <span className="dolan-logo-oranye" />
          <span className="dolan-logo-bintang">★</span>
          <span className="dolan-logo-mint" />
          <span className="dolan-logo-ungu" />
        </div>

        <h1 className="dolan-judul">DOLAN</h1>
        <p className="dolan-tagline">
          Digital Olah Logika
          <br />
          Ajar Nusantara
        </p>
        <div className="dolan-pill">Main sambil mikir</div>
      </div>

      <div className="dolan-splash-aksi">
        <div
          className="dolan-progres"
          role="progressbar"
          aria-label="Siap dimulai"
          aria-valuenow={100}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="dolan-progres-isi" />
        </div>

        <button type="button" className="btn-dolan-mulai" onClick={onMasukSiswa}>
          {sudahLogin ? 'Lanjutkan ke Beranda →' : 'Masuk dengan NIS & PIN →'}
        </button>

        {!sudahLogin && (
          <button
            type="button"
            className="btn-dolan-splash-qr"
            onClick={onMasukDenganQr}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <path d="M14 14h3v3h-3zM20 20h.01" />
            </svg>
            <span>Login dengan QR Kartu Siswa</span>
          </button>
        )}

        <button
          type="button"
          className="btn-dolan-kembali-guru"
          onClick={onBukaPortalGuru}
        >
          Portal Guru
        </button>
      </div>

      <div className="dolan-kredit">
        <div className="dolan-logo-unuha">
          Logo
          <br />
          UNUHA
        </div>
        <div className="dolan-kredit-sub">Dikembangkan oleh · Kelompok ZB</div>
        <div className="dolan-kredit-instansi">
          Pendidikan Teknologi Informasi
          <br />
          Universitas Nurul Huda
        </div>
      </div>
    </div>
  );
}
