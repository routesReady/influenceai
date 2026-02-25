import { Router } from 'express';
import { connectAccount, disconnectAccount, getAccounts, postToSocial } from '../controllers/social.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();
router.use(protect);
router.get('/accounts',                  getAccounts);
router.post('/connect',                  connectAccount);
router.delete('/disconnect/:platform',   disconnectAccount);
router.post('/post/:imageId',            postToSocial);
export default router;
