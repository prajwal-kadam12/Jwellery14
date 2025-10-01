import dotenv from 'dotenv';
dotenv.config();

import * as schema from "@shared/schema";

// Check for PostgreSQL DATABASE_URL
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL environment variable must be set for PostgreSQL connection",
  );
}

// Initialize database connection based on environment
async function initializeDatabase() {
  if (process.env.DATABASE_URL!.includes('neon.tech')) {
    // Neon serverless Pool for cloud (Replit) - supports prepared statements
    const { Pool, neonConfig } = await import('@neondatabase/serverless');
    const { drizzle } = await import('drizzle-orm/neon-serverless');
    const ws = await import('ws');
    
    // Configure WebSocket for Node.js environment
    neonConfig.webSocketConstructor = ws.default;
    
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    return drizzle(pool, { schema });
  } else {
    // Standard PostgreSQL driver for local development
    const { Pool } = await import('pg');
    const { drizzle } = await import('drizzle-orm/node-postgres');
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
    return drizzle(pool, { schema });
  }
}

// Export database instance as a promise
export const db = await initializeDatabase();
