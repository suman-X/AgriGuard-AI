import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { env } from './config/env';
import analysisRoutes from './routes/analysis.routes';
import { initDB } from './db';
import { startWorker } from './worker';

dotenv.config();

// Global error handlers
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    // Don't exit the process
});

process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    // Don't exit the process
});

const app = express();
const PORT = env.PORT || 3001;

app.use(cors({
    origin: true, // Allow any origin
    credentials: true
}));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
    next();
});

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Routes
app.use('/api/analysis', analysisRoutes);

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'smart-pest-backend' });
});

const server = app.listen(PORT, () => {
    console.log(`✓ Server successfully started on http://localhost:${PORT}`);
    console.log(`✓ Health check: http://localhost:${PORT}/health`);
    console.log(`✓ API endpoint: http://localhost:${PORT}/api/analysis/upload`);
});

// Initialize services after server starts
(async () => {
    try {
        await initDB();
        startWorker();
        console.log('✓ All services initialized');
    } catch (error: any) {
        console.error('⚠ Initialization error:', error.message);
        console.log('⚠ Server will continue running with limited functionality');
    }
})();

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, closing server...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});
