import Image from '../models/Image.model.js';
import { uploadToCloudinary, cloudinary } from '../config/cloudinary.js';

// POST /api/images/upload
export const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image provided. Make sure to send a file with field name "image"' });
    }

    console.log(`📸 Uploading: ${req.file.originalname} (${(req.file.size / 1024).toFixed(1)} KB, ${req.file.mimetype})`);

    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      console.error('❌ Cloudinary env vars missing!');
      return res.status(500).json({ success: false, message: 'Server misconfiguration: Cloudinary credentials not set' });
    }

    let result;
    try {
      result = await uploadToCloudinary(req.file.buffer, {
        public_id: `user_${req.user._id}_${Date.now()}`,
      });
    } catch (cloudErr) {
      const msg = cloudErr?.message || cloudErr?.error?.message || JSON.stringify(cloudErr) || 'Unknown Cloudinary error';
      console.error('❌ Cloudinary upload failed:', msg);
      return res.status(500).json({ 
        success: false, 
        message: `Cloudinary upload failed: ${msg}. Check your Cloudinary credentials in .env`
      });
    }

    console.log(`✅ Cloudinary upload OK: ${result.public_id}`);

    const image = await Image.create({
      user:         req.user._id,
      publicId:     result.public_id,
      url:          result.secure_url,
      secureUrl:    result.secure_url,
      format:       result.format,
      bytes:        result.bytes,
      originalName: req.file.originalname,
      status:       'analyzing',
    });

    console.log(`✅ Image document created: ${image._id}`);

    res.status(201).json({
      success: true,
      image: { _id: image._id, url: image.url, status: image.status },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : (typeof e === 'string' ? e : JSON.stringify(e));
    console.error('❌ uploadImage error:', msg, e?.stack);
    next(e instanceof Error ? e : new Error(msg || 'Unknown upload error'));
  }
};

// GET /api/images
export const getImages = async (req, res, next) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const [images, total] = await Promise.all([
      Image.find({ user: req.user._id }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Image.countDocuments({ user: req.user._id }),
    ]);
    res.json({ success: true, data: images, pagination: { page, limit, total } });
  } catch (e) { next(e); }
};

// GET /api/images/:id
export const getImage = async (req, res, next) => {
  try {
    const image = await Image.findOne({ _id: req.params.id, user: req.user._id });
    if (!image) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: image });
  } catch (e) { next(e); }
};

// DELETE /api/images/:id
export const deleteImage = async (req, res, next) => {
  try {
    const image = await Image.findOne({ _id: req.params.id, user: req.user._id });
    if (!image) return res.status(404).json({ success: false, message: 'Not found' });
    await cloudinary.uploader.destroy(image.publicId);
    await image.deleteOne();
    res.json({ success: true, message: 'Deleted' });
  } catch (e) { next(e); }
};

// PATCH /api/images/:id/save
export const toggleSave = async (req, res, next) => {
  try {
    const image = await Image.findOne({ _id: req.params.id, user: req.user._id });
    if (!image) return res.status(404).json({ success: false, message: 'Not found' });
    image.isSaved    = !image.isSaved;
    image.savedTitle = req.body.title || image.analysis?.scene || 'Untitled';
    await image.save();
    res.json({ success: true, data: image });
  } catch (e) { next(e); }
};
