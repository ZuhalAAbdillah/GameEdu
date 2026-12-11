import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { BottomNavSiswa } from '../../layouts/SiswaLayout.jsx';
import { keluarSiswa } from '../../services/api.js';
import { TIM } from '../../theme/tokens.js';

function inisial(nama) {
  return String(nama || 'SW')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function SiswaProfilPage() {
  const navigate = useNavigate();
  const { profilSiswa } = useOutletContext();
  const tim = TIM[profilSiswa?.timDefault] ?? TIM.A;

  function handleKeluar() {
    keluarSiswa();
    navigate('/siswa', { replace: true });
  }

  return (
    <>
      <div className="m-body m-body-nav">
        <h1 className="m-page-judul">Profil</h1>

        <section className="m-kartu-putih">
          <div className="m-sapa-kiri">
            <div className="m-avatar-teal">{inisial(profilSiswa.nama)}</div>
            <div>
              <div className="m-sapa-nama">{profilSiswa.nama}</div>
              <div className="m-sapa-sub">
                NIM {profilSiswa.nis} · {profilSiswa.kelasNama || 'Informatika 2024'}
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 10,
              borderTop: '1px solid var(--garis-halus)',
              fontSize: 13,
            }}
          >
            <span style={{ color: 'var(--teks-sekunder)' }}>Tim Rebut Sawah</span>
            <span
              className="m-status-chip"
              style={{ background: tim.bg, color: tim.fg }}
            >
              Tim {tim.id} · {tim.nama}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 13,
            }}
          >
            <span style={{ color: 'var(--teks-sekunder)' }}>Kode kelas</span>
            <strong>{profilSiswa.kodeKelas || '-'}</strong>
          </div>
        </section>

        <section className="m-kartu-putih">
          <h2 className="m-sec-judul" style={{ fontSize: 14 }}>
            Pintasan cepat
          </h2>
          <Link to="/siswa/gabung" className="m-btn-biru-penuh btn-link-polos">
            Gabung Room Smartboard
          </Link>
          <Link to="/login" className="m-btn-petunjuk btn-link-polos">
            Buka Mode Guru / Smartboard
          </Link>
        </section>

        <button
          type="button"
          className="m-btn-petunjuk"
          style={{
            borderColor: '#fca5a5',
            color: 'var(--bahaya)',
            marginTop: 'auto',
          }}
          onClick={handleKeluar}
        >
          Keluar dari akun siswa
        </button>
      </div>

      <BottomNavSiswa />
    </>
  );
}
