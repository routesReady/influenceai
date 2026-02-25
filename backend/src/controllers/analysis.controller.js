import Image from '../models/Image.model.js';
import { analyzeImageWithGemini } from '../services/gemini.service.js';

// POST /api/analysis/:imageId
export const analyzeImage = async (req, res, next) => {
  try {
    const image = await Image.findOne({ _id: req.params.imageId, user: req.user._id });
    if (!image) return res.status(404).json({ success: false, message: 'Image not found' });
    if (image.status === 'completed') return res.json({ success: true, data: image });

    image.status = 'analyzing';
    await image.save();

    try {
      // Pass user's linked social accounts for personalized recommendations
      const socialAccounts = req.user.socialAccounts?.filter(a => a.connected) || [];
      const analysis = await analyzeImageWithGemini(image.secureUrl, socialAccounts);
      image.analysis = analysis;
      image.status   = 'completed';
      await image.save();
    } catch (aiErr) {
      image.status       = 'failed';
      image.errorMessage = aiErr.message;
      await image.save();
      return res.status(500).json({ success: false, message: 'AI analysis failed: ' + aiErr.message });
    }

    res.json({ success: true, data: image });
  } catch (e) { next(e); }
};

// GET /api/analysis/:imageId
export const getAnalysis = async (req, res, next) => {
  try {
    const image = await Image.findOne({ _id: req.params.imageId, user: req.user._id });
    if (!image) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, status: image.status, data: image });
  } catch (e) { next(e); }
};

// POST /api/analysis/:imageId/regenerate-captions
export const regenerateCaptions = async (req, res, next) => {
  try {
    const image = await Image.findOne({ _id: req.params.imageId, user: req.user._id });
    if (!image || image.status !== 'completed')
      return res.status(400).json({ success: false, message: 'Image must be analyzed first' });
    const socialAccounts = req.user.socialAccounts?.filter(a => a.connected) || [];
    const fresh = await analyzeImageWithGemini(image.secureUrl, socialAccounts);
    image.analysis.captions = fresh.captions;
    await image.save();
    res.json({ success: true, captions: image.analysis.captions });
  } catch (e) { next(e); }
};
