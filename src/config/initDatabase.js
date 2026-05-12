import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..', '..');

const readDatabaseFile = (fileName) => {
  return readFile(path.join(rootDir, 'database', fileName), 'utf8');
};

export const initializeDatabase = async () => {
  const client = await pool.connect();

  try {
    const [schemaSql, seedSql] = await Promise.all([
      readDatabaseFile('schema.sql'),
      readDatabaseFile('seed.sql')
    ]);

    await client.query('BEGIN');
    await client.query(schemaSql);
    await client.query(seedSql);
    await client.query('COMMIT');

    console.log('Base de datos inicializada correctamente');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};
