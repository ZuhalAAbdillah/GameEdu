// Mesin status permainan real-time (authoritative state di server)
// Menyelaraskan Smartboard Host dan seluruh perangkat siswa pada sesi aktif.

const URUTAN_TIM = ['A', 'B', 'C', 'D'];
export const TOTAL_RONDE_SAWAH = 12;

export const SUDUT_TIM = {
  A: '0-0',
  B: '0-4',
  C: '4-0',
  D: '4-4',
};

const ruangAktif = new Map();
const timerDiskusi = new Map();
const timerSpeedClash = new Map();

export function normalisasiTimAktif(daftarTim = []) {
  const unik = new Set(
    (daftarTim ?? [])
      .map((t) => String(t ?? '').toUpperCase())
      .filter((t) => URUTAN_TIM.includes(t))
  );
  const hasil = URUTAN_TIM.filter((t) => unik.has(t));
  return hasil.length > 0 ? hasil : ['A', 'B'];
}

export function buatPemilikAwalUntukTim(daftarTim = []) {
  const aktif = normalisasiTimAktif(daftarTim);
  const peta = {};
  for (const tim of aktif) {
    if (SUDUT_TIM[tim]) peta[SUDUT_TIM[tim]] = tim;
  }
  return peta;
}

export function bersihkanTimerSawah(sesiId) {
  const id = Number(sesiId);
  const existing = timerDiskusi.get(id);
  if (existing) {
    clearTimeout(existing);
    timerDiskusi.delete(id);
  }
}

export function bersihkanTimerSpeedClash(sesiId) {
  const id = Number(sesiId);
  const existing = timerSpeedClash.get(id);
  if (existing) {
    clearTimeout(existing);
    timerSpeedClash.delete(id);
  }
}

export function jadwalkanAutoRevealSpeedClash(sesiId, durasiDetik, callback) {
  const id = Number(sesiId);
  bersihkanTimerSpeedClash(id);
  const ms = Math.max(1000, Number(durasiDetik) * 1000 + 350);
  const handle = setTimeout(() => {
    timerSpeedClash.delete(id);
    if (typeof callback === 'function') {
      Promise.resolve(callback(id)).catch(() => {});
    }
  }, ms);
  if (typeof handle.unref === 'function') handle.unref();
  timerSpeedClash.set(id, handle);
}

export function jadwalkanAutoTimeoutSawah(sesiId, durasiDetik, callback) {
  const id = Number(sesiId);
  bersihkanTimerSawah(id);
  const ms = Math.max(1000, Number(durasiDetik) * 1000 + 350);
  const handle = setTimeout(() => {
    timerDiskusi.delete(id);
    if (typeof callback === 'function') {
      Promise.resolve(callback(id)).catch(() => {});
    }
  }, ms);
  if (typeof handle.unref === 'function') handle.unref();
  timerDiskusi.set(id, handle);
}

function nilaiPetak(baris, kolom) {
  if (baris === 2 && kolom === 2) return 500;
  if (baris >= 1 && baris <= 3 && kolom >= 1 && kolom <= 3) return 300;
  if (baris === 2 || kolom === 2) return 200;
  return 100;
}

