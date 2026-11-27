const LEVEL_HOTS = ['C4', 'C5', 'C6'];

export function tambahSoal(daftar, dataSoal, id) {
  const soalBaru = {
    ...dataSoal,
    id,
    sudahDireview: dataSoal.sudahDireview ?? false,
  };
  return [soalBaru, ...daftar];
}

export function ubahSoal(daftar, id, dataBaru) {
  return daftar.map((item) =>
    item.id === id ? { ...item, ...dataBaru, id } : item
  );
}

export function hapusSoal(daftar, id) {
  return daftar.filter((item) => item.id !== id);
}

export function ubahStatusReview(daftar, id) {
  return daftar.map((item) =>
    item.id === id ? { ...item, sudahDireview: !item.sudahDireview } : item
  );
}

export function saringSoal(daftar, kataKunci = '', filterBloom = 'semua') {
  const kunci = kataKunci.trim().toLowerCase();

  return daftar.filter((item) => {
    const cocokBloom = filterBloom === 'semua' || item.bloom === filterBloom;
    const cocokTeks =
      kunci === '' ||
      item.teks.toLowerCase().includes(kunci) ||
      item.tipe.toLowerCase().includes(kunci) ||
      item.bab.toLowerCase().includes(kunci);

    return cocokBloom && cocokTeks;
  });
}

export function saringSoalLengkap(
  daftar,
  {
    kataKunci = '',
    bab = 'semua',
    tipe = 'semua',
    bloom = 'semua',
    statusReview = 'semua',
  } = {}
) {
  const kunci = kataKunci.trim().toLowerCase();

  return daftar.filter((item) => {
    const cocokTeks =
      kunci === '' ||
      item.teks.toLowerCase().includes(kunci) ||
      item.bab.toLowerCase().includes(kunci) ||
      item.tipe.toLowerCase().includes(kunci) ||
      (item.pembahasan ?? '').toLowerCase().includes(kunci);
    const cocokBab = bab === 'semua' || item.bab === bab;
    const cocokTipe = tipe === 'semua' || item.tipe === tipe;
    const cocokBloom = bloom === 'semua' || item.bloom === bloom;
    const cocokReview =
      statusReview === 'semua' ||
      (statusReview === 'sudah' && item.sudahDireview) ||
      (statusReview === 'belum' && !item.sudahDireview);

    return cocokTeks && cocokBab && cocokTipe && cocokBloom && cocokReview;
  });
}

export function hitungStatistik(daftar) {
  const total = daftar.length;
  const direview = daftar.filter((item) => item.sudahDireview).length;
  const jumlahHots = daftar.filter((item) => LEVEL_HOTS.includes(item.bloom)).length;

  const persenDireview = total === 0 ? 0 : Math.round((direview / total) * 100);
  const persenHots = total === 0 ? 0 : Math.round((jumlahHots / total) * 100);

  return {
    total,
    direview,
    persenDireview,
    jumlahHots,
    persenHots,
  };
}
