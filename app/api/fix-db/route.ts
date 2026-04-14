import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { sql } from "drizzle-orm";

export async function GET() {
  try {
    console.log("Starting DB fix via API...");
    
    // Create users table if missing
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        clerk_id VARCHAR(255) UNIQUE,
        credits INTEGER
      )
    `);

    // Create sessions table if missing
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS sessions (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        notes TEXT NOT NULL,
        doctor_specialist VARCHAR(255) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    // Create messages table if missing
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        session_id INTEGER NOT NULL,
        sender VARCHAR(50) NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    // Fix sessions table column type just in case
    await db.execute(sql`ALTER TABLE sessions ALTER COLUMN user_id TYPE varchar(255)`);
    console.log("Fixed sessions.user_id");

    return NextResponse.json({ success: true, message: "Database schema verified and updated successfully" });
  } catch (error: any) {
    console.error("DB fix error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
