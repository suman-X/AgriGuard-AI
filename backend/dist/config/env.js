"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const zod_1 = require("zod");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const envSchema = zod_1.z.object({
    PORT: zod_1.z.string().default('3001'),
    GEMINI_API_KEY: zod_1.z.string().min(1, "GEMINI_API_KEY is required"),
    POSTGRESQL_URL: zod_1.z.string().min(1, "POSTGRESQL_URL is required"),
    SUPABASE_APIKEY_ANON_PUBLIC: zod_1.z.string().optional(), // Optional for backend if using admin key or just storage
    OPENWEATHER_API_KEY: zod_1.z.string().min(1, "OPENWEATHER_API_KEY is required"),
    JWT_SECRET_KEY: zod_1.z.string().min(1, "JWT_SECRET_KEY is required"),
});
exports.env = envSchema.parse(process.env);
