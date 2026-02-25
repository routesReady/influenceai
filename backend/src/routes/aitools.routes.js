import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import {
  repurposeContent, generateCommentReplies, generateHooks,
  buildPersona, generateVideoTitles, analyzeCompetitor,
  calculateEngagement, getTrends, generateCalendar,
} from '../controllers/aitools.controller.js';

const router = Router();
router.use(protect);

router.post('/repurpose',      repurposeContent);
router.post('/comment-reply',  generateCommentReplies);
router.post('/hooks',          generateHooks);
router.post('/persona',        buildPersona);
router.post('/video-title',    generateVideoTitles);
router.post('/competitor',     analyzeCompetitor);
router.post('/engagement',     calculateEngagement);
router.post('/trends',         getTrends);
router.post('/calendar',       generateCalendar);

export default router;
