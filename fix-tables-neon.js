const { neon } = require('@neondatabase/serverless');
require('dotenv').config();

async function run() {
  const url = process.env.DATABASE_URL;
  console.log('Using URL:', url);
  const sql = neon(url);
  try {
    console.log('Attempting to create tables...');
    await sql`
      CREATE TABLE IF NOT EXISTS sessions (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        notes TEXT NOT NULL,
        doctor_specialist VARCHAR(255) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
    console.log('✅ Sessions table checked/created');
    
    await sql`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        session_id INTEGER NOT NULL,
        sender VARCHAR(50) NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
    console.log('✅ Messages table checked/created');
    
    console.log('All tables verified.');
  } catch (err) {
    console.error('❌ Error during table creation:', err);
  }
}

run();
