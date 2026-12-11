import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ambilSesiSiswa } from '../services/api.js';

const TAB_BAWAH = [
  {
    to: '/siswa/beranda',
    label: 'Beranda',
    icon: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  },
  {
    to: '/siswa/latihan',
    label: 'Latihan',
    icon: 'M4 6h16M4 12h16M4 18h10',
  },
  {
    to: '/siswa/peringkat',
    label: 'Peringkat',
    icon: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM5 6h2M17 6h2',
  },
  {
    to: '/siswa/profil',
    label: 'Profil',
    icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  },
];

export function BottomNavSiswa() {
  return (
    <nav className="m-bottom-nav" aria-label="Navigasi aplikasi siswa">
      {TAB_BAWAH.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            isActive ? 'm-nav-item m-nav-item-aktif' : 'm-nav-item'
          }
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={tab.icon} />
          </svg>
          <span>{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default function SiswaLayout() {
  const { pathname } = useLocation();
  const profilSiswa = ambilSesiSiswa();

  if (!profilSiswa) {
    return <Navigate to="/siswa" replace />;
  }

  const adalahGelap =
    pathname.startsWith('/siswa/gabung') || pathname.startsWith('/siswa/main');
  const adalahSawah = pathname.startsWith('/siswa/sawah');

  const kelasViewport = adalahSawah
    ? 'm-viewport m-viewport-sawah'
    : adalahGelap
      ? 'm-viewport m-viewport-gelap'
      : 'm-viewport';

  const kelasPhone = adalahSawah
    ? 'm-phone m-phone-sawah'
    : adalahGelap
      ? 'm-phone m-phone-gelap'
      : 'm-phone';

  return (
    <div className={kelasViewport}>
      <div className={kelasPhone}>
        <Outlet context={{ profilSiswa }} />
      </div>
    </div>
  );
}
