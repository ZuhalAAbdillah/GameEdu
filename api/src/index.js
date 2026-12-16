/* global process */
import 'dotenv/config';
import http from 'node:http';
import cors from 'cors';
import express from 'express';
import { errorHandler } from './middleware/errorHandler.js';
import { pasangRealtime } from './realtime/index.js';
import authRoutes from './routes/auth.routes.js';
import kuisRoutes from './routes/kuis.routes.js';
import soalRoutes from './routes/soal.routes.js';
import kelasRoutes from './routes/kelas.routes.js';
import siswaRoutes from './routes/siswa.routes.js';
import sesiRoutes from './routes/sesi.routes.js';
import laporanRoutes from './routes/laporan.routes.js';
import mobileRoutes from './routes/mobile.routes.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    maxAge: 600,
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ data: { status: 'ok', realtime: true }, pesan: 'API DOLAN aktif.' });
});

app.use('/api/auth', authRoutes);
app.use('/api/kuis', kuisRoutes);
app.use('/api/soal', soalRoutes);
app.use('/api/kelas', kelasRoutes);
app.use('/api/siswa', siswaRoutes);
app.use('/api/sesi', sesiRoutes);
app.use('/api/laporan', laporanRoutes);
app.use('/api/mobile', mobileRoutes);

app.use((_req, res) => {
  res.status(404).json({ data: null, pesan: 'Endpoint tidak ditemukan.' });
});

app.use(errorHandler);

const server = http.createServer(app);
pasangRealtime(server);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`API DOLAN (REST + Socket.io) berjalan di http://localhost:${PORT}`);
});
