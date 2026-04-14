const { neon } = require('@neondatabase/serverless');
require('dotenv').config();

async function listTables() {
  try {
    const sql = neon(process.env.DATABASE_URL);
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `;
    console.log('Tables in DB:', tables);
  } catch (err) {
    console.error('Failed to list tables:', err);
  }
}

listTables();
