export const TIM_SAWAH = [
  { id: 'A', nama: 'Tim Komering', bg: '#A5B4FC', fg: '#1E1B4B' },
  { id: 'B', nama: 'Tim Ogan', bg: '#FDBA74', fg: '#431407' },
  { id: 'C', nama: 'Tim Lematang', bg: '#5EEAD4', fg: '#042F2E' },
  { id: 'D', nama: 'Tim Musi', bg: '#F9A8D4', fg: '#500724' },
];

export const TOTAL_RONDE_SAWAH = 12;

export function buatPapanSawahAwal() {
  return {
    '0-0': 'A',
    '0-1': 'A',
    '1-0': 'A',
    '0-4': 'B',
    '0-3': 'B',
    '1-4': 'B',
    '4-0': 'C',
    '3-0': 'C',
    '4-4': 'D',
    '4-3': 'D',
    '3-4': 'D',
  };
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

export function bisaDitanami(papan, baris, kolom, idTim) {
  const kunci = `${baris}-${kolom}`;
  if (papan[kunci]) return false;

  const tetangga = [
    [baris - 1, kolom],
    [baris + 1, kolom],
    [baris, kolom - 1],
    [baris, kolom + 1],
  ];

  return tetangga.some(([r, c]) => papan[`${r}-${c}`] === idTim);
}

export function rebutPetak(papan, kunciPetak, idTim) {
  return {
    ...papan,
    [kunciPetak]: idTim,
  };
}

export function hitungSkorTim(papan) {
  return TIM_SAWAH.map((tim) => {
    const daftarKunci = Object.keys(papan).filter((k) => papan[k] === tim.id);
    const poin = daftarKunci.reduce((total, kunci) => {
      const [r, c] = kunci.split('-').map(Number);
      return total + nilaiPetak(r, c);
    }, 0);
    return {
      ...tim,
      petak: daftarKunci.length,
      poin,
    };
  }).sort((a, b) => b.poin - a.poin);
}

export function pilihSoalUntukPetak(daftarSoal, nilai, urutan = 0) {
  const targetBloom = bloomDariNilai(nilai);
  const cocokBloom = daftarSoal.filter((s) => s.bloom === targetBloom);
  if (cocokBloom.length > 0) {
    return cocokBloom[urutan % cocokBloom.length];
  }
  if (daftarSoal.length > 0) {
    return daftarSoal[urutan % daftarSoal.length];
  }
  return {
    id: 0,
    teks: 'Kode status HTTP berapakah yang dikirim REST API saat data baru berhasil dibuat (POST)?',
    kunci: '201',
    durasi: 45,
    bloom: targetBloom,
    pembahasan: 'Status 201 Created menandakan resource baru berhasil dibuat di server.',
    tipe: 'Isian singkat',
    opsi: [],
  };
}
