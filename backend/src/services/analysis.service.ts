import { Request, Response } from 'express';
import { db } from '../db';
import { analysisQueue } from './queue.service';
import { uploadImage } from './storage.service';

export const analyzeImage = async (req: Request, res: Response) => {
    try {
        console.log('Received upload request');
        
        if (!req.file) {
            console.log('No file in request');
            return res.status(400).json({ error: 'No image file provided' });
        }

        console.log('File received:', req.file.originalname, req.file.size, 'bytes');
        const { cropType, location } = req.body;

        // 1. Upload to Supabase (Async or Sync? Sync is safer for URL)
        console.log('Uploading to storage...');
        const imageUrl = await uploadImage(req.file);
        console.log('Storage upload result:', imageUrl);

        // 2. Create DB Entry
        console.log('Creating database entry...');
        try {
            const result = await db.query(
                'INSERT INTO analyses (image_url, crop_type, location) VALUES ($1, $2, $3) RETURNING id',
                [imageUrl, cropType, location]
            );
            const id = result.rows[0].id;
            console.log('Database entry created with ID:', id);

            // 3. Add to Queue
            console.log('Adding to analysis queue...');
            await analysisQueue.add('analyze', {
                id,
                imageBuffer: req.file.buffer, // Pass buffer to worker (careful with Redis size limits, but ok for MVP)
                mimeType: req.file.mimetype,
                cropType,
                location,
                imageUrl
            });

            res.json({ message: 'Analysis started', id });
        } catch (dbError: any) {
            console.error('Database error:', dbError.message);
            // If DB fails, still try to process with a temp ID
            const tempId = Date.now().toString();
            console.log('Using temporary ID:', tempId);
            
            await analysisQueue.add('analyze', {
                id: tempId,
                imageBuffer: req.file.buffer,
                mimeType: req.file.mimetype,
                cropType,
                location,
                imageUrl
            });
            
            res.json({ message: 'Analysis started (temp)', id: tempId, warning: 'Database unavailable' });
        }
    } catch (error: any) {
        console.error('Analysis error:', error);
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
};

export const getResult = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const result = await db.query('SELECT * FROM analyses WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Analysis not found' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Database error' });
    }
};
