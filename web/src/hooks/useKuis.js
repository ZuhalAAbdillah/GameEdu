import { useCallback, useEffect, useState } from 'react';
import {
  ambilDaftarKuis,
  buatKuis,
  ubahKuis,
  hapusKuis,
  hapusSoal,
} from '../services/api.js';

const LEVEL_HOTS = ['C4', 'C5', 'C6'];

export function useKuis() {
  const [daftarKuis, setDaftarKuis] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');

  const muatUlang = useCallback(async () => {
    setMemuat(true);
    setError('');
    try {
      const data = await ambilDaftarKuis();
      setDaftarKuis(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat data bank soal.');
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    let aktif = true;
    ambilDaftarKuis()
      .then((data) => {
        if (!aktif) return;
        setDaftarKuis(Array.isArray(data) ? data : []);
        setError('');
      })
      .catch((err) => {
        if (!aktif) return;
        setError(err.message || 'Gagal memuat data bank soal.');
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, []);

  const semuaSoal = daftarKuis
    .flatMap((k) =>
      (k.soal ?? []).map((s) => ({ ...s, kuisJudul: k.judul, kuisBab: k.bab }))
    )
    .sort((a, b) => Number(b.id) - Number(a.id));

  const totalSoal = semuaSoal.length;
  const kuisSiap = daftarKuis.filter((k) => k.status === 'siap').length;
  const jumlahHots = semuaSoal.filter((s) => LEVEL_HOTS.includes(s.bloom)).length;

  const statistik = {
    totalKuis: daftarKuis.length,
    kuisSiap,
    persenSiap:
      daftarKuis.length === 0
        ? 0
        : Math.round((kuisSiap / daftarKuis.length) * 100),
    totalSoal,
    jumlahHots,
    persenHots: totalSoal === 0 ? 0 : Math.round((jumlahHots / totalSoal) * 100),
  };

  async function tambahKuisBaru(dataKuis) {
    const baru = await buatKuis(dataKuis);
    await muatUlang();
    return baru;
  }

  async function editKuis(id, perubahan) {
    const hasil = await ubahKuis(id, perubahan);
    await muatUlang();
    return hasil;
  }

  async function gantiStatusKuis(id, statusBaru) {
    await ubahKuis(id, { status: statusBaru });
    await muatUlang();
  }

  async function buangKuis(id) {
    await hapusKuis(id);
    await muatUlang();
  }

  async function buangSoal(id) {
    await hapusSoal(id);
    await muatUlang();
  }

  return {
    daftarKuis,
    semuaSoal,
    statistik,
    memuat,
    error,
    muatUlang,
    tambahKuisBaru,
    editKuis,
    gantiStatusKuis,
    buangKuis,
    buangSoal,
  };
}
