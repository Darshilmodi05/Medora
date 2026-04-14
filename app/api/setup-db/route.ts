import { NextResponse } from "next/server";
import { Pool } from "pg";
import dns from "dns";

// Fix DNS resolution for Neon on restrictive networks  
try {
  dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);
} catch (e) {}

export async function GET() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ error: "DATABASE_URL not set" }, { status: 500 });
    }

    console.log("Starting DB setup with pg pool...");

    // Helper for simple queries
    const runQuery = (q: string) => pool.query(q);

    await runQuery(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        clerk_id VARCHAR(255) UNIQUE,
        credits INTEGER
      )
    `);

    await runQuery(`
      CREATE TABLE IF NOT EXISTS sessions (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        notes TEXT NOT NULL,
        doctor_specialist VARCHAR(255) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    await runQuery(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        session_id INTEGER NOT NULL,
        sender VARCHAR(50) NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    await runQuery(`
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

    await runQuery(`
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
      )
    `);

    await runQuery(`
      CREATE TABLE IF NOT EXISTS video_calls (
        id SERIAL PRIMARY KEY,
        appointment_id INTEGER NOT NULL,
        start_time TIMESTAMPTZ DEFAULT NOW(),
        end_time TIMESTAMPTZ,
        recording_url VARCHAR(500)
      )
    `);

    await runQuery(`
      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        appointment_id INTEGER NOT NULL,
        amount INTEGER NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    // Seed doctors
    const countRes = await runQuery(`SELECT COUNT(*) as count FROM doctors`);
    const doctorCount = parseInt(countRes.rows[0].count, 10);

    if (doctorCount === 0) {
      const defaultSchedule = JSON.stringify([
        { day: 'Monday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
        { day: 'Tuesday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
        { day: 'Wednesday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
        { day: 'Thursday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
        { day: 'Friday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
        { day: 'Saturday', slots: ['10:00', '11:00', '12:00'] }
      ]);

      const doctors = [
        ['Dr. Sarah Johnson', 'jaguwalazeel@gmail.com', 'General Physician', '/doctor1.png', 'Experienced GP with 10+ years in family medicine.'],
        ['Dr. Rajesh Mehta', 'jaguwalatina@gmail.com', 'Pediatrician', '/doctor2.png', 'Specialist in child healthcare and vaccinations.'],
        ['Dr. Emily Carter', 'emily@gmail.com', 'Dermatologist', '/doctor3.png', 'Expert in skin, hair, and nail treatments.'],
        ['Dr. Anil Sharma', 'anil@gmail.com', 'Cardiologist', '/doctor4.png', 'Heart specialist with 15+ years of experience.'],
        ['Dr. Priya Verma', 'priya@gmail.com', 'Psychologist', '/doctor5.png', 'Mental health expert focused on therapy and counseling.'],
        ['Dr. Amit Singh', 'amit@gmail.com', 'Nutritionist', '/doctor6.png', 'Diet and nutrition expert for healthy living.'],
        ['Dr. Neha Rao', 'neha@gmail.com', 'ENT Specialist', '/doctor7.png', 'Specialist in ear, nose, and throat disorders.'],
        ['Dr. Vikram Desai', 'vikram@gmail.com', 'Orthopedic', '/doctor8.png', 'Bone and joint specialist with surgical experience.'],
        ['Dr. Meenal Joshi', 'meenal@gmail.com', 'Gynecologist', '/doctor9.png', 'Womens health expert with focus on prenatal care.'],
        ['Dr. Alex Thomas', 'alex@gmail.com', 'Dentist', '/doctor10.png', 'General dentist for oral hygiene and procedures.']
      ];

      for (const d of doctors) {
        await pool.query(
          `INSERT INTO doctors (name, email, specialization, profile_image, bio, weekly_availability) 
           VALUES ($1, $2, $3, $4, $5, $6::jsonb) 
           ON CONFLICT (email) DO NOTHING`,
          [...d, defaultSchedule]
        );
      }

      return NextResponse.json({
        success: true,
        message: "✅ All 7 tables created and 10 doctors seeded with schedules!"
      });
    }

    // Update existing doctors if they have no schedule
    const defaultSchedule = JSON.stringify([
      { day: 'Monday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
      { day: 'Tuesday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
      { day: 'Wednesday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
      { day: 'Thursday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
      { day: 'Friday', slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
      { day: 'Saturday', slots: ['10:00', '11:00', '12:00'] }
    ]);

    await pool.query(
      "UPDATE doctors SET weekly_availability = $1 WHERE weekly_availability = '[]'::jsonb OR weekly_availability IS NULL",
      [defaultSchedule]
    );

    return NextResponse.json({
      success: true,
      message: `✅ All 7 tables verified and ${doctorCount} doctor schedules updated!`
    });

  } catch (err: any) {
    console.error("❌ Setup DB Error:", err);
    return NextResponse.json(
      { error: err?.message || "Setup failed", detail: String(err) },
      { status: 500 }
    );
  } finally {
    await pool.end();
  }
}
