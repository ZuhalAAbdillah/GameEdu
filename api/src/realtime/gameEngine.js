// Mesin status permainan real-time (authoritative state di server)
// Menyelaraskan Smartboard Host dan seluruh perangkat siswa pada sesi aktif.

const URUTAN_TIM = ['A', 'B', 'C', 'D'];
export const TOTAL_RONDE_SAWAH = 12;

const ruangAktif = new Map();

function nilaiPetak(baris, kolom) {
  if (baris === 2 && kolom === 2) return 500;
  if (baris >= 1 && baris <= 3 && kolom >= 1 && kolom <= 3) return 300;
  if (baris === 2 || kolom === 2) return 200;
  return 100;
}

function buatStateAwal(sesi, daftarSoal = []) {
  const adalahSawah = sesi.template === 'rebut_sawah';
  const soalPertama = daftarSoal[0] ?? null;
  const durasiAwal = Number(soalPertama?.durasiDetik) || 30;

  if (adalahSawah) {
    return {
      sesiId: sesi.id,
      template: 'rebut_sawah',
      fase: sesi.status === 'selesai' ? 'selesai' : 'pilih_petak',
      giliranIndeks: 0,
      timGiliran: 'A',
      ronde: 1,
      totalRonde: TOTAL_RONDE_SAWAH,
      petakTerpilih: null, // { baris, kolom, nilai, soalId }
      suaraTim: {}, // { [siswaId]: huruf }
      mulaiAtMs: Date.now(),
      durasiDetik: 40,
      jeda: false,
      sisaSaatJeda: 40,
      kunciTerbuka: false,
      hasilTerakhir: null,
      versi: 1,
    };
  }

  return {
    sesiId: sesi.id,
    template: 'speed_clash',
    fase: sesi.status === 'selesai' ? 'selesai' : 'soal',
    indeksSoal: 0,
    totalSoal: daftarSoal.length,
    soalAktifId: soalPertama?.id ?? null,
    mulaiAtMs: Date.now(),
    durasiDetik: durasiAwal,
    jeda: false,
    sisaSaatJeda: durasiAwal,
    kunciTerbuka: false,
    versi: 1,
  };
}

export function ambilAtauBuatState(sesi, daftarSoal = []) {
  const id = Number(sesi.id);
  let st = ruangAktif.get(id);
  if (!st || st.template !== sesi.template) {
    st = buatStateAwal(sesi, daftarSoal);
    ruangAktif.set(id, st);
  }
  if (st.template === 'speed_clash') {
    st.totalSoal = daftarSoal.length;
    if (daftarSoal.length > 0 && st.indeksSoal >= daftarSoal.length) {
      st.indeksSoal = daftarSoal.length - 1;
    }
    const soalAktif = daftarSoal[st.indeksSoal] ?? null;
    st.soalAktifId = soalAktif?.id ?? null;
  }
  if (sesi.status === 'selesai' && st.fase !== 'selesai') {
    st.fase = 'selesai';
  }
  return st;
}

export function hitungSisaDetik(st) {
  if (!st) return 0;
  if (st.fase === 'selesai' || st.fase === 'menunggu' || st.fase === 'pilih_petak') {
    return st.durasiDetik;
  }
  if (st.jeda || st.kunciTerbuka || st.fase === 'kunci' || st.fase === 'hasil_petak') {
    return Math.max(0, Math.round(st.sisaSaatJeda));
  }
  const berlalu = Math.floor((Date.now() - st.mulaiAtMs) / 1000);
  return Math.max(0, st.durasiDetik - berlalu);
}

export function hitungSuaraPerHuruf(suaraTim = {}) {
  const rekap = { A: 0, B: 0, C: 0, D: 0 };
  for (const huruf of Object.values(suaraTim)) {
    if (Object.hasOwn(rekap, huruf)) rekap[huruf] += 1;
  }
  return rekap;
}

