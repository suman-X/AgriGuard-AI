import { Job } from 'bullmq';
import { analyzePlantImage, getTreatmentRecommendations } from './services/gemini.service';
import { getWeather } from './services/weather.service';
import { db } from './db';
import { setupWorker } from './services/queue.service';

const processAnalysis = async (job: Job) => {
    const { id, imageBuffer, mimeType, cropType, location, imageUrl } = job.data;

    try {
        // Update status to processing
        await db.query('UPDATE analyses SET status = $1 WHERE id = $2', ['processing', id]);

        // 1. Analyze with Gemini
        // Reconstruct buffer from data (Redis stores as JSON/string)
        const buffer = Buffer.from(imageBuffer.data);
        const diagnosis = await analyzePlantImage(buffer, mimeType, cropType, location);

        // 2. Get Treatment
        const treatment = await getTreatmentRecommendations(
            diagnosis.label,
            cropType,
            diagnosis.severity,
            location // Using location as proxy for climate for now
        );

        // 3. Get Weather Risk
        const weather = await getWeather(location);
        // Simple risk logic
        const risk = {
            alert: weather.humidity > 80 && weather.temp > 25 ? "High Fungal Risk" : "Low Risk",
            weather
        };

        // 4. Save Result
        const finalResult = {
            diagnosis,
            treatment,
            risk
        };

        await db.query('UPDATE analyses SET status = $1, result = $2 WHERE id = $3', ['completed', finalResult, id]);

        return finalResult;
    } catch (error: any) {
        console.error(`Job ${id} failed:`, error);
        await db.query('UPDATE analyses SET status = $1, result = $2 WHERE id = $3', ['failed', { error: error.message }, id]);
        throw error;
    }
};

export const startWorker = () => {
    try {
        setupWorker(processAnalysis);
        console.log('✓ Worker started successfully');
    } catch (error: any) {
        console.error('✗ Worker initialization error:', error.message);
        throw error; // Let the caller handle it
    }
};
