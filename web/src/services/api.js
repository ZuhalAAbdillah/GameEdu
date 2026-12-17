import {
  dummyGuru,
  dummyKodePairing,
  dummySmartboard,
  dummyKelas,
  dummySiswa,
  dummyKuis,
  dummySoal,
  dummySesi,
  dummyJawaban,
} from '../data/dummy.js';

export function tentukanUrlApi() {
  const envUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  if (typeof window === 'undefined') return envUrl;
  try {
    const parsed = new URL(envUrl);
    const hostEnv = parsed.hostname;
    const hostBrowser = window.location.hostname;
    const envLokal = hostEnv === 'localhost' || hostEnv === '127.0.0.1';
    const browserLokal = hostBrowser === 'localhost' || hostBrowser === '127.0.0.1';
    if (envLokal && !browserLokal && hostBrowser) {
      parsed.hostname = hostBrowser;
      return parsed.origin;
    }
    return parsed.origin;
  } catch {
    return envUrl;
  }
}

const BASE = tentukanUrlApi();
export const PAKAI_DUMMY = import.meta.env.VITE_PAKAI_DUMMY === 'true';

const KUNCI = {
  token: 'dolan_token_v1',
  guru: 'dolan_guru_v1',
  tema: 'dolan_tema_v1',
  smartboard: 'dolan_smartboard_v1',
  kuis: 'dolan_kuis_v1',
  soal: 'dolan_soal_v1',
  kelas: 'dolan_kelas_v1',
  siswa: 'dolan_siswa_v1',
  sesi: 'dolan_sesi_v1',
  tokenSiswa: 'dolan_token_siswa_v1',
  profilSiswa: 'dolan_profil_siswa_v1',
  latihanDummy: 'dolan_latihan_dummy_v1',
  roomAktifSiswa: 'dolan_room_siswa_v1',
};

function muat(kunci, bawaan) {
  try {
    const teks = localStorage.getItem(kunci);
    return teks ? JSON.parse(teks) : bawaan;
  } catch {
    return bawaan;
  }
}

function simpan(kunci, nilai) {
  try {
    localStorage.setItem(kunci, JSON.stringify(nilai));
  } catch {
    // abaikan jika penyimpanan penuh
  }
}

function idBaru(daftar, minimal = 1) {
  const maks = daftar.reduce((acc, item) => Math.max(acc, Number(item.id) || 0), 0);
  return Math.max(maks + 1, minimal);
}

function buatKodeRoom(seed) {
  return String(100000 + ((seed * 17389) % 899999));
}

function buatKodeGabung(seed) {
  const huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const a = huruf[(seed * 7) % huruf.length];
  const b = huruf[(seed * 13 + 3) % huruf.length];
  const c = huruf[(seed * 19 + 5) % huruf.length];
  return `KLS-${a}${b}${c}`;
}

async function panggil(url, opsi = {}) {
  const token = localStorage.getItem(KUNCI.token);
  let res;
  try {
    res = await fetch(`${BASE}/api${url}`, {
      ...opsi,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(opsi.headers ?? {}),
      },
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server API. Pastikan backend (port 3000) aktif.');
  }
  const teks = await res.text();
  let json = {};
  try {
    json = teks ? JSON.parse(teks) : {};
  } catch {
    json = {};
  }
  if (res.status === 401 && !url.startsWith('/auth/')) {
    localStorage.removeItem(KUNCI.token);
  }
  if (!res.ok) throw new Error(json.pesan || `Permintaan gagal (${res.status})`);
  return json.data;
}

// --- Autentikasi & Profil Guru ---

export function ambilSesiGuru() {
  const token = localStorage.getItem(KUNCI.token);
  if (!token) return null;
  return muat(KUNCI.guru, dummyGuru);
}

export function keluarGuru() {
  localStorage.removeItem(KUNCI.token);
}

export async function loginGuru(email, sandi) {
  if (!PAKAI_DUMMY) {
    const data = await panggil('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password: sandi }),
    });
    localStorage.setItem(KUNCI.token, data.token);
    simpan(KUNCI.guru, data.guru);
    return data.guru;
  }

  const emailBersih = String(email ?? '').trim().toLowerCase();
  if (!emailBersih || !emailBersih.includes('@')) {
    throw new Error('Format email guru tidak valid.');
  }
  if (String(sandi ?? '').trim().length < 6) {
    throw new Error('Kata sandi minimal 6 karakter.');
  }
  const guru = muat(KUNCI.guru, dummyGuru);
  if (emailBersih !== guru.email.toLowerCase() || sandi !== dummyGuru.sandi) {
    throw new Error('Email atau kata sandi tidak sesuai.');
  }
  localStorage.setItem(KUNCI.token, 'dummy-jwt-guru');
  simpan(KUNCI.guru, guru);
  return guru;
}

export async function ambilPairingAktif() {
  if (!PAKAI_DUMMY) {
    return panggil('/auth/pairing-aktif');
  }
  const list = muat(KUNCI.smartboard, dummySmartboard);
  return list[0] ?? { id: 1, nama: 'Smartboard Lab Informatika 1', kodePairing: dummyKodePairing[0] };
}

export async function pairingSmartboard(kodePairing) {
  if (!PAKAI_DUMMY) {
    const data = await panggil('/auth/pairing', {
      method: 'POST',
      body: JSON.stringify({ kodePairing }),
    });
    localStorage.setItem(KUNCI.token, data.token);
    if (data.guru) simpan(KUNCI.guru, data.guru);
    return data;
  }

  const kode = String(kodePairing ?? '').trim().toUpperCase();
  if (!dummyKodePairing.includes(kode)) {
    throw new Error('Kode pairing tidak valid atau sudah kedaluwarsa.');
  }
  const guru = muat(KUNCI.guru, dummyGuru);
  localStorage.setItem(KUNCI.token, 'dummy-jwt-arena');
  simpan(KUNCI.guru, guru);
  return { token: 'dummy-jwt-arena', guru, kode };
}

export async function simpanProfilGuru(profilBaru) {
  if (!PAKAI_DUMMY) {
    const tersimpan = await panggil('/auth/profil', {
      method: 'PUT',
      body: JSON.stringify(profilBaru),
    });
    simpan(KUNCI.guru, tersimpan);
    return tersimpan;
  }
  const lama = muat(KUNCI.guru, dummyGuru);
  const gabungan = { ...lama, ...profilBaru };
  simpan(KUNCI.guru, gabungan);
  return gabungan;
}

