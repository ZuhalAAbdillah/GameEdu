export function buatKodeRoom(nomorUrut) {
  const angka = 100000 + ((nomorUrut * 17389) % 899999);
  const teks = String(angka);
  return `${teks.slice(0, 3)} ${teks.slice(3)}`;
}

export function tambahSesi(daftar, dataSesi, id) {
  const sesiBaru = {
    id,
    kodeRoom: dataSesi.kodeRoom ?? buatKodeRoom(id),
    templateId: dataSesi.templateId,
    templateNama: dataSesi.templateNama,
    kodeTemplate: dataSesi.kodeTemplate,
    kelas: dataSesi.kelas,
    bab: dataSesi.bab,
    jumlahSoal: dataSesi.jumlahSoal,
    mode: dataSesi.mode,
    status: 'Siap dimainkan',
    peserta: 0,
    akurasiRata: 0,
    tanggal: 'Baru saja',
  };
  return [sesiBaru, ...daftar];
}

export function ubahStatusSesi(daftar, id, statusBaru) {
  return daftar.map((item) => {
    if (item.id !== id) return item;
    const pesertaBaru =
      statusBaru === 'Berlangsung' && item.peserta === 0 ? 2 : item.peserta;
    const akurasiBaru =
      statusBaru === 'Selesai' && item.akurasiRata === 0 ? 80 : item.akurasiRata;
    return {
      ...item,
      status: statusBaru,
      peserta: pesertaBaru,
      akurasiRata: akurasiBaru,
    };
  });
}

export function hapusSesi(daftar, id) {
  return daftar.filter((item) => item.id !== id);
}
