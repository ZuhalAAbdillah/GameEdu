export function rapikanKodeRoom(kode) {
  return String(kode ?? '').replace(/\s+/g, '');
}

export function cariSesiByKode(daftarSesi, kodeInput) {
  const target = rapikanKodeRoom(kodeInput);
  if (!target) return null;
  return (
    daftarSesi.find((s) => rapikanKodeRoom(s.kodeRoom) === target) ?? null
  );
}

export function cekJawabanBenar(soal, jawabanSiswa) {
  if (!soal || jawabanSiswa === null || jawabanSiswa === undefined) {
    return false;
  }
  const j = String(jawabanSiswa).trim().toLowerCase();
  const k = String(soal.kunci ?? '').trim().toLowerCase();
  return j !== '' && j === k;
}

export function hitungPoinJawaban(benar, sisaDetik, totalDurasi) {
  if (!benar) return 0;
  const durasiAman = Math.max(1, Number(totalDurasi) || 30);
  const sisaAman = Math.max(0, Math.min(durasiAman, Number(sisaDetik) || 0));
  const bonusKecepatan = Math.round((sisaAman / durasiAman) * 50);
  return 100 + bonusKecepatan;
}

export function hitungPeringkatDiKelas(daftarSiswa, namaSiswa, poinSekarang) {
  const namaKecil = namaSiswa.trim().toLowerCase();
  const lainnya = daftarSiswa.filter(
    (s) => s.nama.trim().toLowerCase() !== namaKecil
  );
  const lebihTinggi = lainnya.filter((s) => s.poin > poinSekarang).length;
  return {
    peringkat: lebihTinggi + 1,
    totalPeserta: lainnya.length + 1,
  };
}
