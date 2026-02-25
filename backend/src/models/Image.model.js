import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema({
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  publicId:     { type: String, required: true },
  url:          { type: String, required: true },
  secureUrl:    { type: String, required: true },
  format:       String,
  bytes:        Number,
  originalName: String,
  analysis: {
    description:         String,
    scene:               String,
    mood:                String,
    dominantColors:      [String],
    detectedObjects:     [String],
    viralScore:          { type: Number, min: 0, max: 100 },
    viralReason:         String,
    captions:            [{ text: String, viralScore: Number, tone: String, tag: String }],
    hashtags:            [{ tag: String, estimatedPosts: String, relevance: String }],
    postingTimes:        [{ platform: String, icon: String, time: String, quality: String, reason: String }],
    platformPerformance: mongoose.Schema.Types.Mixed,
    contentTips:         [String],
    estimatedReach:      String,
    socialOptimized:     mongoose.Schema.Types.Mixed,
  },
  scheduledPosts: [{
    platform:    String,
    scheduledAt: Date,
    status:      { type: String, enum: ['pending', 'posted', 'failed'], default: 'pending' },
    caption:     String,
    hashtags:    [String],
    createdAt:   { type: Date, default: Date.now },
  }],
  status:       { type: String, enum: ['uploading', 'analyzing', 'completed', 'failed'], default: 'uploading' },
  errorMessage: String,
  isSaved:      { type: Boolean, default: false },
  savedTitle:   String,
}, { timestamps: true });

imageSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('Image', imageSchema);
