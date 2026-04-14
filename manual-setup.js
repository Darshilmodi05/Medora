const { Pool } = require('pg');
require('dotenv').config();

async function setup() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('Connecting to database...');
    await pool.query('SELECT 1');
    console.log('Connected!');

    console.log('Creating tables...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        clerk_id VARCHAR(255) UNIQUE,
        credits INTEGER
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        notes TEXT NOT NULL,
        doctor_specialist VARCHAR(255) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        session_id INTEGER NOT NULL,
        sender VARCHAR(50) NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS doctors (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        specialization VARCHAR(255) NOT NULL,
        profile_image VARCHAR(500),
        bio TEXT,
        weekly_availability JSONB DEFAULT '[]'::jsonb
      )
    `);

    console.log('✅ Tables created successfully!');

    console.log('Seeding doctors with schedules...');
    const defaultSchedule = JSON.stringify([
      { day: 'Monday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
      { day: 'Tuesday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
      { day: 'Wednesday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
      { day: 'Thursday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
      { day: 'Friday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
      { day: 'Saturday', slots: ['10:00', '11:00', '12:00'] }
    ]);

    const doctors = [
      ['Dr. Sarah Johnson', 'jaguwalazeel@gmail.com', 'General Physician'],
      ['Dr. Rajesh Mehta', 'jaguwalatina@gmail.com', 'Pediatrician'],
      ['Dr. Emily Carter', 'emily@gmail.com', 'Dermatologist'],
      ['Dr. Anil Sharma', 'anil@gmail.com', 'Cardiologist'],
      ['Dr. Priya Verma', 'priya@gmail.com', 'Psychologist'],
      ['Dr. Amit Singh', 'amit@gmail.com', 'Nutritionist'],
      ['Dr. Neha Rao', 'neha@gmail.com', 'ENT Specialist'],
      ['Dr. Vikram Desai', 'vikram@gmail.com', 'Orthopedic'],
      ['Dr. Meenal Joshi', 'meenal@gmail.com', 'Gynecologist'],
      ['Dr. Alex Thomas', 'alex@gmail.com', 'Dentist']
    ];

    for (const d of doctors) {
      await pool.query(
        `INSERT INTO doctors (name, email, specialization, weekly_availability) 
         VALUES ($1, $2, $3, $4::jsonb) 
         ON CONFLICT (email) DO UPDATE SET weekly_availability = $4::jsonb`,
        [...d, defaultSchedule]
      );
    }
    console.log('✅ Doctors seeded with schedules!');
  } catch (err) {
    console.error('❌ Setup failed:', err);
  } finally {
    await pool.end();
  }
}

setup();
