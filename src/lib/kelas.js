export function buatPinBawaan(nis) {
  const digit = String(nis ?? '').replace(/\D/g, '');
  const ekor = (digit.slice(-3) || '100').padStart(3, '0');
  return `${ekor}245`;
}

export function lengkapiPinSiswa(daftarKelas) {
  if (!Array.isArray(daftarKelas)) return [];
  return daftarKelas.map((k) => ({
    ...k,
    siswa: Array.isArray(k.siswa)
      ? k.siswa.map((s) =>
        s.pin && String(s.pin).trim() !== ''
          ? s
          : { ...s, pin: buatPinBawaan(s.nis) }
      )
      : [],
  }));
}

export function tambahKelas(daftarKelas, dataKelas, id) {
  const kelasBaru = {
    id,
    nama: dataKelas.nama,
    tingkat: dataKelas.tingkat,
    wali: dataKelas.wali,
    siswa: [],
  };
  return [...daftarKelas, kelasBaru];
}

export function hapusKelas(daftarKelas, idKelas) {
  return daftarKelas.filter((k) => k.id !== idKelas);
}

export function tambahSiswa(daftarKelas, idKelas, dataSiswa, idSiswa) {
  const nisBersih = String(dataSiswa.nis ?? '').trim();
  const pinBersih = String(dataSiswa.pin ?? '').trim() || buatPinBawaan(nisBersih);

  return daftarKelas.map((k) => {
    if (k.id !== idKelas) return k;
    const siswaBaru = {
      id: idSiswa,
      nama: dataSiswa.nama,
      nis: nisBersih,
      pin: pinBersih,
      poin: 0,
      akurasi: 0,
    };
    return { ...k, siswa: [...k.siswa, siswaBaru] };
  });
}

export function hapusSiswa(daftarKelas, idKelas, idSiswa) {
  return daftarKelas.map((k) => {
    if (k.id !== idKelas) return k;
    return {
      ...k,
      siswa: k.siswa.filter((s) => s.id !== idSiswa),
    };
  });
}

export function catatHasilSiswa(
  daftarKelas,
  namaKelas,
  namaSiswa,
  tambahanPoin,
  akurasiBaru,
  idSiswaBaru
) {
  const namaCari = namaSiswa.trim().toLowerCase();

  return daftarKelas.map((k) => {
    if (k.nama !== namaKelas) return k;
    const ada = k.siswa.some(
      (s) => s.nama.trim().toLowerCase() === namaCari
    );
    if (ada) {
      return {
        ...k,
        siswa: k.siswa.map((s) =>
          s.nama.trim().toLowerCase() === namaCari
            ? { ...s, poin: s.poin + tambahanPoin, akurasi: akurasiBaru }
            : s
        ),
      };
    }
    return {
      ...k,
      siswa: [
        ...k.siswa,
        {
          id: idSiswaBaru,
          nama: namaSiswa.trim(),
          nis: `24${String(idSiswaBaru).slice(-4)}`,
          pin: buatPinBawaan(String(idSiswaBaru)),
          poin: tambahanPoin,
          akurasi: akurasiBaru,
        },
      ],
    };
  });
}

export function hitungDistribusiBloom(daftarSoal) {
  const level = ['C1', 'C2', 'C3', 'C4', 'C5'];
  const total = daftarSoal.length;

  return level.map((kode) => {
    const jumlah = daftarSoal.filter((s) => s.bloom === kode).length;
    const persen = total === 0 ? 0 : Math.round((jumlah / total) * 100);
    return { kode, jumlah, persen };
  });
}

export function hitungRingkasanLaporan(daftarKelas, daftarSesi, filterKelas = 'semua') {
  const kelasTersaring =
    filterKelas === 'semua'
      ? daftarKelas
      : daftarKelas.filter((k) => k.nama === filterKelas);

  const sesiTersaring =
    filterKelas === 'semua'
      ? daftarSesi
      : daftarSesi.filter((s) => s.kelas === filterKelas);

  const semuaSiswa = kelasTersaring.flatMap((k) =>
    k.siswa.map((s) => ({ ...s, namaKelas: k.nama }))
  );

  const peringkatSiswa = [...semuaSiswa].sort((a, b) => b.poin - a.poin);

  const sesiSelesai = sesiTersaring.filter((s) => s.status === 'Selesai').length;
  const totalAkurasi = semuaSiswa.reduce((acc, s) => acc + s.akurasi, 0);
  const rataAkurasi =
    semuaSiswa.length === 0 ? 0 : Math.round(totalAkurasi / semuaSiswa.length);

  return {
    totalSiswa: semuaSiswa.length,
    totalSesi: sesiTersaring.length,
    sesiSelesai,
    rataAkurasi,
    sesiTersaring,
    peringkatSiswa,
  };
}