export function serialisasiState(st) {
  return {
    sesiId: st.sesiId,
    template: st.template,
    fase: st.fase,
    indeksSoal: st.indeksSoal ?? 0,
    totalSoal: st.totalSoal ?? 0,
    soalAktifId: st.soalAktifId ?? st.petakTerpilih?.soalId ?? null,
    durasiDetik: st.durasiDetik,
    sisaDetik: hitungSisaDetik(st),
    jeda: Boolean(st.jeda),
    kunciTerbuka: Boolean(st.kunciTerbuka),
    timGiliran: st.timGiliran ?? 'A',
    ronde: st.ronde ?? 1,
    totalRonde: st.totalRonde ?? TOTAL_RONDE_SAWAH,
    petakTerpilih: st.petakTerpilih ?? null,
    suaraPerHuruf: hitungSuaraPerHuruf(st.suaraTim),
    hasilTerakhir: st.hasilTerakhir ?? null,
    versi: st.versi,
  };
}

export function jalankanAksiSpeedClash(sesi, daftarSoal, { aksi }) {
  const st = ambilAtauBuatState(sesi, daftarSoal);

  if (aksi === 'mulai') {
    const soal0 = daftarSoal[0] ?? null;
    const durasi = Number(soal0?.durasiDetik) || 30;
    st.fase = 'soal';
    st.indeksSoal = 0;
    st.soalAktifId = soal0?.id ?? null;
    st.durasiDetik = durasi;
    st.mulaiAtMs = Date.now();
    st.jeda = false;
    st.sisaSaatJeda = durasi;
    st.kunciTerbuka = false;
    st.versi += 1;
    return st;
  }

  if (aksi === 'jeda') {
    if (st.fase !== 'soal') return st;
    if (!st.jeda) {
      st.sisaSaatJeda = hitungSisaDetik(st);
      st.jeda = true;
    } else {
      st.durasiDetik = Math.max(1, st.sisaSaatJeda);
      st.mulaiAtMs = Date.now();
      st.jeda = false;
    }
    st.versi += 1;
    return st;
  }

  if (aksi === 'buka_jawaban') {
    if (st.fase === 'soal') {
      st.sisaSaatJeda = hitungSisaDetik(st);
      st.kunciTerbuka = true;
      st.fase = 'kunci';
    } else if (st.fase === 'kunci') {
      st.kunciTerbuka = false;
      st.fase = 'soal';
      st.durasiDetik = Math.max(1, st.sisaSaatJeda);
      st.mulaiAtMs = Date.now();
    }
    st.versi += 1;
    return st;
  }

  if (aksi === 'lanjut_soal') {
    if (st.indeksSoal + 1 >= daftarSoal.length) {
      st.fase = 'selesai';
      st.kunciTerbuka = true;
      st.versi += 1;
      return st;
    }
    st.indeksSoal += 1;
    const soalBaru = daftarSoal[st.indeksSoal];
    const durasi = Number(soalBaru?.durasiDetik) || 30;
    st.fase = 'soal';
    st.soalAktifId = soalBaru?.id ?? null;
    st.durasiDetik = durasi;
    st.mulaiAtMs = Date.now();
    st.jeda = false;
    st.sisaSaatJeda = durasi;
    st.kunciTerbuka = false;
    st.versi += 1;
    return st;
  }

  if (aksi === 'selesai') {
    st.fase = 'selesai';
    st.kunciTerbuka = true;
    st.versi += 1;
    return st;
  }

  if (aksi === 'ulang') {
    const baru = buatStateAwal({ ...sesi, status: 'berlangsung' }, daftarSoal);
    baru.versi = st.versi + 1;
    ruangAktif.set(Number(sesi.id), baru);
    return baru;
  }

  return st;
}

function pilihSoalUntukNilai(daftarSoal, nilai, urutan) {
  const bloomTarget =
    nilai >= 500 ? 'C5' : nilai >= 300 ? 'C4' : nilai >= 200 ? 'C3' : 'C2';
  const cocok = daftarSoal.filter((s) => s.bloom === bloomTarget);
  if (cocok.length > 0) return cocok[urutan % cocok.length];
  return daftarSoal.length > 0 ? daftarSoal[urutan % daftarSoal.length] : null;
}

