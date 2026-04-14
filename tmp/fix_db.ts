import { Client } from 'pg';
import 'dotenv/config';

async function fix() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });
  
  await client.connect();
  console.log("Connected to DB.");

  console.log("Fixing sessions table...");
  try {
    await client.query('ALTER TABLE sessions ALTER COLUMN user_id TYPE varchar(255)');
    console.log("Successfully changed sessions.user_id to varchar(255)");
  } catch (err) {
    console.log("Error fixing sessions:", err);
  }

  console.log("Fixing appointments table...");
  try {
    await client.query('ALTER TABLE appointments ALTER COLUMN user_id TYPE varchar(255)');
    console.log("Successfully changed appointments.user_id to varchar(255)");
  } catch (err) {
    console.log("Error fixing appointments:", err);
  }

  console.log("Fixing users.clerk_id constraint if needed...");
  try {
    await client.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS clerk_id varchar(255)');
    await client.query('ALTER TABLE users DROP CONSTRAINT IF EXISTS users_clerk_id_unique');
    await client.query('ALTER TABLE users ADD CONSTRAINT users_clerk_id_unique UNIQUE(clerk_id)');
    console.log("Successfully ensured users.clerk_id and its uniqueness");
  } catch (err) {
    console.log("Error fixing users:", err);
  }

  await client.end();
}

fix();
