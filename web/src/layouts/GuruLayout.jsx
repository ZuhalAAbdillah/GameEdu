import { useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../components/guru/Sidebar.jsx';
import { PRESET_TEMA } from '../theme/tokens.js';
import {
  ambilSesiGuru,
  keluarGuru,
  ambilTemaId,
  simpanTemaId,
  simpanProfilGuru,
} from '../services/api.js';

export default function GuruLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [profilGuru, setProfilGuru] = useState(() => ambilSesiGuru());
  const [temaId, setTemaId] = useState(() => ambilTemaId());

  if (!profilGuru) {
    return <Navigate to="/login" replace />;
  }

  const adalahBeranda = pathname === '/guru' || pathname === '/guru/';
  const tema = PRESET_TEMA.find((t) => t.id === temaId) ?? PRESET_TEMA[0];
  const gayaTema = {
    '--aksen': tema.aksen,
    '--aksen-hover': tema.hover,
    '--aksen-muda': tema.muda,
    '--aksen-garis': tema.garis,
  };

  async function handleUpdateProfil(profilBaru) {
    const tersimpan = await simpanProfilGuru(profilBaru);
    setProfilGuru(tersimpan);
  }

  function handleUpdateTema(idBaru) {
    simpanTemaId(idBaru);
    setTemaId(idBaru);
  }

  function handleKeluar() {
    keluarGuru();
    setProfilGuru(null);
    navigate('/login', { replace: true });
  }

  return (
    <div className="halaman-dashboard" style={gayaTema}>
      <div className="shell-dashboard">
        <Sidebar
          profilGuru={profilGuru}
          profilBesar={adalahBeranda}
          onKeluar={handleKeluar}
        />
        <main className={adalahBeranda ? 'konten-beranda-bungkus' : 'konten-tengah'}>
          <Outlet
            context={{
              profilGuru,
              temaId,
              onUpdateProfil: handleUpdateProfil,
              onUpdateTema: handleUpdateTema,
            }}
          />
        </main>
      </div>
    </div>
  );
}
