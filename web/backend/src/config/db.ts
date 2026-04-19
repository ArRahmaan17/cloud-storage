import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'cloud_storage',
});

// Simple query helper
export const query = (text: string, params?: any[]) => pool.query(text, params);

// Quick DB health check
export const connectDB = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Connected to Database');
    client.release();
  } catch (error) {
    console.error('❌ Database connection error', error);
  }
};
