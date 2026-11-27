const DAFTAR_MENU = [
  {
    id: 'beranda',
    label: 'Beranda',
    icon: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  },
  {
    id: 'bank-soal',
    label: 'Bank soal',
    icon: 'M4 5h16M4 12h16M4 19h10',
  },
  {
    id: 'sesi-game',
    label: 'Sesi game',
    icon: 'M6 9h12a3 3 0 0 1 3 3v3a3 3 0 0 1-5 2l-1-1H9l-1 1a3 3 0 0 1-5-2v-3a3 3 0 0 1 3-3zM8 12v2M7 13h2M16 13h.01',
  },
  {
    id: 'kelas-siswa',
    label: 'Kelas & siswa',
    icon: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M17 11a3 3 0 1 0 0-6M21 20a6 6 0 0 0-4-5.6',
  },
  {
    id: 'laporan',
    label: 'Laporan',
    icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z',
  },
];

export default function Sidebar({
  menuAktif,
  profilGuru,
  onPilihMenu,
  onBukaSmartboard,
  onKeluar,
}) {
  return (
    <nav className="sidebar" aria-label="Menu utama">
      <div className="sidebar-atas">
        <div className="brand">
          <div className="brand-logo" aria-hidden="true">
            <span className="brand-dot-terang" />
            <span className="brand-dot-lembut" />
            <span className="brand-dot-lembut" />
            <span className="brand-dot-terang" />
          </div>
          <div className="brand-teks">
            <div className="brand-nama">GameEdu</div>
            <div className="brand-sub">Kelompok ZB</div>
          </div>
        </div>

        <div className="aksi-atas-hp">
          <button
            type="button"
            className="btn-sb-hp"
            onClick={onBukaSmartboard}
          >
            Smartboard
          </button>
          <button
            type="button"
            className="btn-keluar-hp"
            onClick={onKeluar}
          >
            Keluar
          </button>
          <button
            type="button"
            className="guru-mini-hp"
            onClick={() => onPilihMenu('pengaturan')}
            aria-label="Buka pengaturan profil guru"
          >
            <span className="guru-avatar-mini">{profilGuru.inisial}</span>
          </button>
        </div>
      </div>

      <div className="menu-daftar">
        {DAFTAR_MENU.map((item) => {
          const aktif = menuAktif === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={aktif ? 'menu-item menu-item-aktif' : 'menu-item'}
              onClick={() => onPilihMenu(item.id)}
            >
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={item.icon} />
              </svg>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grup-tombol-mode">
        <button
          type="button"
          className="btn-mode-smartboard"
          onClick={onBukaSmartboard}
        >
          <svg
            aria-hidden="true"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2" y="4" width="20" height="13" rx="2" />
            <path d="M8 21h8M12 17v4" />
          </svg>
          <span>Layar Smartboard</span>
        </button>
      </div>

      <div className="sidebar-spacer" />

      <div className="kartu-guru">
        <div className="guru-avatar">{profilGuru.inisial}</div>
        <div className="guru-nama">{profilGuru.nama}</div>
        <div className="guru-mapel">
          {profilGuru.mapel} · {profilGuru.sekolah}
        </div>
        <button type="button" className="btn-keluar-guru" onClick={onKeluar}>
          Keluar akun
        </button>
      </div>
    </nav>
  );
}
