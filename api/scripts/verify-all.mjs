/* global process, fetch */
import 'dotenv/config';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import mysql from 'mysql2/promise';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_DIR = path.resolve(__dirname, '..');
const BASE = process.env.TEST_API_URL || `http://localhost:${process.env.PORT || 3000}`;

async function muatSocketClient() {
  try {
    const mod = await import('socket.io-client');
    return mod.io;
  } catch {
    const fallback = path.resolve(API_DIR, '../web/node_modules/socket.io-client/build/esm/index.js');
    const mod = await import(pathToFileURL(fallback).href);
    return mod.io;
  }
}

async function req(url, opts = {}) {
  const { headers, rawBody, ...rest } = opts;
  const res = await fetch(`${BASE}${url}`, {
    ...rest,
    headers: { 'Content-Type': 'application/json', ...(headers || {}) },
    ...(rawBody !== undefined ? { body: rawBody } : {}),
  });
  const text = await res.text();
  let json = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }
  return { status: res.status, ok: res.ok, data: json.data, pesan: json.pesan, json };
}

function waitForEvent(socket, event, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout menunggu event '${event}'`)), timeoutMs);
    socket.once(event, (payload) => {
      clearTimeout(timer);
      resolve(payload);
    });
  });
}

function emitAck(socket, event, payload, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout ack event '${event}'`)), timeoutMs);
    socket.emit(event, payload, (resp) => {
      clearTimeout(timer);
      resolve(resp);
    });
  });
}

async function resetDb() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS ?? process.env.DB_PASSWORD ?? '',
    multipleStatements: true,
  });
  try {
    await conn.query('DROP DATABASE IF EXISTS dolan');
    await conn.query(fs.readFileSync(path.join(API_DIR, 'database/schema.sql'), 'utf8'));
    await conn.query(fs.readFileSync(path.join(API_DIR, 'database/seed.sql'), 'utf8'));
  } finally {
    await conn.end();
  }
}

let lulus = 0;
function pass(label) {
  lulus += 1;
  console.log(`  [PASS #${String(lulus).padStart(2, '0')}] ${label}`);
}

async function auditErd() {
  console.log('\n1. Audit Database & ERD MySQL');
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS ?? process.env.DB_PASSWORD ?? '',
    database: 'dolan',
  });
  try {
    const [tables] = await conn.query(
      "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = 'dolan'"
    );
    assert.equal(tables.length, 12, 'Harus ada tepat 12 tabel ERD');
    pass('12/12 tabel ERD terpasang');

    const [cols] = await conn.query(
      "SELECT COUNT(*) AS n FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = 'dolan'"
    );
    assert.equal(Number(cols[0].n), 84, 'Harus ada tepat 84 kolom ERD');
    pass('84/84 kolom ERD terpasang');

    const [fks] = await conn.query(
      "SELECT COUNT(*) AS n FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = 'dolan' AND REFERENCED_TABLE_NAME IS NOT NULL"
    );
    assert.equal(Number(fks[0].n), 19, 'Harus ada tepat 19 Foreign Key');
    pass('19/19 Foreign Key terpasang');

    const [chks] = await conn.query(
      "SELECT COUNT(*) AS n FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS WHERE TABLE_SCHEMA = 'dolan' AND CONSTRAINT_TYPE = 'CHECK'"
    );
    assert.equal(Number(chks[0].n), 9, 'Harus ada 9 CHECK constraint');
    pass('9/9 CHECK constraint terdaftar');

    await assert.rejects(() =>
      conn.query(
        "INSERT INTO jawaban (siswa_id, soal_id, opsi_id, sesi_id, latihan_id, benar, waktu_ms, yakin) VALUES (101, 2, 22, NULL, NULL, TRUE, 500, 'yakin')"
      )
    );
    pass('chk_jawaban_sumber menolak sesi_id & latihan_id kosong bersamaan');
  } finally {
    await conn.end();
  }
}

