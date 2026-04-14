const { Pool } = require('@neondatabase/serverless');
const { drizzle } = require('drizzle-orm/neon-serverless');
require('dotenv').config();
const ws = require('ws');

async function test() {
  const url = (process.env.DATABASE_URL || '').trim().replace(/['"]/g, '');
  const pool = new Pool({ connectionString: url, webSocketConstructor: ws });
  try {
    const res = await pool.query('SELECT 1 as result');
    console.log('Connection successful:', res.rows[0]);
  } catch (err) {
    console.error('Connection failed:', err);
  } finally {
    await pool.end();
  }
}

test();
