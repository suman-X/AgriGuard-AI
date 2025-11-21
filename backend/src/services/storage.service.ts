import { createClient } from '@supabase/supabase-js';
import { env } from '../config/env';

// Initialize Supabase client
// Note: For backend upload, we might need service role key if RLS is strict, 
// but user provided ANON key. We'll try with ANON key, assuming bucket is public or allows anon uploads.
const supabaseUrl = env.POSTGRESQL_URL.split('@')[1].split(':')[0].replace('db.', 'https://').replace('.supabase.co', '.supabase.co'); // Hacky parsing, better to ask for URL
// Actually, the user provided POSTGRESQL_URL and SUPABASE_APIKEY_ANON_PUBLIC.
// The project URL is usually derived or provided.
// Let's try to derive it from the DB URL host: db.iznttvduuxgpldczwatg.supabase.co -> https://iznttvduuxgpldczwatg.supabase.co
const projectRef = 'iznttvduuxgpldczwatg';
const supabaseProjectUrl = `https://${projectRef}.supabase.co`;

const supabase = createClient(supabaseProjectUrl, env.SUPABASE_APIKEY_ANON_PUBLIC || '');

export const uploadImage = async (file: Express.Multer.File) => {
    try {
        const fileName = `${Date.now()}-${file.originalname}`;
        const { data, error } = await supabase.storage
            .from('images') // Assuming bucket name 'images'
            .upload(fileName, file.buffer, {
                contentType: file.mimetype,
            });

        if (error) {
            throw error;
        }

        const { data: publicUrlData } = supabase.storage
            .from('images')
            .getPublicUrl(fileName);

        return publicUrlData.publicUrl;
    } catch (error) {
        console.error("Storage Upload Error:", error);
        // Return null or throw depending on strictness. 
        // For MVP, if storage fails, we might still want to analyze.
        return null;
    }
};
