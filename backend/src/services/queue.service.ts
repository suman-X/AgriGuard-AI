import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import { env } from '../config/env';

// Redis connection
const connection = new IORedis({
    maxRetriesPerRequest: null,
    host: 'localhost',
    port: 6379,
    lazyConnect: true,
    retryStrategy: (times) => {
        if (times > 3) {
            console.error('Redis connection failed after 3 retries');
            return null; // Stop retrying
        }
        return Math.min(times * 100, 3000);
    }
});

connection.on('error', (err) => {
    console.error('Redis connection error:', err.message);
});

connection.on('ready', () => {
    console.log('✓ Redis connected successfully');
});

export const analysisQueue = new Queue('analysis-queue', { connection });

// Worker setup would go here or in a separate worker process
// For MVP, we might process inline or in the same process
export const setupWorker = (processor: any) => {
    const worker = new Worker('analysis-queue', processor, { 
        connection,
        autorun: false // Don't start automatically
    });

    worker.on('completed', job => {
        console.log(`Job ${job.id} completed`);
    });

    worker.on('failed', (job, err) => {
        console.log(`Job ${job?.id} failed: ${err.message}`);
    });
    
    worker.on('error', err => {
        console.error('Worker error:', err.message);
    });

    // Start the worker
    worker.run().catch(err => {
        console.error('Failed to start worker:', err.message);
    });

    return worker;
};
