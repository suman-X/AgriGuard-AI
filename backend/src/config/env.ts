import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
    PORT: z.string().default('3001'),
    GEMINI_API_KEY: z.string().min(1, "GEMINI_API_KEY is required"),
    POSTGRESQL_URL: z.string().min(1, "POSTGRESQL_URL is required"),
    SUPABASE_APIKEY_ANON_PUBLIC: z.string().optional(), // Optional for backend if using admin key or just storage
    OPENWEATHER_API_KEY: z.string().min(1, "OPENWEATHER_API_KEY is required"),
    JWT_SECRET_KEY: z.string().min(1, "JWT_SECRET_KEY is required"),
});

export const env = envSchema.parse(process.env);
