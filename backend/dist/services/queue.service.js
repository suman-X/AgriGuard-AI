"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupWorker = exports.analysisQueue = void 0;
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
// Redis connection
const connection = new ioredis_1.default({
    maxRetriesPerRequest: null,
    // If user didn't provide REDIS_URL, we assume localhost or mock
    // For this environment, we'll assume localhost default if not specified
    host: 'localhost',
    port: 6379
});
exports.analysisQueue = new bullmq_1.Queue('analysis-queue', { connection });
// Worker setup would go here or in a separate worker process
// For MVP, we might process inline or in the same process
const setupWorker = (processor) => {
    const worker = new bullmq_1.Worker('analysis-queue', processor, { connection });
    worker.on('completed', job => {
        console.log(`Job ${job.id} completed`);
    });
    worker.on('failed', (job, err) => {
        console.log(`Job ${job === null || job === void 0 ? void 0 : job.id} failed: ${err.message}`);
    });
    return worker;
};
exports.setupWorker = setupWorker;
