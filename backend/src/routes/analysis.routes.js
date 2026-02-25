// analysis.routes.js
import { Router } from 'express';
import { analyzeImage, getAnalysis, regenerateCaptions } from '../controllers/analysis.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { analysisLimiter } from '../middleware/rateLimiter.js';

const router = Router();
router.use(protect);
router.post('/:imageId',                     analysisLimiter, analyzeImage);
router.get('/:imageId',                      getAnalysis);
router.post('/:imageId/regenerate-captions', analysisLimiter, regenerateCaptions);
export default router;
