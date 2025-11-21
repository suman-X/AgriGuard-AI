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
exports.startWorker = void 0;
const gemini_service_1 = require("./services/gemini.service");
const weather_service_1 = require("./services/weather.service");
const db_1 = require("./db");
const queue_service_1 = require("./services/queue.service");
const processAnalysis = (job) => __awaiter(void 0, void 0, void 0, function* () {
    const { id, imageBuffer, mimeType, cropType, location, imageUrl } = job.data;
    try {
        // Update status to processing
        yield db_1.db.query('UPDATE analyses SET status = $1 WHERE id = $2', ['processing', id]);
        // 1. Analyze with Gemini
        // Reconstruct buffer from data (Redis stores as JSON/string)
        const buffer = Buffer.from(imageBuffer.data);
        const diagnosis = yield (0, gemini_service_1.analyzePlantImage)(buffer, mimeType, cropType, location);
        // 2. Get Treatment
        const treatment = yield (0, gemini_service_1.getTreatmentRecommendations)(diagnosis.label, cropType, diagnosis.severity, location // Using location as proxy for climate for now
        );
        // 3. Get Weather Risk
        const weather = yield (0, weather_service_1.getWeather)(location);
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
        yield db_1.db.query('UPDATE analyses SET status = $1, result = $2 WHERE id = $3', ['completed', finalResult, id]);
        return finalResult;
    }
    catch (error) {
        console.error(`Job ${id} failed:`, error);
        yield db_1.db.query('UPDATE analyses SET status = $1, result = $2 WHERE id = $3', ['failed', { error: error.message }, id]);
        throw error;
    }
});
const startWorker = () => {
    (0, queue_service_1.setupWorker)(processAnalysis);
    console.log('Worker started');
};
exports.startWorker = startWorker;
