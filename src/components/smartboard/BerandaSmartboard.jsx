export default function BerandaSmartboard({
  profilGuru,
  daftarSesi,
  daftarKelas,
  kelasAktifNama,
  onGantiKelas,
  onBukaSesiDiLayar,
  onKembaliGuru,
  onKeluar,
}) {
  const kelasObj =
    daftarKelas.find((k) => k.nama === kelasAktifNama) ?? daftarKelas[0];

  const sesiAktifDanSiap = daftarSesi.filter((s) => s.status !== 'Selesai');
  const daftarTampil =
    sesiAktifDanSiap.length > 0 ? sesiAktifDanSiap : daftarSesi;
  const riwayatSesi = daftarSesi.filter((s) => s.status === 'Selesai');

  return (
    <div className="sb-halaman">
      <div className="sb-kontainer">
        <header className="sb-topbar">
          <div className="login-brand">
            <div className="login-brand-logo" aria-hidden="true">
              <span className="brand-dot-terang" />
              <span className="brand-dot-lembut" />
              <span className="brand-dot-lembut" />
              <span className="brand-dot-terang" />
            </div>
            <div>
              <div className="login-brand-nama">GameEdu Smartboard</div>
              <div className="login-brand-sub">Kelompok ZB · Mode Layar Kelas</div>
            </div>
          </div>

          <div className="sb-topbar-kanan">
            <span className="sb-info-guru">
              {profilGuru.nama} · {profilGuru.mapel}
            </span>
            <button
              type="button"
              className="btn-login-siswa"
              onClick={onKembaliGuru}
            >
              ← Dashboard Guru
            </button>
            <button type="button" className="btn-sb-keluar" onClick={onKeluar}>
              Keluar
            </button>
          </div>
        </header>

        <div>
          <h1 className="sb-judul">Selamat datang, siap main?</h1>
          <p className="sb-sub">
            Sesi yang dibuat di dashboard guru langsung muncul dan siap dibuka di layar kelas.
          </p>
        </div>

        <div className="sb-beranda-grid">
          <section className="sb-kolom-sesi" aria-labelledby="h-sb-siap">
            <h2 id="h-sb-siap" className="sb-label-bagian">
              Sesi siap dimainkan
            </h2>

            {daftarTampil.length === 0 ? (
              <div className="sb-kartu">
                Belum ada sesi. Buat sesi baru terlebih dahulu di Dashboard Guru.
              </div>
            ) : (
              daftarTampil.map((s) => (
                <div key={s.id} className="sb-kartu-sesi">
                  <div
                    className={
                      s.kodeTemplate === 'SC'
                        ? 'sb-badge-game thumb-oranye'
                        : 'sb-badge-game thumb-ungu'
                    }
                  >
                    {s.kodeTemplate}
                  </div>
                  <div className="sb-sesi-info">
                    <div className="sb-sesi-nama">{s.templateNama}</div>
                    <div className="sb-sesi-detail">
                      {s.bab} · {s.jumlahSoal} soal · Mode {s.mode} · {s.kelas} · Kode{' '}
                      <strong>{s.kodeRoom}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-sb-oranye"
                    onClick={() => onBukaSesiDiLayar(s.id)}
                  >
                    Buka di layar
                  </button>
                </div>
              ))
            )}
          </section>

          <aside className="sb-kolom-kanan" aria-label="Akses cepat smartboard">
            <div className="sb-kartu">
              <h2 className="sb-label-bagian">Kelas aktif</h2>
              <div className="sb-kelas-besar">{kelasObj?.nama ?? 'Informatika 2024'}</div>
              <div className="sb-kelas-sub">
                {kelasObj?.siswa.length ?? 0} siswa terdaftar
              </div>
              <button
                type="button"
                className="btn-sb-outline"
                onClick={onGantiKelas}
              >
                Ganti kelas
              </button>
            </div>

            <div className="sb-kartu sb-kartu-riwayat">
              <h2 className="sb-label-bagian">Riwayat sesi</h2>
              {riwayatSesi.length === 0 ? (
                <p className="sb-riwayat-kosong">Belum ada sesi selesai.</p>
              ) : (
                riwayatSesi.map((r) => (
                  <div key={r.id} className="sb-riwayat-baris">
                    <span>
                      {r.templateNama} · {r.bab.split(' · ')[0]} ({r.kelas})
                    </span>
                    <span className="sb-riwayat-waktu">{r.tanggal}</span>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
