/* global process */
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function jalankan() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS ?? process.env.DB_PASSWORD ?? '',
    multipleStatements: true,
  });

  try {
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');

    await conn.query(schemaSql);
    await conn.query(seedSql);

    const [rows] = await conn.query(
      'SELECT id, nama, email FROM dolan.guru'
    );
    console.log('Database dolan (12 tabel) & data awal siap. Akun guru:', rows);
  } finally {
    await conn.end();
  }
}

jalankan().catch((err) => {
  console.error('Gagal setup database:', err.message);
  process.exit(1);
});