export async function ambilDaftarSmartboard() {
  if (!PAKAI_DUMMY) {
    const daftar = await panggil('/auth/smartboard');
    simpan(KUNCI.smartboard, daftar);
    return daftar;
  }
  return muat(KUNCI.smartboard, dummySmartboard);
}

export async function tambahSmartboard(nama) {
  if (!PAKAI_DUMMY) {
    const baru = await panggil('/auth/smartboard', {
      method: 'POST',
      body: JSON.stringify({ nama }),
    });
    return baru;
  }
  const daftar = muat(KUNCI.smartboard, dummySmartboard);
  const id = idBaru(daftar, 2);
  const huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const acak = (n) =>
    Array.from({ length: n }, () => huruf[Math.floor(Math.random() * huruf.length)]).join('');
  const baru = {
    id,
    guruId: 1,
    nama: String(nama ?? '').trim() || `Smartboard Ruang ${id}`,
    kodePairing: `${acak(3)}-${acak(3)}`,
    terakhirAktif: 'Baru saja',
  };
  simpan(KUNCI.smartboard, [baru, ...daftar]);
  return baru;
}

export async function hapusSmartboard(id) {
  if (!PAKAI_DUMMY) {
    return panggil(`/auth/smartboard/${id}`, { method: 'DELETE' });
  }
  const sisa = muat(KUNCI.smartboard, dummySmartboard).filter(
    (s) => s.id !== Number(id)
  );
  simpan(KUNCI.smartboard, sisa);
  return true;
}

export function ambilTemaId() {
  return muat(KUNCI.tema, 'biru');
}

export function simpanTemaId(temaId) {
  simpan(KUNCI.tema, temaId);
}

// --- Kuis & Soal ---

export async function ambilDaftarKuis() {
  if (!PAKAI_DUMMY) return panggil('/kuis');
  const kuis = muat(KUNCI.kuis, dummyKuis);
  const soal = muat(KUNCI.soal, dummySoal);
  return kuis.map((k) => ({
    ...k,
    soal: soal.filter((s) => s.kuisId === k.id),
  }));
}

export async function buatKuis(dataKuis) {
  if (!PAKAI_DUMMY) {
    return panggil('/kuis', { method: 'POST', body: JSON.stringify(dataKuis) });
  }
  const daftar = muat(KUNCI.kuis, dummyKuis);
  const baru = {
    id: idBaru(daftar, 4),
    guruId: 1,
    judul: dataKuis.judul.trim(),
    mapel: dataKuis.mapel || 'Informatika',
    bab: dataKuis.bab.trim() || 'Bab Baru',
    kelasSasaran: dataKuis.kelasSasaran || 'IF-2024',
    status: dataKuis.status || 'draf',
  };
  simpan(KUNCI.kuis, [baru, ...daftar]);
  return baru;
}

export async function ubahKuis(id, perubahan) {
  if (!PAKAI_DUMMY) {
    return panggil(`/kuis/${id}`, { method: 'PUT', body: JSON.stringify(perubahan) });
  }
  const daftar = muat(KUNCI.kuis, dummyKuis);
  const hasil = daftar.map((k) => (k.id === Number(id) ? { ...k, ...perubahan } : k));
  simpan(KUNCI.kuis, hasil);
  return hasil.find((k) => k.id === Number(id));
}

export async function hapusKuis(id) {
  if (!PAKAI_DUMMY) {
    return panggil(`/kuis/${id}`, { method: 'DELETE' });
  }
  const idNum = Number(id);
  const kuis = muat(KUNCI.kuis, dummyKuis).filter((k) => k.id !== idNum);
  const soal = muat(KUNCI.soal, dummySoal).filter((s) => s.kuisId !== idNum);
  simpan(KUNCI.kuis, kuis);
  simpan(KUNCI.soal, soal);
  return true;
}

export async function ambilSemuaSoal() {
  if (!PAKAI_DUMMY) {
    const daftar = await ambilDaftarKuis();
    return daftar.flatMap((k) => k.soal ?? []);
  }
  return muat(KUNCI.soal, dummySoal);
}

export async function ambilSoalById(id) {
  const semua = await ambilSemuaSoal();
  return semua.find((s) => s.id === Number(id)) ?? null;
}

export async function simpanSoal(dataSoal) {
  if (!PAKAI_DUMMY) {
    return panggil('/soal', { method: 'POST', body: JSON.stringify(dataSoal) });
  }
  const semua = muat(KUNCI.soal, dummySoal);
  const baru = {
    ...dataSoal,
    id: idBaru(semua, 9),
    kuisId: Number(dataSoal.kuisId),
    durasiDetik: Number(dataSoal.durasiDetik) || 30,
  };
  simpan(KUNCI.soal, [baru, ...semua]);
  return baru;
}

export async function ubahSoal(id, dataSoal) {
  if (!PAKAI_DUMMY) {
    return panggil(`/soal/${id}`, { method: 'PUT', body: JSON.stringify(dataSoal) });
  }
  const idNum = Number(id);
  const semua = muat(KUNCI.soal, dummySoal);
  const hasil = semua.map((s) =>
    s.id === idNum
      ? {
          ...s,
          ...dataSoal,
          id: idNum,
          kuisId: Number(dataSoal.kuisId ?? s.kuisId),
          durasiDetik: Number(dataSoal.durasiDetik ?? s.durasiDetik) || 30,
        }
      : s
  );
  simpan(KUNCI.soal, hasil);
  return hasil.find((s) => s.id === idNum);
}

export async function hapusSoal(id) {
  if (!PAKAI_DUMMY) {
    return panggil(`/soal/${id}`, { method: 'DELETE' });
  }
  const semua = muat(KUNCI.soal, dummySoal).filter((s) => s.id !== Number(id));
  simpan(KUNCI.soal, semua);
  return true;
}

// --- Kelas & Siswa ---

export async function ambilDaftarKelas() {
  if (!PAKAI_DUMMY) return panggil('/kelas');
  const kelas = muat(KUNCI.kelas, dummyKelas);
  const siswa = muat(KUNCI.siswa, dummySiswa);
  return kelas.map((k) => ({
    ...k,
    siswa: siswa.filter((s) => s.kelasId === k.id),
  }));
}

