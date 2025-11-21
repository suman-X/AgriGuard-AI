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
exports.getResult = exports.analyzeImage = void 0;
const db_1 = require("../db");
const queue_service_1 = require("./queue.service");
const storage_service_1 = require("./storage.service");
const analyzeImage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }
        const { cropType, location } = req.body;
        // 1. Upload to Supabase (Async or Sync? Sync is safer for URL)
        const imageUrl = yield (0, storage_service_1.uploadImage)(req.file);
        // 2. Create DB Entry
        const result = yield db_1.db.query('INSERT INTO analyses (image_url, crop_type, location) VALUES ($1, $2, $3) RETURNING id', [imageUrl, cropType, location]);
        const id = result.rows[0].id;
        // 3. Add to Queue
        yield queue_service_1.analysisQueue.add('analyze', {
            id,
            imageBuffer: req.file.buffer, // Pass buffer to worker (careful with Redis size limits, but ok for MVP)
            mimeType: req.file.mimetype,
            cropType,
            location,
            imageUrl
        });
        res.json({ message: 'Analysis started', id });
    }
    catch (error) {
        console.error('Analysis error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
exports.analyzeImage = analyzeImage;
const getResult = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        const result = yield db_1.db.query('SELECT * FROM analyses WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Analysis not found' });
        }
        res.json(result.rows[0]);
    }
    catch (error) {
        res.status(500).json({ error: 'Database error' });
    }
});
exports.getResult = getResult;
