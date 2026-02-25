// auth.routes.js
import { Router } from 'express';
import { register, login, getMe, updateProfile } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();
router.post('/register', authLimiter, register);
router.post('/login',    authLimiter, login);
router.get('/me',        protect, getMe);
router.patch('/update',  protect, updateProfile);
export default router;
