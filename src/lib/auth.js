export const AKUN_GURU_TERDAFTAR = [
  {
    email: 'uli@unuha.ac.id',
    sandi: 'dosen123',
    profil: {
      nama: 'Uli Rizki, M.Kom',
      inisial: 'UR',
      mapel: 'Informatika',
      sekolah: 'Universitas Nurul Huda',
    },
  },
];

export const KODE_PAIRING_VALID = ['K7Q-29D', 'M4P-81R', 'B9T-53L', 'N2X-64W'];

export function validasiLoginGuru(emailInput, sandiInput) {
  const email = String(emailInput ?? '').trim().toLowerCase();
  const sandi = String(sandiInput ?? '');

  if (!email) {
    return { ok: false, error: 'Email guru wajib diisi.' };
  }
  if (!email.includes('@') || !email.includes('.')) {
    return { ok: false, error: 'Format email guru tidak valid.' };
  }
  if (sandi.trim().length < 6) {
    return { ok: false, error: 'Kata sandi minimal 6 karakter.' };
  }

  const akun = AKUN_GURU_TERDAFTAR.find(
    (item) => item.email === email && item.sandi === sandi
  );

  if (!akun) {
    return {
      ok: false,
      error: 'Email atau kata sandi tidak sesuai. Periksa kembali akun guru Anda.',
    };
  }

  return { ok: true, akun };
}

export function validasiKodePairing(kodeInput) {
  const kode = String(kodeInput ?? '').trim().toUpperCase();
  if (!kode) {
    return { ok: false, error: 'Masukkan kode pairing 6 karakter yang tampil di layar.' };
  }
  if (!KODE_PAIRING_VALID.includes(kode)) {
    return { ok: false, error: 'Kode pairing tidak valid atau sudah kedaluwarsa.' };
  }
  return {
    ok: true,
    akun: AKUN_GURU_TERDAFTAR[0],
    kode,
  };
}

export function validasiLoginSiswa(daftarKelas, nisInput, pinInput) {
  const nis = String(nisInput ?? '').trim();
  const pin = String(pinInput ?? '').trim();

  if (!nis) {
    return { ok: false, error: 'NIM / NIS siswa wajib diisi.' };
  }
  if (pin.length < 4) {
    return { ok: false, error: 'PIN siswa minimal 4 karakter.' };
  }

  for (const kelas of daftarKelas ?? []) {
    const cocok = (kelas.siswa ?? []).find(
      (s) =>
        String(s.nis ?? '').trim() === nis &&
        String(s.pin ?? '').trim() === pin
    );
    if (cocok) {
      return {
        ok: true,
        siswa: {
          id: cocok.id,
          nama: cocok.nama,
          nis: cocok.nis,
          kelas: kelas.nama,
          wali: kelas.wali,
          poin: cocok.poin,
          akurasi: cocok.akurasi,
        },
      };
    }
  }

  return {
    ok: false,
    error: 'NIM / NIS atau PIN tidak sesuai. Hubungi dosen/guru kelas untuk kartu akses Anda.',
  };
}

export function cariSiswaTerdaftar(daftarKelas, nisInput) {
  const nis = String(nisInput ?? '').trim();
  if (!nis) return null;

  for (const kelas of daftarKelas ?? []) {
    const cocok = (kelas.siswa ?? []).find(
      (s) => String(s.nis ?? '').trim() === nis
    );
    if (cocok) {
      return {
        id: cocok.id,
        nama: cocok.nama,
        nis: cocok.nis,
        kelas: kelas.nama,
        wali: kelas.wali,
        poin: cocok.poin,
        akurasi: cocok.akurasi,
      };
    }
  }

  return null;
}
