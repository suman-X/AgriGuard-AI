import { Pool } from 'pg';
import { env } from '../config/env';
import fs from 'fs';
import path from 'path';

const pool = new Pool({
    connectionString: env.POSTGRESQL_URL,
    ssl: { rejectUnauthorized: false }, // Required for Supabase
    connectionTimeoutMillis: 5000, // 5 second timeout
});

export const initDB = async () => {
    try {
        await pool.connect();
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        await pool.query(schema);
        console.log('Database initialized successfully');
    } catch (error: any) {
        console.error('Database initialization error:', error.message);
        console.log('Application will continue without database connection');
        // Don't throw error - allow app to continue
    }
};

export const db = pool;