export async function buatKelas(dataKelas) {
  if (!PAKAI_DUMMY) {
    return panggil('/kelas', { method: 'POST', body: JSON.stringify(dataKelas) });
  }
  const daftar = muat(KUNCI.kelas, dummyKelas);
  const id = idBaru(daftar, 2);
  const baru = {
    id,
    guruId: 1,
    nama: dataKelas.nama.trim(),
    tahunAjaran: dataKelas.tahunAjaran?.trim() || '2025/2026',
    kodeGabung: buatKodeGabung(id),
  };
  simpan(KUNCI.kelas, [...daftar, baru]);
  return baru;
}

export async function ubahKelas(id, dataKelas) {
  if (!PAKAI_DUMMY) {
    return panggil(`/kelas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dataKelas),
    });
  }
  const idNum = Number(id);
  const daftar = muat(KUNCI.kelas, dummyKelas).map((k) =>
    k.id === idNum ? { ...k, ...dataKelas } : k
  );
  simpan(KUNCI.kelas, daftar);
  return daftar.find((k) => k.id === idNum);
}

export async function hapusKelas(id) {
  if (!PAKAI_DUMMY) {
    return panggil(`/kelas/${id}`, { method: 'DELETE' });
  }
  const idNum = Number(id);
  simpan(KUNCI.kelas, muat(KUNCI.kelas, dummyKelas).filter((k) => k.id !== idNum));
  simpan(KUNCI.siswa, muat(KUNCI.siswa, dummySiswa).filter((s) => s.kelasId !== idNum));
  return true;
}

export async function tambahSiswa(kelasId, dataSiswa) {
  if (!PAKAI_DUMMY) {
    return panggil(`/kelas/${kelasId}/siswa`, {
      method: 'POST',
      body: JSON.stringify(dataSiswa),
    });
  }
  const daftar = muat(KUNCI.siswa, dummySiswa);
  const nisBersih = String(dataSiswa.nis ?? '').trim();
  if (daftar.some((s) => s.nis === nisBersih)) {
    throw new Error(`NIM / NIS ${nisBersih} sudah terdaftar.`);
  }
  const baru = {
    id: idBaru(daftar, 103),
    kelasId: Number(kelasId),
    nama: dataSiswa.nama.trim(),
    nis: nisBersih,
    timDefault: dataSiswa.timDefault || 'A',
    poin: 0,
    akurasi: 0,
    loginTerakhir: 'Belum masuk',
  };
  simpan(KUNCI.siswa, [...daftar, baru]);
  return baru;
}

export async function ubahSiswa(siswaId, dataSiswa) {
  if (!PAKAI_DUMMY) {
    return panggil(`/siswa/${siswaId}`, {
      method: 'PUT',
      body: JSON.stringify(dataSiswa),
    });
  }
  const idNum = Number(siswaId);
  const daftar = muat(KUNCI.siswa, dummySiswa).map((s) =>
    s.id === idNum ? { ...s, ...dataSiswa } : s
  );
  simpan(KUNCI.siswa, daftar);
  return daftar.find((s) => s.id === idNum);
}

export async function hapusSiswa(siswaId) {
  if (!PAKAI_DUMMY) {
    return panggil(`/siswa/${siswaId}`, { method: 'DELETE' });
  }
  simpan(KUNCI.siswa, muat(KUNCI.siswa, dummySiswa).filter((s) => s.id !== Number(siswaId)));
  return true;
}

// --- Sesi Game ---

export async function ambilDaftarSesi(status = 'semua') {
  if (!PAKAI_DUMMY) {
    const query = status === 'semua' ? '' : `?status=${encodeURIComponent(status)}`;
    return panggil(`/sesi${query}`);
  }
  const sesi = muat(KUNCI.sesi, dummySesi);
  const kuis = muat(KUNCI.kuis, dummyKuis);
  const kelas = muat(KUNCI.kelas, dummyKelas);
  const lengkap = sesi.map((s) => ({
    ...s,
    kuisJudul: kuis.find((k) => k.id === s.kuisId)?.judul ?? 'Kuis Informatika',
    kuisBab: kuis.find((k) => k.id === s.kuisId)?.bab ?? '-',
    kelasNama: kelas.find((k) => k.id === s.kelasId)?.nama ?? 'Informatika 2024',
  }));
  return status === 'semua' ? lengkap : lengkap.filter((s) => s.status === status);
}

export async function buatSesi(dataSesi) {
  if (!PAKAI_DUMMY) {
    return panggil('/sesi', { method: 'POST', body: JSON.stringify(dataSesi) });
  }
  const daftar = muat(KUNCI.sesi, dummySesi);
  const id = idBaru(daftar, 4);
  const baru = {
    id,
    guruId: 1,
    kuisId: Number(dataSesi.kuisId),
    kelasId: Number(dataSesi.kelasId),
    nama: dataSesi.nama.trim(),
    template: dataSesi.template || 'speed_clash',
    mode: dataSesi.mode || 'latihan',
    kodeRoom: buatKodeRoom(id),
    status: dataSesi.status || 'terjadwal',
    jadwal: dataSesi.jadwal || 'Baru saja',
    peserta: 0,
  };
  simpan(KUNCI.sesi, [baru, ...daftar]);
  return baru;
}

export async function ubahSesi(id, dataSesi) {
  if (!PAKAI_DUMMY) {
    return panggil(`/sesi/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dataSesi),
    });
  }
  const idNum = Number(id);
  const daftar = muat(KUNCI.sesi, dummySesi).map((s) =>
    s.id === idNum
      ? {
          ...s,
          ...dataSesi,
          kuisId: Number(dataSesi.kuisId ?? s.kuisId),
          kelasId: Number(dataSesi.kelasId ?? s.kelasId),
        }
      : s
  );
  simpan(KUNCI.sesi, daftar);
  return daftar.find((s) => s.id === idNum);
}

