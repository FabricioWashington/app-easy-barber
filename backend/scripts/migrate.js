require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function migrate() {
  const migrationsDir = path.join(__dirname, '../migrations');
  const files = fs.readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  if (!files.length) {
    console.log('Nenhuma migration encontrada.');
    await pool.end();
    return;
  }

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    console.log(`Rodando ${file}...`);
    try {
      await pool.query(sql);
      console.log(`✅ ${file} OK`);
    } catch (err) {
      console.error(`❌ ${file} — ${err.message}`);
      await pool.end();
      process.exit(1);
    }
  }

  await pool.end();
}

migrate();
