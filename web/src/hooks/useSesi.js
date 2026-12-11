import { useCallback, useEffect, useState } from 'react';
import {
  ambilDaftarSesi,
  buatSesi,
  ubahSesi,
  ubahStatusSesi,
  hapusSesi,
} from '../services/api.js';

export function useSesi(filterStatus = 'semua') {
  const [daftarSesi, setDaftarSesi] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');

  const muatUlang = useCallback(async () => {
    setMemuat(true);
    setError('');
    try {
      const data = await ambilDaftarSesi(filterStatus);
      setDaftarSesi(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar sesi game.');
    } finally {
      setMemuat(false);
    }
  }, [filterStatus]);

  useEffect(() => {
    let aktif = true;
    ambilDaftarSesi(filterStatus)
      .then((data) => {
        if (!aktif) return;
        setDaftarSesi(Array.isArray(data) ? data : []);
        setError('');
      })
      .catch((err) => {
        if (aktif) setError(err.message || 'Gagal memuat daftar sesi game.');
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [filterStatus]);

  async function tambahSesiBaru(data) {
    const baru = await buatSesi(data);
    await muatUlang();
    return baru;
  }

  async function editSesi(id, data) {
    const hasil = await ubahSesi(id, data);
    await muatUlang();
    return hasil;
  }

  async function setStatus(id, statusBaru) {
    await ubahStatusSesi(id, statusBaru);
    await muatUlang();
  }

  async function buangSesi(id) {
    await hapusSesi(id);
    await muatUlang();
  }

  return {
    daftarSesi,
    memuat,
    error,
    muatUlang,
    tambahSesiBaru,
    editSesi,
    setStatus,
    buangSesi,
  };
}
