import { useEffect, useState } from 'react';
import {
  ambilDaftarSesi,
  ambilDaftarKuis,
  ambilDaftarKelas,
} from '../services/api.js';
import { DAFTAR_TIM } from '../theme/tokens.js';

export const TOTAL_RONDE_SAWAH = 12;

const SUDUT_TIM = {
  A: '0-0',
  B: '0-4',
  C: '4-0',
  D: '4-4',
};

export function buatPapanSawahAwal(timAktif = ['A', 'B']) {
  const hasil = {};
  for (const id of timAktif) {
    if (SUDUT_TIM[id]) hasil[SUDUT_TIM[id]] = id;
  }
  return hasil;
}

export function nilaiPetak(baris, kolom) {
  if (baris === 2 && kolom === 2) return 500;
  if (baris >= 1 && baris <= 3 && kolom >= 1 && kolom <= 3) return 300;
  if (baris === 2 || kolom === 2) return 200;
  return 100;
}

export function bloomDariNilai(nilai) {
  if (nilai >= 500) return 'C5';
  if (nilai >= 300) return 'C4';
  if (nilai >= 200) return 'C3';
  return 'C2';
}

function punyaTetanggaKosong(papan, idTim) {
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (papan[`${r}-${c}`]) continue;
      const tetangga = [
        [r - 1, c],
        [r + 1, c],
        [r, c - 1],
        [r, c + 1],
      ];
      if (tetangga.some(([tr, tc]) => papan[`${tr}-${tc}`] === idTim)) {
        return true;
      }
    }
  }
  return false;
}

export function bisaDitanami(papan, baris, kolom, idTim) {
  const kunci = `${baris}-${kolom}`;
  if (papan[kunci]) return false;
  if (!punyaTetanggaKosong(papan, idTim)) return true;
  const tetangga = [
    [baris - 1, kolom],
    [baris + 1, kolom],
    [baris, kolom - 1],
    [baris, kolom + 1],
  ];
  return tetangga.some(([r, c]) => papan[`${r}-${c}`] === idTim);
}

export function hitungSkorTim(papan, timAktif = null) {
  const setAktif = Array.isArray(timAktif) && timAktif.length > 0 ? new Set(timAktif) : null;
  const timPemilikDiPapan = new Set(Object.values(papan ?? {}).filter(Boolean));
  const daftar = DAFTAR_TIM.filter(
    (tim) => !setAktif || setAktif.has(tim.id) || timPemilikDiPapan.has(tim.id)
  );
  return daftar
    .map((tim) => {
      const petakMilik = Object.keys(papan).filter((k) => papan[k] === tim.id);
      const poin = petakMilik.reduce((total, kunci) => {
        const [r, c] = kunci.split('-').map(Number);
        return total + nilaiPetak(r, c);
      }, 0);
      return { ...tim, petak: petakMilik.length, poin };
    })
    .sort((a, b) => b.poin - a.poin);
}

export function pilihSoalUntukPetak(daftarSoal, nilai, urutan = 0) {
  const target = bloomDariNilai(nilai);
  const cocok = daftarSoal.filter((s) => s.bloom === target);
  if (cocok.length > 0) return cocok[urutan % cocok.length];
  if (daftarSoal.length > 0) return daftarSoal[urutan % daftarSoal.length];
  return null;
}

export function formatKodeRoom(kode) {
  const digit = String(kode ?? '').replace(/\D/g, '').slice(0, 6);
  return digit.length === 6 ? `${digit.slice(0, 3)} ${digit.slice(3)}` : kode;
}

export function useArena(kodeRoom) {
  const [sesi, setSesi] = useState(null);
  const [soalSesi, setSoalSesi] = useState([]);
  const [siswaKelas, setSiswaKelas] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let aktif = true;
    Promise.all([ambilDaftarSesi(), ambilDaftarKuis(), ambilDaftarKelas()])
      .then(([semuaSesi, semuaKuis, semuaKelas]) => {
        if (!aktif) return;
        const listSesi = Array.isArray(semuaSesi) ? semuaSesi : [];
        const listKuis = Array.isArray(semuaKuis) ? semuaKuis : [];
        const listKelas = Array.isArray(semuaKelas) ? semuaKelas : [];

        const bersih = String(kodeRoom ?? '').replace(/\D/g, '');
        const cocok =
          listSesi.find((s) => String(s.kodeRoom).replace(/\D/g, '') === bersih) ??
          listSesi[0] ??
          null;
        setSesi(cocok);

        const semuaSoal = listKuis.flatMap((k) => k.soal ?? []);
        const kuisCocok = listKuis.find((k) => k.id === cocok?.kuisId);
        const daftarSoal =
          kuisCocok && kuisCocok.soal.length > 0 ? kuisCocok.soal : semuaSoal;
        setSoalSesi(daftarSoal);

        const kelasCocok =
          listKelas.find((k) => k.id === cocok?.kelasId) ?? listKelas[0];
        setSiswaKelas(kelasCocok?.siswa ?? []);
        setError('');
      })
      .catch((err) => {
        if (aktif) setError(err.message || 'Gagal memuat data arena.');
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [kodeRoom]);

  return { sesi, soalSesi, siswaKelas, memuat, error };
}
