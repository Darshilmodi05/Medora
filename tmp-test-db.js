const { neon } = require('@neondatabase/serverless');
require('dotenv').config();

async function test() {
  try {
    const url = (process.env.DATABASE_URL || '').trim().replace(/['"]/g, '');
    console.log('Testing Clean URL:', url);
    const sql = neon(url);
    const result = await sql`SELECT 1 as result`;
    console.log('Connection successful:', result);
  } catch (err) {
    console.error('Connection failed:', err);
  }
}

test();