export function pilihPetakSawahLive(sesi, daftarSoal, { baris, kolom }) {
  const st = ambilAtauBuatState(sesi, daftarSoal);
  const r = Number(baris);
  const c = Number(kolom);
  const nilai = nilaiPetak(r, c);
  const soal = pilihSoalUntukNilai(daftarSoal, nilai, st.ronde + r + c);
  const durasi = Number(soal?.durasiDetik) || 35;

  st.fase = 'diskusi';
  st.petakTerpilih = {
    baris: r,
    kolom: c,
    nilai,
    soalId: soal?.id ?? null,
  };
  st.suaraTim = {};
  st.durasiDetik = durasi;
  st.mulaiAtMs = Date.now();
  st.jeda = false;
  st.sisaSaatJeda = durasi;
  st.kunciTerbuka = false;
  st.hasilTerakhir = null;
  st.versi += 1;
  return st;
}

export function catatSuaraTim(sesi, daftarSoal, siswaId, huruf) {
  const st = ambilAtauBuatState(sesi, daftarSoal);
  if (st.fase !== 'diskusi') return null;
  const h = String(huruf ?? '').toUpperCase();
  if (!['A', 'B', 'C', 'D'].includes(h)) return null;
  st.suaraTim[siswaId] = h;
  st.versi += 1;
  return st;
}

export function selesaikanGiliranSawah(
  sesi,
  daftarSoal,
  { benar, tim, baris, kolom, nilai, kunci = '', pembahasan = '' }
) {
  const st = ambilAtauBuatState(sesi, daftarSoal);
  const rondeBaru = st.ronde + 1;
  const giliranBaru = (st.giliranIndeks + 1) % URUTAN_TIM.length;

  st.hasilTerakhir = {
    benar: Boolean(benar),
    tim,
    baris,
    kolom,
    nilai: benar ? nilai : 0,
    kunci,
    pembahasan,
    waktuMs: Date.now(),
  };
  st.petakTerpilih = null;
  st.suaraTim = {};
  st.kunciTerbuka = false;
  st.ronde = rondeBaru;
  st.giliranIndeks = giliranBaru;
  st.timGiliran = URUTAN_TIM[giliranBaru];
  st.fase = rondeBaru > TOTAL_RONDE_SAWAH ? 'selesai' : 'pilih_petak';
  st.versi += 1;
  return st;
}

export function jalankanAksiSawahHost(sesi, daftarSoal, { aksi, baris, kolom }) {
  const st = ambilAtauBuatState(sesi, daftarSoal);

  if (aksi === 'pilih_petak') {
    return pilihPetakSawahLive(sesi, daftarSoal, { baris, kolom });
  }
  if (aksi === 'batal_petak') {
    st.fase = 'pilih_petak';
    st.petakTerpilih = null;
    st.suaraTim = {};
    st.kunciTerbuka = false;
    st.versi += 1;
    return st;
  }
  if (aksi === 'buka_jawaban') {
    st.kunciTerbuka = !st.kunciTerbuka;
    if (st.kunciTerbuka) st.sisaSaatJeda = hitungSisaDetik(st);
    st.versi += 1;
    return st;
  }
  if (aksi === 'ganti_giliran') {
    st.giliranIndeks = (st.giliranIndeks + 1) % URUTAN_TIM.length;
    st.timGiliran = URUTAN_TIM[st.giliranIndeks];
    st.petakTerpilih = null;
    st.suaraTim = {};
    st.fase = 'pilih_petak';
    st.versi += 1;
    return st;
  }
  if (aksi === 'selesai') {
    st.fase = 'selesai';
    st.petakTerpilih = null;
    st.versi += 1;
    return st;
  }
  if (aksi === 'ulang') {
    const baru = buatStateAwal({ ...sesi, status: 'berlangsung' }, daftarSoal);
    baru.versi = st.versi + 1;
    ruangAktif.set(Number(sesi.id), baru);
    return baru;
  }
  return st;
}

export function resetStateSesi(sesiId) {
  ruangAktif.delete(Number(sesiId));
}
