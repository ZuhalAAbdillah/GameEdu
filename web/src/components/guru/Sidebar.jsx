import { NavLink, Link } from 'react-router-dom';

const DAFTAR_MENU = [
  {
    to: '/guru',
    end: true,
    label: 'Beranda',
    icon: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  },
  {
    to: '/guru/bank-soal',
    label: 'Bank soal',
    icon: 'M4 5h16M4 12h16M4 19h10',
  },
  {
    to: '/guru/sesi',
    label: 'Sesi game',
    icon: 'M6 9h12a3 3 0 0 1 3 3v3a3 3 0 0 1-5 2l-1-1H9l-1 1a3 3 0 0 1-5-2v-3a3 3 0 0 1 3-3zM8 12v2M7 13h2M16 13h.01',
  },
  {
    to: '/guru/kelas',
    label: 'Kelas & siswa',
    icon: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M17 11a3 3 0 1 0 0-6M21 20a6 6 0 0 0-4-5.6',
  },
  {
    to: '/guru/laporan',
    label: 'Laporan',
    icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  },
  {
    to: '/guru/pengaturan',
    label: 'Pengaturan',
    icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z',
  },
];

export default function Sidebar({ profilGuru, profilBesar = true, onKeluar }) {
  return (
    <nav className="sidebar" aria-label="Menu utama guru">
      <div className="sidebar-atas">
        <div className="brand">
          <div className="brand-logo" aria-hidden="true">
            <span className="brand-dot-terang" />
            <span className="brand-dot-lembut" />
            <span className="brand-dot-lembut" />
            <span className="brand-dot-terang" />
          </div>
          <div className="brand-teks">
            <div className="brand-nama">DOLAN</div>
          </div>
        </div>

        <div className="aksi-atas-hp">
          <Link to="/arena/beranda" className="btn-sb-hp btn-link-polos">
            Smartboard
          </Link>
          <button type="button" className="btn-keluar-hp" onClick={onKeluar}>
            Keluar
          </button>
        </div>
      </div>

      <div className="menu-daftar">
        {DAFTAR_MENU.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              isActive ? 'menu-item menu-item-aktif' : 'menu-item'
            }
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
          </NavLink>
        ))}
      </div>

      <div className="sidebar-spacer" />

      <div className="grup-tombol-mode">
        <Link to="/arena/beranda" className="btn-mode-smartboard btn-link-polos">
          <svg
            aria-hidden="true"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2" y="4" width="20" height="13" rx="2" />
            <path d="M8 21h8M12 17v4" />
          </svg>
          <span>Buka Smartboard</span>
        </Link>
      </div>

      {profilBesar ? (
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
      ) : (
        <div className="kartu-guru-ringkas">
          <div className="guru-avatar-ringkas">{profilGuru.inisial}</div>
          <div className="guru-ringkas-info">
            <div className="guru-ringkas-nama">{profilGuru.nama}</div>
            <div className="guru-ringkas-mapel">{profilGuru.mapel}</div>
          </div>
          <button
            type="button"
            className="btn-keluar-ikon"
            onClick={onKeluar}
            title="Keluar akun"
            aria-label="Keluar akun"
          >
            ↪
          </button>
        </div>
      )}
    </nav>
  );
}
