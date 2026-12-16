import { Navigate, Route, Routes } from 'react-router-dom';
import GuruLayout from './layouts/GuruLayout.jsx';
import ArenaLayout from './layouts/ArenaLayout.jsx';
import SiswaLayout from './layouts/SiswaLayout.jsx';
import LoginPage from './pages/guru/LoginPage.jsx';
import BerandaPage from './pages/guru/BerandaPage.jsx';
import BankSoalPage from './pages/guru/BankSoalPage.jsx';
import FormSoalPage from './pages/guru/FormSoalPage.jsx';
import SesiGamePage from './pages/guru/SesiGamePage.jsx';
import FormSesiPage from './pages/guru/FormSesiPage.jsx';
import KelasSiswaPage from './pages/guru/KelasSiswaPage.jsx';
import LaporanPage from './pages/guru/LaporanPage.jsx';
import PengaturanPage from './pages/guru/PengaturanPage.jsx';
import ArenaLoginPage from './pages/arena/ArenaLoginPage.jsx';
import ArenaBerandaPage from './pages/arena/ArenaBerandaPage.jsx';
import SpeedClashPage from './pages/arena/SpeedClashPage.jsx';
import RebutSawahPage from './pages/arena/RebutSawahPage.jsx';
import SiswaSplashPage from './pages/siswa/SiswaSplashPage.jsx';
import SiswaBerandaPage from './pages/siswa/SiswaBerandaPage.jsx';
import SiswaGabungPage from './pages/siswa/SiswaGabungPage.jsx';
import SiswaMainPage from './pages/siswa/SiswaMainPage.jsx';
import SiswaLatihanDaftarPage from './pages/siswa/SiswaLatihanDaftarPage.jsx';
import SiswaLatihanSoalPage from './pages/siswa/SiswaLatihanSoalPage.jsx';
import SiswaLatihanHasilPage from './pages/siswa/SiswaLatihanHasilPage.jsx';
import SiswaPeringkatPage from './pages/siswa/SiswaPeringkatPage.jsx';
import SiswaSawahPage from './pages/siswa/SiswaSawahPage.jsx';
import SiswaProfilPage from './pages/siswa/SiswaProfilPage.jsx';
import { ambilSesiGuru } from './services/api.js';

function WajibLoginGuru({ children }) {
  return ambilSesiGuru() ? children : <Navigate to="/login" replace />;
}

function WajibLoginArena({ children }) {
  return ambilSesiGuru() ? children : <Navigate to="/arena" replace />;
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* Layar 3 & 5: Form Mandiri Guru tanpa Sidebar */}
      <Route
        path="/guru/soal/baru"
        element={
          <WajibLoginGuru>
            <FormSoalPage />
          </WajibLoginGuru>
        }
      />
      <Route
        path="/guru/soal/:id/edit"
        element={
          <WajibLoginGuru>
            <FormSoalPage />
          </WajibLoginGuru>
        }
      />
      <Route
        path="/guru/sesi/baru"
        element={
          <WajibLoginGuru>
            <FormSesiPage />
          </WajibLoginGuru>
        }
      />

      {/* Layar 1, 2, 4, 6, 7, 8: Dashboard Guru dengan Sidebar */}
      <Route path="/guru" element={<GuruLayout />}>
        <Route index element={<BerandaPage />} />
        <Route path="bank-soal" element={<BankSoalPage />} />
        <Route path="sesi" element={<SesiGamePage />} />
        <Route path="kelas" element={<KelasSiswaPage />} />
        <Route path="laporan" element={<LaporanPage />} />
        <Route path="pengaturan" element={<PengaturanPage />} />
      </Route>

      {/* Layar 9–12: Smartboard Arena */}
      <Route path="/arena" element={<ArenaLayout />}>
        <Route index element={<ArenaLoginPage />} />
        <Route
          path="beranda"
          element={
            <WajibLoginArena>
              <ArenaBerandaPage />
            </WajibLoginArena>
          }
        />
        <Route
          path="speed/:kodeRoom"
          element={
            <WajibLoginArena>
              <SpeedClashPage />
            </WajibLoginArena>
          }
        />
        <Route
          path="sawah/:kodeRoom"
          element={
            <WajibLoginArena>
              <RebutSawahPage />
            </WajibLoginArena>
          }
        />
      </Route>

      {/* Layar 13–23: Aplikasi Mobile Siswa */}
      <Route path="/siswa" element={<SiswaSplashPage />} />
      <Route path="/siswa" element={<SiswaLayout />}>
        <Route path="beranda" element={<SiswaBerandaPage />} />
        <Route path="gabung" element={<SiswaGabungPage />} />
        <Route path="main/:kodeRoom" element={<SiswaMainPage />} />
        <Route path="latihan" element={<SiswaLatihanDaftarPage />} />
        <Route path="latihan/:kuisId" element={<SiswaLatihanSoalPage />} />
        <Route
          path="latihan/hasil/:percobaanId"
          element={<SiswaLatihanHasilPage />}
        />
        <Route path="peringkat" element={<SiswaPeringkatPage />} />
        <Route path="sawah/:kodeRoom" element={<SiswaSawahPage />} />
        <Route path="profil" element={<SiswaProfilPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/guru" replace />} />
    </Routes>
  );
}
