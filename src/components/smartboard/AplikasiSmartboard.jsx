import { useState } from 'react';
import BerandaSmartboard from './BerandaSmartboard.jsx';
import LayarSpeedClash from './LayarSpeedClash.jsx';
import LayarRebutSawah from './LayarRebutSawah.jsx';

export default function AplikasiSmartboard({
  profilGuru,
  daftarSoal,
  daftarSesi,
  daftarKelas,
  idSesiAwal = null,
  onUbahStatusSesi,
  onKembaliGuru,
  onKeluar,
}) {
  const [idSesiAktif, setIdSesiAktif] = useState(idSesiAwal);
  const [indeksKelas, setIndeksKelas] = useState(0);

  const kelasAktif = daftarKelas[indeksKelas % Math.max(1, daftarKelas.length)];
  const sesiAktif =
    idSesiAktif === null
      ? null
      : daftarSesi.find((s) => s.id === idSesiAktif) ?? null;

  function handleBukaSesi(id) {
    onUbahStatusSesi(id, 'Berlangsung');
    setIdSesiAktif(id);
  }

  function handleSelesaiSesi(id) {
    onUbahStatusSesi(id, 'Selesai');
    setIdSesiAktif(null);
  }

  if (sesiAktif) {
    const kelasSesi =
      daftarKelas.find((k) => k.nama === sesiAktif.kelas) ?? kelasAktif;

    if (sesiAktif.templateId === 'grid' || sesiAktif.kodeTemplate === 'TG') {
      return (
        <LayarRebutSawah
          key={sesiAktif.id}
          sesi={sesiAktif}
          daftarSoal={daftarSoal}
          onSelesaiSesi={handleSelesaiSesi}
          onKembaliBeranda={() => setIdSesiAktif(null)}
        />
      );
    }

    return (
      <LayarSpeedClash
        key={sesiAktif.id}
        sesi={sesiAktif}
        daftarSoal={daftarSoal}
        daftarSiswaKelas={kelasSesi?.siswa ?? []}
        onSelesaiSesi={handleSelesaiSesi}
        onKembaliBeranda={() => setIdSesiAktif(null)}
      />
    );
  }

  return (
    <BerandaSmartboard
      profilGuru={profilGuru}
      daftarSesi={daftarSesi}
      daftarKelas={daftarKelas}
      kelasAktifNama={kelasAktif?.nama ?? 'XI Informatika 1'}
      onGantiKelas={() =>
        setIndeksKelas((prev) => (prev + 1) % Math.max(1, daftarKelas.length))
      }
      onBukaSesiDiLayar={handleBukaSesi}
      onKembaliGuru={onKembaliGuru}
      onKeluar={onKeluar}
    />
  );
}
