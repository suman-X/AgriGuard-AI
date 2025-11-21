import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env';

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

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

export const analyzePlantImage = async (imageBuffer: Buffer, mimeType: string, cropType: string, location: string) => {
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

        const result = await model.generateContent([prompt, imagePart]);
        const response = await result.response;
        const text = response.text();

        // Clean markdown json code blocks if present
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonStr);
    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        throw error;
    }
};

export const getTreatmentRecommendations = async (label: string, cropType: string, severity: number, climate: string) => {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = TREATMENT_PROMPT
            .replace('{label}', label)
            .replace('{crop_type}', cropType)
            .replace('{severity}', severity.toString())
            .replace('{climate}', climate)
            .replace('farmer_pref: organic_only or standard', 'farmer_pref: standard'); // Defaulting for now

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonStr);
    } catch (error) {
        console.error("Gemini Treatment Error:", error);
        throw error;
    }
};
