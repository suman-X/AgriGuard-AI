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
exports.getTreatmentRecommendations = exports.analyzePlantImage = void 0;
const generative_ai_1 = require("@google/generative-ai");
const env_1 = require("../config/env");
const genAI = new generative_ai_1.GoogleGenerativeAI(env_1.env.GEMINI_API_KEY);
const PEST_DETECTION_PROMPT = `
You are an expert agronomist + entomologist.
Given the attached image of a plant leaf:

CROP_TYPE: {crop_type}
LOCATION: {location}

TASK:
1. Identify pest/disease (primary diagnosis).
2. Provide confidence (0-100%).
3. Estimate severity (0-100).
4. List visible symptoms.
5. Provide top 3 alternative possibilities with probability.
6. Return strictly in JSON:

{
  "label": "...",
  "confidence": 0-100,
  "severity": 0-100,
  "symptoms": [...],
  "alternatives": [
    {"label": "...", "prob": ...},
    {"label": "...", "prob": ...},
    {"label": "...", "prob": ...}
  ]
}
`;
const TREATMENT_PROMPT = `
You are an agronomy specialist generating safe and actionable treatment steps.

INPUT:
pest_label: {label}
crop_type: {crop_type}
severity: {severity}
location_climate: {climate}
farmer_pref: organic_only or standard

TASK:
1. Give 3 high-impact actions.
2. Provide chemical dosage ONLY if severity > 35 AND farmer_pref != organic.
3. Provide organic alternatives always.
4. Provide long-term prevention.
5. Output in JSON:

{
  "summary": "...",
  "steps": [...],
  "chemical_options": [...],
  "organic_options": [...],
  "prevention": [...]
}
`;
const analyzePlantImage = (imageBuffer, mimeType, cropType, location) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Using 1.5 Flash as proxy for "Gemini 3 Vision" if not available, or update model name
        const prompt = PEST_DETECTION_PROMPT
            .replace('{crop_type}', cropType)
            .replace('{location}', location);
        const imagePart = {
            inlineData: {
                data: imageBuffer.toString('base64'),
                mimeType
            },
        };
        const result = yield model.generateContent([prompt, imagePart]);
        const response = yield result.response;
        const text = response.text();
        // Clean markdown json code blocks if present
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonStr);
    }
    catch (error) {
        console.error("Gemini Analysis Error:", error);
        throw error;
    }
});
exports.analyzePlantImage = analyzePlantImage;
const getTreatmentRecommendations = (label, cropType, severity, climate) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = TREATMENT_PROMPT
            .replace('{label}', label)
            .replace('{crop_type}', cropType)
            .replace('{severity}', severity.toString())
            .replace('{climate}', climate)
            .replace('farmer_pref: organic_only or standard', 'farmer_pref: standard'); // Defaulting for now
        const result = yield model.generateContent(prompt);
        const response = yield result.response;
        const text = response.text();
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonStr);
    }
    catch (error) {
        console.error("Gemini Treatment Error:", error);
        throw error;
    }
});
exports.getTreatmentRecommendations = getTreatmentRecommendations;