export async function ubahStatusSesi(id, statusBaru) {
  if (!PAKAI_DUMMY) {
    return panggil(`/sesi/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: statusBaru }),
    });
  }
  const idNum = Number(id);
  const daftar = muat(KUNCI.sesi, dummySesi).map((s) =>
    s.id === idNum
      ? {
          ...s,
          status: statusBaru,
          peserta: statusBaru === 'berlangsung' && s.peserta === 0 ? 2 : s.peserta,
        }
      : s
  );
  simpan(KUNCI.sesi, daftar);
  return daftar.find((s) => s.id === idNum);
}

export async function hapusSesi(id) {
  if (!PAKAI_DUMMY) {
    return panggil(`/sesi/${id}`, { method: 'DELETE' });
  }
  simpan(KUNCI.sesi, muat(KUNCI.sesi, dummySesi).filter((s) => s.id !== Number(id)));
  return true;
}

export async function ambilPapanSawah(sesiId) {
  if (!PAKAI_DUMMY) {
    return panggil(`/sesi/${sesiId}/papan`);
  }
  return muat(`dolan_papan_${sesiId}`, null);
}

export async function simpanPetakSawah(sesiId, payload) {
  if (!PAKAI_DUMMY) {
    return panggil(`/sesi/${sesiId}/papan`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }
  if (payload.reset) {
    localStorage.removeItem(`dolan_papan_${sesiId}`);
    return null;
  }
  const lama = muat(`dolan_papan_${sesiId}`, {}) || {};
  const baru = {
    ...lama,
    [`${payload.baris}-${payload.kolom}`]: payload.timPemilik,
  };
  simpan(`dolan_papan_${sesiId}`, baru);
  return baru;
}

function nilaiPetakDummy(r, c) {
  if (r === 2 && c === 2) return 500;
  if (r >= 1 && r <= 3 && c >= 1 && c <= 3) return 300;
  if (r === 2 || c === 2) return 200;
  return 100;
}

function muatStateDummy(sesiId) {
  const sesi = muat(KUNCI.sesi, dummySesi).find((s) => s.id === Number(sesiId));
  const soalSemua = muat(KUNCI.soal, dummySoal);
  const soalSesi = soalSemua.filter((s) => s.kuisId === sesi?.kuisId);
  const daftar = soalSesi.length > 0 ? soalSesi : soalSemua;
  const template = sesi?.template || 'speed_clash';
  const kunci = `dolan_state_${sesiId}`;
  const tersimpan = muat(kunci, null);
  if (tersimpan && tersimpan.template === template) {
    return { sesi, daftar, state: tersimpan, kunci };
  }
  const awal =
    template === 'rebut_sawah'
      ? {
          sesiId: Number(sesiId),
          template,
          fase: sesi?.status === 'selesai' ? 'selesai' : 'pilih_petak',
          timAktif: ['A', 'B'],
          timGiliran: 'A',
          ronde: 1,
          totalRonde: 12,
          petakTerpilih: null,
          suaraPerHuruf: { A: 0, B: 0, C: 0, D: 0 },
          totalSuara: 0,
          durasiDetik: 35,
          sisaDetik: 35,
          hasilTerakhir: null,
          versi: 1,
        }
      : {
          sesiId: Number(sesiId),
          template,
          fase: sesi?.status === 'selesai' ? 'selesai' : 'menunggu',
          indeksSoal: 0,
          totalSoal: daftar.length,
          soalAktifId: daftar[0]?.id ?? null,
          durasiDetik: Number(daftar[0]?.durasiDetik) || 30,
          sisaDetik: Number(daftar[0]?.durasiDetik) || 30,
          jeda: false,
          kunciTerbuka: false,
          versi: 1,
        };
  simpan(kunci, awal);
  return { sesi, daftar, state: awal, kunci };
}

export async function ambilStatusLiveSesi(sesiId) {
  if (!PAKAI_DUMMY) {
    return panggil(`/sesi/${sesiId}/status`);
  }
  const { sesi, state } = muatStateDummy(sesiId);
  const siswa = muat(KUNCI.siswa, dummySiswa);
  const papanObj = muat(`dolan_papan_${sesiId}`, { '0-0': 'A', '0-4': 'B' });
  const papanRows = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      papanRows.push({
        baris: r,
        kolom: c,
        nilai: nilaiPetakDummy(r, c),
        timPemilik: papanObj[`${r}-${c}`] ?? null,
      });
    }
  }
  return {
    sesi,
    state,
    peserta: siswa.map((s) => ({
      id: s.id,
      nama: s.nama,
      nis: s.nis,
      tim: s.timDefault || 'A',
      poin: Number(s.poin) || 0,
      tereliminasi: false,
    })),
    menjawabPerSoal: {},
    distribusiOpsi: {},
    papan: papanRows,
  };
}

export async function tambahPoinPesertaSesi(sesiId, siswaId, tambahan = 100) {
  if (!PAKAI_DUMMY) {
    return panggil(`/sesi/${sesiId}/poin`, {
      method: 'POST',
      body: JSON.stringify({ siswaId, tambahan }),
    });
  }
  const siswa = muat(KUNCI.siswa, dummySiswa).map((s) =>
    s.id === Number(siswaId) ? { ...s, poin: (Number(s.poin) || 0) + Number(tambahan) } : s
  );
  simpan(KUNCI.siswa, siswa);
  return ambilStatusLiveSesi(sesiId);
}

export async function kirimAksiHostSesi(sesiId, payload) {
  if (!PAKAI_DUMMY) {
    return panggil(`/sesi/${sesiId}/aksi`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
  const { daftar, state, kunci } = muatStateDummy(sesiId);
  const aksi = payload?.aksi;
  const st = { ...state, versi: (state.versi || 1) + 1 };
  if (st.template === 'rebut_sawah') {
    if (aksi === 'ganti_giliran') {
      st.timGiliran = st.timGiliran === 'A' ? 'B' : 'A';
      st.petakTerpilih = null;
      st.fase = 'pilih_petak';
    } else if (aksi === 'selesai') {
      st.fase = 'selesai';
    } else if (aksi === 'ulang') {
      localStorage.removeItem(`dolan_papan_${sesiId}`);
      localStorage.removeItem(kunci);
      return ambilStatusLiveSesi(sesiId);
    }
  } else {
    if (aksi === 'mulai') {
      st.fase = 'soal';
      st.indeksSoal = 0;
      st.soalAktifId = daftar[0]?.id ?? null;
      st.kunciTerbuka = false;
      st.jeda = false;
    } else if (aksi === 'jeda' && st.fase === 'soal') {
      st.jeda = !st.jeda;
    } else if (aksi === 'buka_jawaban') {
      st.kunciTerbuka = !st.kunciTerbuka;
      st.fase = st.kunciTerbuka ? 'kunci' : 'soal';
    } else if (aksi === 'lanjut_soal') {
      if (st.indeksSoal + 1 >= daftar.length) {
        st.fase = 'selesai';
        st.kunciTerbuka = true;
      } else {
        st.indeksSoal += 1;
        st.soalAktifId = daftar[st.indeksSoal]?.id ?? null;
        st.durasiDetik = Number(daftar[st.indeksSoal]?.durasiDetik) || 30;
        st.sisaDetik = st.durasiDetik;
        st.fase = 'soal';
        st.kunciTerbuka = false;
        st.jeda = false;
      }
    } else if (aksi === 'selesai') {
      st.fase = 'selesai';
      st.kunciTerbuka = true;
    } else if (aksi === 'ulang') {
      localStorage.removeItem(kunci);
      return ambilStatusLiveSesi(sesiId);
    }
  }
  simpan(kunci, st);
  return ambilStatusLiveSesi(sesiId);
}

// --- Laporan Kelas (Bloom + Miskonsepsi yakin tapi salah) ---

export async function ambilLaporanKelas(kelasId, { kuisId, periode } = {}) {
  if (!PAKAI_DUMMY) {
    const qs = new URLSearchParams();
    if (kuisId && kuisId !== 'semua') qs.set('kuisId', String(kuisId));
    if (periode && periode !== 'semester') qs.set('periode', periode);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return panggil(`/laporan/kelas/${kelasId}${suffix}`);
  }
  const kelas = muat(KUNCI.kelas, dummyKelas);
  const siswa = muat(KUNCI.siswa, dummySiswa);
  const soalSemua = muat(KUNCI.soal, dummySoal);
  const sesi = muat(KUNCI.sesi, dummySesi);

  const idNum = Number(kelasId);
  const kuisNum = kuisId && kuisId !== 'semua' ? Number(kuisId) : 0;
  const soal = kuisNum ? soalSemua.filter((s) => s.kuisId === kuisNum) : soalSemua;
  const idSoalSet = new Set(soal.map((s) => s.id));

  const siswaKelas = idNum ? siswa.filter((s) => s.kelasId === idNum) : siswa;
  const idSiswaSet = new Set(siswaKelas.map((s) => s.id));
  const jawabanKelas = dummyJawaban.filter(
    (j) => idSiswaSet.has(j.siswaId) && idSoalSet.has(j.soalId)
  );

  const levelBloom = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'];
  const distribusiBloom = levelBloom.map((kode) => {
    const soalLevel = soal.filter((s) => s.bloom === kode);
    const jawabLevel = jawabanKelas.filter((j) =>
      soalLevel.some((s) => s.id === j.soalId)
    );
    const benar = jawabLevel.filter((j) => j.benar).length;
    const persenBenar =
      jawabLevel.length === 0 ? 0 : Math.round((benar / jawabLevel.length) * 100);
    return {
      kode,
      jumlahSoal: soalLevel.length,
      jumlahJawaban: jawabLevel.length,
      persenBenar,
    };
  });

  // Deteksi miskonsepsi & soal sulit (yakin tapi salah atau akurasi < 60%)
  const miskonsepsi = soal
    .map((s) => {
      const jawabSoal = jawabanKelas.filter((j) => j.soalId === s.id);
      if (jawabSoal.length === 0) return null;
      const benar = jawabSoal.filter((j) => j.benar).length;
      const persenBenar = Math.round((benar / jawabSoal.length) * 100);
      const jumlahYakinSalah = jawabSoal.filter(
        (j) => !j.benar && j.yakin === 'yakin'
      ).length;
      if (jumlahYakinSalah === 0 && persenBenar >= 60) return null;
      return { soal: s, persenBenar, jumlahYakinSalah };
    })
    .filter(Boolean);

  const peringkat = [...siswaKelas]
    .map((s) => ({
      ...s,
      aktif: Boolean(s.loginTerakhir && s.loginTerakhir !== 'Belum masuk'),
    }))
    .sort((a, b) => b.poin - a.poin);

  const siswaAktif = peringkat.filter((s) => s.aktif).length;
  const persenPartisipasi =
    peringkat.length === 0 ? 0 : Math.round((siswaAktif / peringkat.length) * 100);

  const sesiTerkait = sesi.filter(
    (s) => (!idNum || s.kelasId === idNum) && (!kuisNum || s.kuisId === kuisNum)
  );
  const rataAkurasi =
    siswaKelas.length === 0
      ? 0
      : Math.round(
          siswaKelas.reduce((acc, s) => acc + s.akurasi, 0) / siswaKelas.length
        );

  return {
    daftarKelas: kelas,
    totalSiswa: siswaKelas.length,
    siswaAktif,
    persenPartisipasi,
    totalSesi: sesiTerkait.length,
    sesiSelesai: sesiTerkait.filter((s) => s.status === 'selesai').length,
    rataAkurasi,
    distribusiBloom,
    miskonsepsi,
    peringkat,
    riwayatSesi: sesiTerkait,
  };
}

// --- API Mobile Siswa (/api/mobile/* + Fallback Dummy) ---

async function panggilSiswa(url, opsi = {}) {
  const token = localStorage.getItem(KUNCI.tokenSiswa);
  let res;
  try {
    res = await fetch(`${BASE}/api/mobile${url}`, {
      ...opsi,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(opsi.headers ?? {}),
      },
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server API. Pastikan server aktif di Wi-Fi yang sama.');
  }
  const teks = await res.text();
  let json = {};
  try {
    json = teks ? JSON.parse(teks) : {};
  } catch {
    json = {};
  }
  if (res.status === 401 && !url.startsWith('/masuk')) {
    localStorage.removeItem(KUNCI.tokenSiswa);
    localStorage.removeItem(KUNCI.profilSiswa);
  }
  if (!res.ok) throw new Error(json.pesan || `Permintaan siswa gagal (${res.status})`);
  return json.data;
}

export function ambilSesiSiswa() {
  const token = localStorage.getItem(KUNCI.tokenSiswa);
  if (!token) return null;
  return muat(KUNCI.profilSiswa, null);
}

export function keluarSiswa() {
  localStorage.removeItem(KUNCI.tokenSiswa);
  localStorage.removeItem(KUNCI.profilSiswa);
  localStorage.removeItem(KUNCI.roomAktifSiswa);
}

export function ambilCacheRoomSiswa() {
  return muat(KUNCI.roomAktifSiswa, null);
}

export function simpanCacheRoomSiswa(dataRoom) {
  simpan(KUNCI.roomAktifSiswa, dataRoom);
}

export async function masukSiswa(kodeKelas, nis) {
  const kode = String(kodeKelas ?? '').trim().toUpperCase();
  const nisBersih = String(nis ?? '').trim();
  if (!kode || !nisBersih) {
    throw new Error('Kode kelas dan NIM/NIS wajib diisi.');
  }

  if (!PAKAI_DUMMY) {
    const data = await panggilSiswa('/masuk', {
      method: 'POST',
      body: JSON.stringify({ kodeKelas: kode, nis: nisBersih }),
    });
    const profil = {
      ...data.siswa,
      kodeKelas: data.siswa.kodeKelas || kode,
      kelasNama: data.siswa.kelasNama || data.siswa.kelas || 'Informatika 2024',
      timDefault: data.siswa.timDefault || data.siswa.tim || 'A',
    };
    localStorage.setItem(KUNCI.tokenSiswa, data.token);
    simpan(KUNCI.profilSiswa, profil);
    return profil;
  }

  const daftarKelas = muat(KUNCI.kelas, dummyKelas);
  const daftarSiswa = muat(KUNCI.siswa, dummySiswa);
  const kelas = daftarKelas.find((k) => k.kodeGabung.toUpperCase() === kode);
  if (!kelas) throw new Error('Kode kelas tidak ditemukan.');
  const siswa = daftarSiswa.find(
    (s) => s.kelasId === kelas.id && String(s.nis).trim() === nisBersih
  );
  if (!siswa) throw new Error('NIM/NIS tidak terdaftar di kelas tersebut.');

  const profil = {
    id: siswa.id,
    kelasId: kelas.id,
    kelasNama: kelas.nama,
    kodeKelas: kelas.kodeGabung,
    nama: siswa.nama,
    nis: siswa.nis,
    timDefault: siswa.timDefault || 'A',
  };
  localStorage.setItem(KUNCI.tokenSiswa, `dummy-siswa-${siswa.id}`);
  simpan(KUNCI.profilSiswa, profil);
  return profil;
}

export async function ambilBerandaSiswa() {
  if (!PAKAI_DUMMY) {
    return panggilSiswa('/beranda');
  }
  const profil = ambilSesiSiswa();
  const sesiSemua = muat(KUNCI.sesi, dummySesi);
  const kuisSemua = muat(KUNCI.kuis, dummyKuis);
  const siswaSemua = muat(KUNCI.siswa, dummySiswa);
  const latihanStore = muat(KUNCI.latihanDummy, []);

  const sesiCocok =
    sesiSemua.find(
      (s) =>
        (!profil || s.kelasId === profil.kelasId) &&
        (s.status === 'berlangsung' || s.status === 'terjadwal')
    ) ?? null;

  const kuisSesi = sesiCocok
    ? kuisSemua.find((k) => k.id === sesiCocok.kuisId)
    : null;
  const dataSiswa = siswaSemua.find((s) => s.id === profil?.id) ?? siswaSemua[0];

  return {
    sesiAktif: sesiCocok
      ? {
          id: sesiCocok.id,
          nama: sesiCocok.nama,
          template: sesiCocok.template,
          mode: sesiCocok.mode,
          kode_room: sesiCocok.kodeRoom,
          status: sesiCocok.status,
          kuis_judul: kuisSesi?.judul || sesiCocok.nama,
          nama_guru: muat(KUNCI.guru, dummyGuru).nama,
        }
      : null,
    statistik: {
      totalPoin: Number(dataSiswa?.poin) || 0,
      akurasi: Number(dataSiswa?.akurasi) || 0,
      totalLatihan: latihanStore.length,
    },
    latihanTerakhir: latihanStore.slice(0, 3).map((l) => ({
      id: l.id,
      kuis_id: l.kuisId,
      judul: l.kuisJudul,
      skor: l.skor,
      mulai_at: l.mulaiAt,
      selesai_at: l.selesaiAt,
    })),
  };
}

export async function gabungSesiSiswa(kodeRoom) {
  const digit = String(kodeRoom ?? '').replace(/\D/g, '');
  if (digit.length !== 6) {
    throw new Error('Kode room harus terdiri dari 6 angka.');
  }

  if (!PAKAI_DUMMY) {
    const data = await panggilSiswa('/sesi/gabung', {
      method: 'POST',
      body: JSON.stringify({ kodeRoom: digit }),
    });
    simpanCacheRoomSiswa(data);
    return data;
  }

  const profil = ambilSesiSiswa();
  const sesiSemua = muat(KUNCI.sesi, dummySesi);
  const kuisSemua = muat(KUNCI.kuis, dummyKuis);
  const soalSemua = muat(KUNCI.soal, dummySoal);

  const sesi = sesiSemua.find(
    (s) => String(s.kodeRoom).replace(/\D/g, '') === digit
  );
  if (!sesi) throw new Error('Kode room tidak ditemukan.');
  if (sesi.status === 'selesai') throw new Error('Sesi game ini sudah selesai.');

  const kuis = kuisSemua.find((k) => k.id === sesi.kuisId);
  const soal = soalSemua.filter((s) => s.kuisId === sesi.kuisId);

  const hasil = {
    sesi: {
      id: sesi.id,
      kelas_id: sesi.kelasId,
      kuis_id: sesi.kuisId,
      nama: sesi.nama,
      template: sesi.template,
      mode: sesi.mode,
      kode_room: sesi.kodeRoom,
      status: sesi.status,
      kuis_judul: kuis?.judul || sesi.nama,
    },
    tim: profil?.timDefault || 'A',
    poinSesi: 0,
    soal: (soal.length > 0 ? soal : soalSemua.slice(0, 5)).map((s) => ({
      id: s.id,
      tipe: s.tipe,
      teks: s.teks,
      bloom: s.bloom,
      kesulitan: s.kesulitan,
      durasiDetik: s.durasiDetik,
      opsi:
        s.tipe === 'isian'
          ? []
          : (s.opsi ?? []).map((o, idx) => ({
              id: o.id ?? s.id * 10 + idx + 1,
              huruf: o.huruf,
              teks: o.teks,
            })),
    })),
    papan: [],
  };
  simpanCacheRoomSiswa(hasil);
  return hasil;
}

export async function jawabSesiSiswa(sesiId, payload) {
  if (!PAKAI_DUMMY) {
    return panggilSiswa(`/sesi/${sesiId}/jawab`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
  const soalSemua = muat(KUNCI.soal, dummySoal);
  const soal = soalSemua.find((s) => s.id === Number(payload.soalId));
  if (!soal) throw new Error('Soal tidak ditemukan.');

  let benar = false;
  let kunci = '';
  if (soal.tipe === 'isian') {
    kunci = soal.kunciIsian || '';
    benar =
      String(payload.isian ?? '').trim().toLowerCase() ===
      kunci.trim().toLowerCase();
  } else {
    const opsiDenganId = (soal.opsi ?? []).map((o, idx) => ({
      ...o,
      id: o.id ?? soal.id * 10 + idx + 1,
    }));
    const dipilih = opsiDenganId.find((o) => o.id === Number(payload.opsiId));
    const opsiKunci = opsiDenganId.find((o) => o.isKunci);
    benar = Boolean(dipilih?.isKunci);
    kunci = opsiKunci ? `${opsiKunci.huruf}. ${opsiKunci.teks}` : '';
  }

  const durasiMs = Math.max(1000, (Number(soal.durasiDetik) || 30) * 1000);
  const waktu = Math.max(0, Math.min(durasiMs, Number(payload.waktuMs) || 0));
  const poinTambahan = benar
    ? 100 + Math.round(((durasiMs - waktu) / durasiMs) * 50)
    : 0;
  const cache = ambilCacheRoomSiswa();
  const totalPoinSesi = (Number(cache?.poinSesi) || 0) + poinTambahan;
  if (cache) simpanCacheRoomSiswa({ ...cache, poinSesi: totalPoinSesi });

  return {
    benar,
    poinTambahan,
    totalPoinSesi,
    peringkat: 1,
    kunci,
    pembahasan: soal.pembahasan || '',
  };
}

export async function klaimPetakSawahSiswa(sesiId, payload) {
  if (!PAKAI_DUMMY) {
    return panggilSiswa(`/sesi/${sesiId}/sawah/klaim`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
  const hasil = await jawabSesiSiswa(sesiId, payload);
  const r = Number(payload.baris);
  const c = Number(payload.kolom);
  const nilai =
    r === 2 && c === 2
      ? 500
      : r >= 1 && r <= 3 && c >= 1 && c <= 3
        ? 300
        : r === 2 || c === 2
          ? 200
          : 100;
  const profil = ambilSesiSiswa();
  return {
    benar: hasil.benar,
    tim: profil?.timDefault || 'A',
    nilai: hasil.benar ? nilai : 0,
    kunci: hasil.kunci,
    pembahasan: hasil.pembahasan,
    papan: [],
  };
}

export async function ambilStateSesiSiswa(sesiId) {
  if (!PAKAI_DUMMY) {
    return panggilSiswa(`/sesi/${sesiId}/state`);
  }
  const cache = ambilCacheRoomSiswa();
  if (!cache) throw new Error('Sesi belum aktif.');
  const soalAktif = cache.soal?.[0] ?? null;
  return {
    sesi: cache.sesi,
    tim: cache.tim || 'A',
    poinSesi: Number(cache.poinSesi) || 0,
    tereliminasi: false,
    peringkat: 1,
    totalPeserta: 1,
    state: {
      sesiId: cache.sesi.id,
      template: cache.sesi.template,
      fase: cache.sesi.template === 'rebut_sawah' ? 'pilih_petak' : 'soal',
      indeksSoal: 0,
      totalSoal: cache.soal?.length || 0,
      soalAktifId: soalAktif?.id ?? null,
      durasiDetik: Number(soalAktif?.durasiDetik) || 30,
      sisaDetik: Number(soalAktif?.durasiDetik) || 30,
      jeda: false,
      kunciTerbuka: false,
      timGiliran: cache.tim || 'A',
      ronde: 1,
      totalRonde: 12,
      petakTerpilih: null,
      suaraPerHuruf: { A: 0, B: 0, C: 0, D: 0 },
      hasilTerakhir: null,
      versi: 1,
    },
    soalAktif,
    jawabanSaya: null,
    kunciTerbukaDetail: null,
    papan: cache.papan ?? [],
    peringkatTop5: [],
  };
}

export async function pilihPetakSawahSiswa(sesiId, { baris, kolom }) {
  if (!PAKAI_DUMMY) {
    return panggilSiswa(`/sesi/${sesiId}/sawah/pilih`, {
      method: 'POST',
      body: JSON.stringify({ baris, kolom }),
    });
  }
  return ambilStateSesiSiswa(sesiId);
}

export async function voteSawahSiswa(sesiId, huruf) {
  if (!PAKAI_DUMMY) {
    return panggilSiswa(`/sesi/${sesiId}/sawah/vote`, {
      method: 'POST',
      body: JSON.stringify({ huruf }),
    });
  }
  return { state: { suaraPerHuruf: { A: 0, B: 0, C: 0, D: 0, [huruf]: 1 } } };
}

export async function ambilDaftarLatihanSiswa() {
  if (!PAKAI_DUMMY) {
    return panggilSiswa('/latihan');
  }
  const kuisSemua = muat(KUNCI.kuis, dummyKuis);
  const soalSemua = muat(KUNCI.soal, dummySoal);
  return kuisSemua
    .filter((k) => k.status === 'siap')
    .map((k) => ({
      id: k.id,
      judul: k.judul,
      mapel: k.mapel,
      bab: k.bab,
      kelas_sasaran: k.kelasSasaran,
      jumlah_soal: soalSemua.filter((s) => s.kuisId === k.id).length,
    }));
}

export async function mulaiLatihanSiswa(kuisId) {
  if (!PAKAI_DUMMY) {
    return panggilSiswa(`/latihan/${kuisId}/mulai`, { method: 'POST' });
  }
  const kuisSemua = muat(KUNCI.kuis, dummyKuis);
  const soalSemua = muat(KUNCI.soal, dummySoal);
  const kuis = kuisSemua.find((k) => k.id === Number(kuisId));
  if (!kuis) throw new Error('Kuis latihan tidak ditemukan.');
  const soalKuis = soalSemua.filter((s) => s.kuisId === kuis.id);

  const store = muat(KUNCI.latihanDummy, []);
  const percobaanId = idBaru(store, 100);
  const entri = {
    id: percobaanId,
    kuisId: kuis.id,
    kuisJudul: kuis.judul,
    skor: 0,
    mulaiAt: new Date().toISOString(),
    selesaiAt: null,
    jawaban: [],
  };
  simpan(KUNCI.latihanDummy, [entri, ...store]);

  return {
    percobaanId,
    kuisJudul: kuis.judul,
    soal: soalKuis.map((s) => ({
      id: s.id,
      tipe: s.tipe,
      teks: s.teks,
      bloom: s.bloom,
      kesulitan: s.kesulitan,
      durasiDetik: s.durasiDetik,
      opsi:
        s.tipe === 'isian'
          ? []
          : (s.opsi ?? []).map((o, idx) => ({
              id: o.id ?? s.id * 10 + idx + 1,
              huruf: o.huruf,
              teks: o.teks,
            })),
    })),
  };
}

export async function jawabLatihanSiswa(percobaanId, payload) {
  if (!PAKAI_DUMMY) {
    return panggilSiswa(`/latihan/percobaan/${percobaanId}/jawab`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
  const soalSemua = muat(KUNCI.soal, dummySoal);
  const soal = soalSemua.find((s) => s.id === Number(payload.soalId));
  if (!soal) throw new Error('Soal tidak ditemukan.');

  let benar = false;
  let kunci = '';
  if (soal.tipe === 'isian') {
    kunci = soal.kunciIsian || '';
    benar =
      String(payload.isian ?? '').trim().toLowerCase() ===
      kunci.trim().toLowerCase();
  } else {
    const opsiDenganId = (soal.opsi ?? []).map((o, idx) => ({
      ...o,
      id: o.id ?? soal.id * 10 + idx + 1,
    }));
    const dipilih = opsiDenganId.find((o) => o.id === Number(payload.opsiId));
    const opsiKunci = opsiDenganId.find((o) => o.isKunci);
    benar = Boolean(dipilih?.isKunci);
    kunci = opsiKunci ? `${opsiKunci.huruf}. ${opsiKunci.teks}` : '';
  }

  const store = muat(KUNCI.latihanDummy, []);
  const diperbarui = store.map((entri) => {
    if (entri.id !== Number(percobaanId)) return entri;
    const jawabBaru = [
      ...entri.jawaban.filter((j) => j.soalId !== soal.id),
      {
        soalId: soal.id,
        bloom: soal.bloom,
        teks: soal.teks,
        pembahasan: soal.pembahasan || '',
        benar,
        yakin: payload.yakin || 'cukup',
      },
    ];
    const jmlBenar = jawabBaru.filter((j) => j.benar).length;
    return {
      ...entri,
      jawaban: jawabBaru,
      skor: Math.round((jmlBenar / jawabBaru.length) * 100),
      selesaiAt: new Date().toISOString(),
    };
  });
  simpan(KUNCI.latihanDummy, diperbarui);

  return { benar, kunci, pembahasan: soal.pembahasan || '' };
}

export async function ambilHasilLatihanSiswa(percobaanId) {
  if (!PAKAI_DUMMY) {
    return panggilSiswa(`/latihan/percobaan/${percobaanId}/hasil`);
  }
  const store = muat(KUNCI.latihanDummy, []);
  const entri = store.find((l) => l.id === Number(percobaanId));
  if (!entri) throw new Error('Data hasil latihan tidak ditemukan.');

  const petaBloom = {};
  for (const j of entri.jawaban) {
    if (!petaBloom[j.bloom]) petaBloom[j.bloom] = { benar: 0, total: 0 };
    petaBloom[j.bloom].total += 1;
    if (j.benar) petaBloom[j.bloom].benar += 1;
  }
  const akurasiPerBloom = Object.entries(petaBloom)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([bloom, v]) => ({
      bloom,
      persen_benar: Math.round((v.benar / v.total) * 100),
      total: v.total,
    }));

  const soalSalah = entri.jawaban
    .filter((j) => !j.benar)
    .map((j) => ({
      soal_id: j.soalId,
      teks: j.teks,
      bloom: j.bloom,
      pembahasan: j.pembahasan,
      yakin: j.yakin,
    }));

  return {
    percobaan: {
      id: entri.id,
      kuis_id: entri.kuisId,
      kuis_judul: entri.kuisJudul,
      skor: entri.skor,
      mulai_at: entri.mulaiAt,
      selesai_at: entri.selesaiAt,
    },
    akurasiPerBloom,
    soalSalah,
    daftarJawaban: entri.jawaban,
  };
}

export async function ambilPeringkatSiswa(periode = 'semua') {
  if (!PAKAI_DUMMY) {
    const q = periode && periode !== 'semua' ? `?periode=${encodeURIComponent(periode)}` : '';
    return panggilSiswa(`/peringkat${q}`);
  }
  const profil = ambilSesiSiswa();
  const siswaSemua = muat(KUNCI.siswa, dummySiswa).filter(
    (s) => !profil || s.kelasId === profil.kelasId
  );
  const siswa = [...siswaSemua]
    .sort((a, b) => b.poin - a.poin)
    .map((s) => ({
      id: s.id,
      nama: s.nama,
      nis: s.nis,
      tim: s.timDefault || 'A',
      poin: s.poin,
      akurasi: s.akurasi,
    }));

  const petaTim = { A: 0, B: 0, C: 0, D: 0 };
  for (const s of siswa) {
    petaTim[s.tim] = (petaTim[s.tim] || 0) + (Number(s.poin) || 0);
  }
  const tim = Object.entries(petaTim)
    .map(([kode, poin]) => ({ tim: kode, poin }))
    .sort((a, b) => b.poin - a.poin);

  return { siswa, tim };
}