function buatStateAwal(sesi, daftarSoal = [], timAktifInput = null) {
  const adalahSawah = sesi.template === 'rebut_sawah';
  const soalPertama = daftarSoal[0] ?? null;
  const durasiAwal = Number(soalPertama?.durasiDetik) || 30;
  const timAktif = normalisasiTimAktif(timAktifInput);

  if (adalahSawah) {
    return {
      sesiId: sesi.id,
      template: 'rebut_sawah',
      fase: sesi.status === 'selesai' ? 'selesai' : 'pilih_petak',
      timAktif,
      giliranIndeks: 0,
      timGiliran: timAktif[0],
      ronde: 1,
      totalRonde: TOTAL_RONDE_SAWAH,
      petakTerpilih: null, // { baris, kolom, nilai, soalId }
      soalTerpakaiIds: [],
      suaraTim: {}, // { [siswaId]: huruf }
      mulaiAtMs: Date.now(),
      durasiDetik: 35,
      jeda: false,
      sisaSaatJeda: 35,
      kunciTerbuka: false,
      hasilTerakhir: null,
      versi: 1,
    };
  }

  return {
    sesiId: sesi.id,
    template: 'speed_clash',
    fase: sesi.status === 'selesai' ? 'selesai' : 'menunggu',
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

export function ambilAtauBuatState(sesi, daftarSoal = [], timAktifInput = null) {
  const id = Number(sesi.id);
  let st = ruangAktif.get(id);
  if (!st || st.template !== sesi.template) {
    st = buatStateAwal(sesi, daftarSoal, timAktifInput);
    ruangAktif.set(id, st);
  }
  if (st.template === 'rebut_sawah' && Array.isArray(timAktifInput) && timAktifInput.length > 0) {
    const timBaru = normalisasiTimAktif(timAktifInput);
    st.timAktif = timBaru;
    const idxSaatIni = timBaru.indexOf(st.timGiliran);
    if (idxSaatIni >= 0) {
      st.giliranIndeks = idxSaatIni;
    } else {
      st.giliranIndeks = 0;
      st.timGiliran = timBaru[0];
    }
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
    timAktif: st.timAktif ?? ['A', 'B'],
    timGiliran: st.timGiliran ?? 'A',
    ronde: st.ronde ?? 1,
    totalRonde: st.totalRonde ?? TOTAL_RONDE_SAWAH,
    petakTerpilih: st.petakTerpilih ?? null,
    suaraPerHuruf: hitungSuaraPerHuruf(st.suaraTim),
    totalSuara: Object.keys(st.suaraTim ?? {}).length,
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
      bersihkanTimerSpeedClash(sesi.id);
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
      bersihkanTimerSpeedClash(sesi.id);
      st.sisaSaatJeda = hitungSisaDetik(st);
      st.kunciTerbuka = true;
      st.fase = 'kunci';
    } else if (st.fase === 'kunci' && st.sisaSaatJeda > 0) {
      st.kunciTerbuka = false;
      st.fase = 'soal';
      st.durasiDetik = Math.max(1, st.sisaSaatJeda);
      st.mulaiAtMs = Date.now();
    }
    st.versi += 1;
    return st;
  }

  if (aksi === 'lanjut_soal') {
    bersihkanTimerSpeedClash(sesi.id);
    if (st.fase === 'menunggu') {
      return jalankanAksiSpeedClash(sesi, daftarSoal, { aksi: 'mulai' });
    }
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
    bersihkanTimerSpeedClash(sesi.id);
    st.fase = 'selesai';
    st.kunciTerbuka = true;
    st.versi += 1;
    return st;
  }

  if (aksi === 'ulang') {
    bersihkanTimerSpeedClash(sesi.id);
    const baru = buatStateAwal({ ...sesi, status: 'berlangsung' }, daftarSoal);
    baru.versi = st.versi + 1;
    ruangAktif.set(Number(sesi.id), baru);
    return baru;
  }

  return st;
}

function pilihSoalUntukNilai(daftarSoal, nilai, urutan, sudahTerpakai = []) {
  if (!daftarSoal || daftarSoal.length === 0) return null;
  const setPakai = new Set(sudahTerpakai);
  const belumDipakai = daftarSoal.filter((s) => !setPakai.has(s.id));
  const pool = belumDipakai.length > 0 ? belumDipakai : daftarSoal;

  const bloomTarget =
    nilai >= 500 ? 'C5' : nilai >= 300 ? 'C4' : nilai >= 200 ? 'C3' : 'C2';
  const cocok = pool.filter((s) => s.bloom === bloomTarget);
  if (cocok.length > 0) return cocok[urutan % cocok.length];
  return pool[urutan % pool.length];
}

export function pilihPetakSawahLive(sesi, daftarSoal, { baris, kolom }, timAktifInput = null) {
  const st = ambilAtauBuatState(sesi, daftarSoal, timAktifInput);
  const r = Number(baris);
  const c = Number(kolom);
  const nilai = nilaiPetak(r, c);
  const soal = pilihSoalUntukNilai(daftarSoal, nilai, st.ronde + r + c, st.soalTerpakaiIds);
  const durasi = Number(soal?.durasiDetik) || 35;

  if (soal?.id) {
    if (!Array.isArray(st.soalTerpakaiIds)) st.soalTerpakaiIds = [];
    if (st.soalTerpakaiIds.length >= daftarSoal.length) st.soalTerpakaiIds = [];
    st.soalTerpakaiIds.push(soal.id);
  }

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
  st.versi += 1;
  return st;
}

export function catatSuaraTim(sesi, daftarSoal, siswaId, huruf, timAktifInput = null) {
  const st = ambilAtauBuatState(sesi, daftarSoal, timAktifInput);
  if (st.fase !== 'diskusi') return null;
  const h = String(huruf ?? '').toUpperCase();
  if (!['A', 'B', 'C', 'D'].includes(h)) return null;
  st.suaraTim[siswaId] = h;
  st.versi += 1;
  return st;
}

export function ambilSuaraMayoritas(st) {
  const rekap = hitungSuaraPerHuruf(st?.suaraTim);
  let hurufTerbanyak = null;
  let maxSuara = 0;
  for (const h of ['A', 'B', 'C', 'D']) {
    if (rekap[h] > maxSuara) {
      maxSuara = rekap[h];
      hurufTerbanyak = h;
    }
  }
  return maxSuara > 0 ? hurufTerbanyak : null;
}

export function selesaikanGiliranSawah(
  sesi,
  daftarSoal,
  {
    benar,
    tim,
    baris,
    kolom,
    nilai,
    kunci = '',
    pembahasan = '',
    waktuHabis = false,
    papanPenuh = false,
    timAktifInput = null,
  }
) {
  bersihkanTimerSawah(sesi.id);
  const st = ambilAtauBuatState(sesi, daftarSoal, timAktifInput);
  const daftarAktif = normalisasiTimAktif(st.timAktif);
  const rondeBaru = st.ronde + 1;
  const idxSekarang = Math.max(0, daftarAktif.indexOf(st.timGiliran));
  const giliranBaru = (idxSekarang + 1) % daftarAktif.length;

  st.hasilTerakhir = {
    benar: Boolean(benar),
    waktuHabis: Boolean(waktuHabis),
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
  st.timGiliran = daftarAktif[giliranBaru];
  st.fase = rondeBaru > TOTAL_RONDE_SAWAH || papanPenuh ? 'selesai' : 'pilih_petak';
  st.versi += 1;
  return st;
}

export function jalankanAksiSawahHost(sesi, daftarSoal, { aksi, baris, kolom }, timAktifInput = null) {
  const st = ambilAtauBuatState(sesi, daftarSoal, timAktifInput);
  const daftarAktif = normalisasiTimAktif(st.timAktif);

  if (aksi === 'pilih_petak') {
    return pilihPetakSawahLive(sesi, daftarSoal, { baris, kolom }, daftarAktif);
  }
  if (aksi === 'batal_petak') {
    bersihkanTimerSawah(sesi.id);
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
    bersihkanTimerSawah(sesi.id);
    const idxSekarang = Math.max(0, daftarAktif.indexOf(st.timGiliran));
    st.giliranIndeks = (idxSekarang + 1) % daftarAktif.length;
    st.timGiliran = daftarAktif[st.giliranIndeks];
    st.petakTerpilih = null;
    st.suaraTim = {};
    st.fase = 'pilih_petak';
    st.versi += 1;
    return st;
  }
  if (aksi === 'selesai') {
    bersihkanTimerSawah(sesi.id);
    st.fase = 'selesai';
    st.petakTerpilih = null;
    st.versi += 1;
    return st;
  }
  if (aksi === 'ulang') {
    bersihkanTimerSawah(sesi.id);
    const baru = buatStateAwal({ ...sesi, status: 'berlangsung' }, daftarSoal, daftarAktif);
    baru.versi = st.versi + 1;
    ruangAktif.set(Number(sesi.id), baru);
    return baru;
  }
  return st;
}

export function resetStateSesi(sesiId) {
  bersihkanTimerSawah(sesiId);
  bersihkanTimerSpeedClash(sesiId);
  ruangAktif.delete(Number(sesiId));
}
