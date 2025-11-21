"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadImage = void 0;
const supabase_js_1 = require("@supabase/supabase-js");
const env_1 = require("../config/env");
// Initialize Supabase client
// Note: For backend upload, we might need service role key if RLS is strict, 
// but user provided ANON key. We'll try with ANON key, assuming bucket is public or allows anon uploads.
const supabaseUrl = env_1.env.POSTGRESQL_URL.split('@')[1].split(':')[0].replace('db.', 'https://').replace('.supabase.co', '.supabase.co'); // Hacky parsing, better to ask for URL
// Actually, the user provided POSTGRESQL_URL and SUPABASE_APIKEY_ANON_PUBLIC.
// The project URL is usually derived or provided.
// Let's try to derive it from the DB URL host: db.iznttvduuxgpldczwatg.supabase.co -> https://iznttvduuxgpldczwatg.supabase.co
const projectRef = 'iznttvduuxgpldczwatg';
const supabaseProjectUrl = `https://${projectRef}.supabase.co`;
const supabase = (0, supabase_js_1.createClient)(supabaseProjectUrl, env_1.env.SUPABASE_APIKEY_ANON_PUBLIC || '');
const uploadImage = (file) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const fileName = `${Date.now()}-${file.originalname}`;
        const { data, error } = yield supabase.storage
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
    }
    catch (error) {
        console.error("Storage Upload Error:", error);
        // Return null or throw depending on strictness. 
        // For MVP, if storage fails, we might still want to analyze.
        return null;
    }
});
exports.uploadImage = uploadImage;