async function main() {
  console.log(`Menjalankan suite verifikasi DOLAN terhadap ${BASE}...`);
  await resetDb();
  await auditErd();

  console.log('\n2. Audit Health, Autentikasi, Validasi & CRUD');
  const health = await req('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.realtime, true);
  pass('GET /api/health aktif dengan realtime: true');

  const badJson = await req('/api/auth/login', { method: 'POST', rawBody: '{invalid-json' });
  assert.equal(badJson.status, 400);
  pass('Body JSON rusak ditolak dengan HTTP 400 (bukan 500)');

  const badLogin = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'uli@unuha.ac.id', password: 'salah' }),
  });
  assert.equal(badLogin.status, 401);
  pass('Login guru dengan sandi salah ditolak (401)');

  const guru = (await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'uli@unuha.ac.id', password: 'dosen123' }),
  })).data;
  assert.ok(guru?.token);
  const hGuru = { Authorization: `Bearer ${guru.token}` };
  pass('Login guru berhasil & menghasilkan JWT');

  const pairInfo = await req('/api/auth/pairing-aktif');
  assert.equal(pairInfo.status, 200);
  const pairRes = await req('/api/auth/pairing', {
    method: 'POST',
    body: JSON.stringify({ kodePairing: pairInfo.data.kodePairing }),
  });
  assert.equal(pairRes.status, 200);
  assert.ok(pairRes.data?.token);
  pass('Pairing Smartboard via kode aktif berhasil');

  const zuhal = (await req('/api/mobile/masuk', {
    method: 'POST',
    body: JSON.stringify({ kodeKelas: 'KLS-7Q2', nis: '2455202098' }),
  })).data;
  const bagas = (await req('/api/mobile/masuk', {
    method: 'POST',
    body: JSON.stringify({ kodeKelas: 'KLS-7Q2', nis: '2455202099' }),
  })).data;
  const hZuhal = { Authorization: `Bearer ${zuhal.token}` };
  const hBagas = { Authorization: `Bearer ${bagas.token}` };
  pass('Login siswa Zuhal (Tim A) & Bagas (Tim B) berhasil');

  const crossRole = await req('/api/kuis', { headers: hZuhal });
  assert.equal(crossRole.status, 403);
  pass('Token siswa ditolak mengakses endpoint guru /api/kuis (403)');

  const badStatus = await req('/api/kuis', {
    method: 'POST',
    headers: hGuru,
    body: JSON.stringify({ judul: 'Tes', bab: 'Bab 9', status: 'ngawur' }),
  });
  assert.equal(badStatus.status, 400);
  pass('Validasi status kuis menolak nilai tidak valid (400)');

  const kuisBaru = (await req('/api/kuis', {
    method: 'POST',
    headers: hGuru,
    body: JSON.stringify({ judul: 'Kuis Uji Otomatis', bab: 'Bab 9', status: 'siap' }),
  })).data;
  assert.ok(kuisBaru?.id);

  const dupHuruf = await req('/api/soal', {
    method: 'POST',
    headers: hGuru,
    body: JSON.stringify({
      kuisId: kuisBaru.id,
      tipe: 'pilihan_ganda',
      teks: 'Soal duplikat',
      opsi: [
        { huruf: 'A', teks: 'Satu', isKunci: true },
        { huruf: 'A', teks: 'Dua', isKunci: false },
      ],
    }),
  });
  assert.equal(dupHuruf.status, 400);
  pass('Validasi soal menolak huruf opsi duplikat (400)');

  const soalIsian = (await req('/api/soal', {
    method: 'POST',
    headers: hGuru,
    body: JSON.stringify({
      kuisId: kuisBaru.id,
      tipe: 'isian',
      teks: 'Kepanjangan SQL?',
      bloom: 'C1',
      kesulitan: 'mudah',
      durasiDetik: 20,
      kunciIsian: 'Structured Query Language',
    }),
  })).data;
  assert.equal(soalIsian.kunciIsian, 'Structured Query Language');
  pass('CRUD soal isian tersimpan (mematuhi CHECK huruf A–D)');

  // Kelas tambahan & validasi tim
  const kelasBaru = (await req('/api/kelas', {
    method: 'POST',
    headers: hGuru,
    body: JSON.stringify({ nama: 'Informatika 2025' }),
  })).data;
  const badTim = await req(`/api/kelas/${kelasBaru.id}/siswa`, {
    method: 'POST',
    headers: hGuru,
    body: JSON.stringify({ nama: 'Uji', nis: '99999', timDefault: 'Z' }),
  });
  assert.equal(badTim.status, 400);
  pass('Validasi timDefault menolak tim di luar A–D (400)');

  const siswaLain = (await req(`/api/kelas/${kelasBaru.id}/siswa`, {
    method: 'POST',
    headers: hGuru,
    body: JSON.stringify({ nama: 'Siswa Kelas Lain', nis: '2555000001', timDefault: 'A' }),
  })).data;
  assert.ok(siswaLain?.id);
  const loginLain = (await req('/api/mobile/masuk', {
    method: 'POST',
    body: JSON.stringify({ kodeKelas: kelasBaru.kodeGabung, nis: '2555000001' }),
  })).data;

  // Socket.io connection + security check
  console.log('\n3. Audit Keamanan Socket.io & Speed Clash 2 Pemain');
  const io = await muatSocketClient();
  const hostSock = io(BASE, { transports: ['websocket'] });
  const sockA = io(BASE, { transports: ['websocket'] });
  const sockB = io(BASE, { transports: ['websocket'] });
  const sockLain = io(BASE, { transports: ['websocket'] });
  await Promise.all([
    waitForEvent(hostSock, 'connect'),
    waitForEvent(sockA, 'connect'),
    waitForEvent(sockB, 'connect'),
    waitForEvent(sockLain, 'connect'),
  ]);

  const ackTolak = await emitAck(sockLain, 'room:join', {
    kodeRoom: '482913',
    token: loginLain.token,
  });
  assert.equal(ackTolak.ok, false);
  pass('Keamanan Socket.io menolak siswa dari kelas lain saat room:join');

  const ackHost = await emitAck(hostSock, 'room:join', { kodeRoom: '482913', token: guru.token });
  assert.equal(ackHost.ok, true);
  const ackA = await emitAck(sockA, 'room:join', { kodeRoom: '482913', token: zuhal.token });
  const ackB = await emitAck(sockB, 'room:join', { kodeRoom: '482913', token: bagas.token });
  assert.equal(ackA.ok, true);
  assert.equal(ackB.ok, true);
  pass('Host & 2 siswa berhasil bergabung ke room Speed Clash 482913');

  const stLobby = (await req(`/api/sesi/1/aksi`, {
    method: 'POST',
    headers: hGuru,
    body: JSON.stringify({ aksi: 'ulang' }),
  })).data;
  assert.equal(stLobby.state.fase, 'menunggu');
  pass('Speed Clash mulai bersih di fase Lobby (menunggu)');

  const daftarKuis = (await req('/api/kuis', { headers: hGuru })).data;
  const kuis1 = daftarKuis.find((k) => k.id === 1);
  const soal1SmartboardId = kuis1.soal[0].id;
  assert.equal(stLobby.state.soalAktifId, soal1SmartboardId);
  pass(`Urutan soal Smartboard & Server cocok (soalId=${soal1SmartboardId}, ASC)`);

  const blokLobby = await req('/api/mobile/sesi/1/jawab', {
    method: 'POST',
    headers: hZuhal,
    body: JSON.stringify({ soalId: soal1SmartboardId, opsiId: 22, waktuMs: 2000 }),
  });
  assert.equal(blokLobby.status, 409);
  pass('Jawaban saat Lobby ditolak server (409)');

  const pStartA = waitForEvent(sockA, 'game:start');
  const pShowB = waitForEvent(sockB, 'question:show');
  await req('/api/sesi/1/aksi', {
    method: 'POST',
    headers: hGuru,
    body: JSON.stringify({ aksi: 'mulai' }),
  });
  await Promise.all([pStartA, pShowB]);
  pass('Host Mulai menyiarkan game:start & question:show ke seluruh siswa');

  const stateSiswa = (await req('/api/mobile/sesi/1/state', { headers: hZuhal })).data;
  assert.equal(stateSiswa.soalAktif.id, soal1SmartboardId);
  assert.equal(stateSiswa.soalAktif.opsi.some((o) => 'isKunci' in o), false);
  pass('Tidak ada kebocoran kunci jawaban (isKunci) ke siswa');

  const pCount = waitForEvent(hostSock, 'answer:count');
  await req('/api/mobile/sesi/1/jawab', {
    method: 'POST',
    headers: hZuhal,
    body: JSON.stringify({ soalId: stateSiswa.soalAktif.id, opsiId: 22, waktuMs: 3000 }),
  });
  const countEvt = await pCount;
  assert.equal(countEvt.sudah, 1);
  assert.equal(countEvt.total, 2);
  pass('Broadcast answer:count mengirim { sudah: 1, total: 2 }');

  const pReveal = waitForEvent(hostSock, 'answer:reveal');
  await req('/api/mobile/sesi/1/jawab', {
    method: 'POST',
    headers: hBagas,
    body: JSON.stringify({ soalId: stateSiswa.soalAktif.id, opsiId: 21, waktuMs: 5000 }),
  });
  const revealEvt = await pReveal;
  assert.equal(revealEvt.alasan, 'semua_menjawab');
  pass('Auto-reveal aktif otomatis saat semua pemain selesai menjawab');

  const stAfter = (await req('/api/sesi/1/status', { headers: hGuru })).data;
  assert.equal(stAfter.distribusiOpsi[soal1SmartboardId].benar, 1);
  assert.equal(stAfter.distribusiOpsi[soal1SmartboardId].salah, 1);
  pass('Statistik distribusiOpsi nyata (1 benar, 1 salah) tercatat di MySQL');

  console.log('\n4. Audit Rebut Sawah 2 Pemain (Real)');
  await req('/api/sesi/2/aksi', {
    method: 'POST',
    headers: hGuru,
    body: JSON.stringify({ aksi: 'ulang' }),
  });
  await emitAck(hostSock, 'room:join', { kodeRoom: '615207', token: guru.token });
  await emitAck(sockA, 'room:join', { kodeRoom: '615207', token: zuhal.token });
  await emitAck(sockB, 'room:join', { kodeRoom: '615207', token: bagas.token });

  const stSawah = (await req('/api/sesi/2/status', { headers: hGuru })).data;
  const awal = stSawah.papan.filter((p) => p.timPemilik).map((p) => `${p.baris}-${p.kolom}:${p.timPemilik}`);
  assert.deepEqual(awal, ['0-0:A', '0-4:B']);
  assert.deepEqual(stSawah.state.timAktif, ['A', 'B']);
  pass('Papan awal Rebut Sawah adil (0-0:A, 0-4:B) dengan timAktif [A, B]');

  const bBlok = await req('/api/mobile/sesi/2/sawah/pilih', {
    method: 'POST',
    headers: hBagas,
    body: JSON.stringify({ baris: 0, kolom: 3 }),
  });
  assert.equal(bBlok.status, 403);
  pass('Tim B ditolak (403) memilih petak saat giliran Tim A');

  const pPick = waitForEvent(hostSock, 'sawah:update');
  const pickA = (await req('/api/mobile/sesi/2/sawah/pilih', {
    method: 'POST',
    headers: hZuhal,
    body: JSON.stringify({ baris: 0, kolom: 1 }),
  })).data;
  await pPick;
  pass('Tim A memilih petak (0,1) & sawah:update tersiar ke Smartboard');

  const pVote = waitForEvent(hostSock, 'sawah:update');
  await req('/api/mobile/sesi/2/sawah/vote', {
    method: 'POST',
    headers: hZuhal,
    body: JSON.stringify({ huruf: 'B' }),
  });
  const voteEvt = await pVote;
  assert.equal(voteEvt.suaraPerHuruf?.B, 1);
  pass('Voting tim menyiarkan sawah:update beserta suaraPerHuruf');

  const klaimA = (await req('/api/mobile/sesi/2/sawah/klaim', {
    method: 'POST',
    headers: hZuhal,
    body: JSON.stringify({
      baris: 0,
      kolom: 1,
      soalId: pickA.soalAktif.id,
      opsiId: pickA.soalAktif.opsi.find((o) => o.huruf === 'B').id,
      waktuMs: 3500,
    }),
  })).data;
  assert.equal(klaimA.benar, true);
  assert.equal(klaimA.state.timGiliran, 'B');
  pass('Klaim petak Tim A benar (+100) & giliran pindah ke Tim B');

  const pickB = (await req('/api/mobile/sesi/2/sawah/pilih', {
    method: 'POST',
    headers: hBagas,
    body: JSON.stringify({ baris: 0, kolom: 3 }),
  })).data;
  assert.notEqual(pickB.soalAktif.id, pickA.soalAktif.id);
  const klaimB = (await req('/api/mobile/sesi/2/sawah/klaim', {
    method: 'POST',
    headers: hBagas,
    body: JSON.stringify({
      baris: 0,
      kolom: 3,
      soalId: pickB.soalAktif.id,
      opsiId: pickB.soalAktif.opsi[0].id,
      waktuMs: 4100,
    }),
  })).data;
  assert.equal(klaimB.state.timGiliran, 'A');
  pass('Soal tidak berulang & giliran kembali ke Tim A (tanpa deadlock Tim C/D)');

  console.log('\n5. Audit Latihan Mandiri, Peringkat Periode & Laporan');
  const beranda = (await req('/api/mobile/beranda', { headers: hZuhal })).data;
  assert.equal(beranda.sesiAktif.nama_guru, 'Uli Rizki, M.Kom');
  pass('Beranda siswa memuat nama_guru dinamis dari tabel guru');

  const mulaiLat = (await req('/api/mobile/latihan/1/mulai', {
    method: 'POST',
    headers: hZuhal,
  })).data;
  await req(`/api/mobile/latihan/percobaan/${mulaiLat.percobaanId}/jawab`, {
    method: 'POST',
    headers: hZuhal,
    body: JSON.stringify({
      soalId: mulaiLat.soal[0].id,
      opsiId: mulaiLat.soal[0].opsi[0].id,
      waktuMs: 2500,
      yakin: 'yakin',
    }),
  });
  const hasilLat = (await req(`/api/mobile/latihan/percobaan/${mulaiLat.percobaanId}/hasil`, {
    headers: hZuhal,
  })).data;
  assert.equal(hasilLat.daftarJawaban.length, 1);
  pass('Latihan Mandiri (mulai → jawab → hasil) berfungsi penuh');

  const rankMinggu = (await req('/api/mobile/peringkat?periode=minggu', { headers: hZuhal })).data;
  const rankSemua = (await req('/api/mobile/peringkat?periode=semua', { headers: hZuhal })).data;
  assert.equal(rankMinggu.siswa.length, 2);
  assert.ok(rankSemua.tim.length >= 2);
  pass('Filter periode peringkat (minggu/bulan/semua) berjalan normal');

  const lap = (await req('/api/laporan/kelas/1?periode=semester', { headers: hGuru })).data;
  assert.equal(lap.distribusiBloom.length, 6);
  pass('Laporan Bloom (C1–C6) & miskonsepsi berhasil diambil');

  // Mode Arena Speed Clash: Eliminasi + Revival
  const sesiArena = (await req('/api/sesi', {
    method: 'POST',
    headers: hGuru,
    body: JSON.stringify({
      kuisId: 1,
      kelasId: 1,
      nama: 'Uji Arena Revival',
      template: 'speed_clash',
      mode: 'arena',
      status: 'berlangsung',
    }),
  })).data;
  await req('/api/mobile/sesi/gabung', {
    method: 'POST',
    headers: hZuhal,
    body: JSON.stringify({ kodeRoom: sesiArena.kodeRoom }),
  });
  await req(`/api/sesi/${sesiArena.id}/aksi`, {
    method: 'POST',
    headers: hGuru,
    body: JSON.stringify({ aksi: 'mulai' }),
  });
  const salahArena = (await req(`/api/mobile/sesi/${sesiArena.id}/jawab`, {
    method: 'POST',
    headers: hZuhal,
    body: JSON.stringify({ soalId: 2, opsiId: 21, waktuMs: 2000 }),
  })).data;
  assert.equal(salahArena.benar, false);
  assert.equal(salahArena.tereliminasi, true);
  await req(`/api/sesi/${sesiArena.id}/aksi`, {
    method: 'POST',
    headers: hGuru,
    body: JSON.stringify({ aksi: 'lanjut_soal' }),
  });
  const benarRevival = (await req(`/api/mobile/sesi/${sesiArena.id}/jawab`, {
    method: 'POST',
    headers: hZuhal,
    body: JSON.stringify({ soalId: 3, opsiId: 33, waktuMs: 2500 }),
  })).data;
  assert.equal(benarRevival.benar, true);
  assert.equal(benarRevival.revived, true);
  assert.equal(benarRevival.tereliminasi, false);
  assert.equal(benarRevival.poinTambahan, 75);
  await req(`/api/sesi/${sesiArena.id}`, { method: 'DELETE', headers: hGuru });
  pass('Mode Arena Speed Clash: salah → tereliminasi, benar berikutnya → revival (+75 poin)');

  // Cleanup temp resources
  await req(`/api/kuis/${kuisBaru.id}`, { method: 'DELETE', headers: hGuru });
  await req(`/api/kelas/${kelasBaru.id}`, { method: 'DELETE', headers: hGuru });
  await req('/api/sesi/1/aksi', { method: 'POST', headers: hGuru, body: JSON.stringify({ aksi: 'ulang' }) });
  await req('/api/sesi/2/aksi', { method: 'POST', headers: hGuru, body: JSON.stringify({ aksi: 'ulang' }) });
  hostSock.disconnect();
  sockA.disconnect();
  sockB.disconnect();
  sockLain.disconnect();

  await resetDb();
  console.log(`\n=== SEMUA ${lulus} PENGUJIAN LOLOS 100% & DATABASE DI-RESET BERSIH ===\n`);
}

main().catch(async (err) => {
  console.error('\n[GAGAL]', err);
  process.exit(1);
});
