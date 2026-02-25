import { Router } from 'express';
import { uploadImage, getImages, getImage, deleteImage, toggleSave } from '../controllers/image.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { upload } from '../config/cloudinary.js';

const router = Router();
router.use(protect);

// Wrap multer so its errors are forwarded to the error handler properly
router.post('/upload', (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      console.error('Multer error:', err.code, err.message);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'File too large. Max 10 MB' });
      }
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        return res.status(400).json({ success: false, message: 'Unexpected field. Use field name "image"' });
      }
      return res.status(400).json({ success: false, message: err.message || 'File upload error' });
    }
    next();
  });
}, uploadImage);

router.get('/',           getImages);
router.get('/:id',        getImage);
router.delete('/:id',     deleteImage);
router.patch('/:id/save', toggleSave);
export default router;
