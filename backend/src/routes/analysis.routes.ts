import { Router } from 'express';
import multer from 'multer';
import { analyzeImage, getResult } from '../services/analysis.service';

const router = Router();
const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
    }
});

router.post('/upload', upload.single('image'), analyzeImage);
router.get('/result/:id', getResult);

export default router;
