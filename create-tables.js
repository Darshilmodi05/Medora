const { Pool } = require('pg');
require('dotenv').config({ path: '.env' });

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false,
    },
});

const sql = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  credits INTEGER
);

CREATE TABLE IF NOT EXISTS sessions (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  notes TEXT NOT NULL,
  doctor_specialist VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  session_id INTEGER NOT NULL,
  sender VARCHAR(50) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS doctors (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  specialization VARCHAR(255) NOT NULL,
  profile_image VARCHAR(500),
  bio TEXT,
  weekly_availability JSONB DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS appointments (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  patient_name VARCHAR(255),
  patient_email VARCHAR(255),
  doctor_id INTEGER NOT NULL,
  session_id INTEGER NOT NULL,
  date TIMESTAMPTZ NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  video_link VARCHAR(500),
  slot_time TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS video_calls (
  id SERIAL PRIMARY KEY,
  appointment_id INTEGER NOT NULL,
  start_time TIMESTAMPTZ DEFAULT NOW(),
  end_time TIMESTAMPTZ,
  recording_url VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  appointment_id INTEGER NOT NULL,
  amount INTEGER NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
`;

async function run() {
    try {
        console.log("Creating tables...");
        await pool.query(sql);
        console.log("✅ Tables created successfully!");
    } catch (err) {
        console.error("❌ Error creating tables:", err.message);
    } finally {
        await pool.end();
    }
}

run();
