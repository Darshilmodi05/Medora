import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

// Fix DNS resolution for Neon on restrictive networks
import dns from 'dns';
try {
  dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
} catch (e) {
  console.warn("Could not set custom DNS servers:", e);
}

const getUrl = () => {
  const url = process.env.DATABASE_URL || '';
  return url.trim().replace(/['"]/g, '');
};

const pool = new Pool({
  connectionString: getUrl(),
  ssl: { rejectUnauthorized: false }
});

export const db = drizzle(pool, { schema });

export const getDb = () => db;
