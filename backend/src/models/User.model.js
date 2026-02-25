import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const socialAccountSchema = new mongoose.Schema({
  platform:     { type: String, enum: ['instagram', 'twitter', 'facebook', 'linkedin', 'tiktok', 'pinterest'] },
  username:     { type: String, default: '' },
  displayName:  { type: String, default: '' },
  profileUrl:   { type: String, default: '' },
  followers:    { type: Number, default: 0 },
  following:    { type: Number, default: 0 },
  engagementRate: { type: Number, default: 0 },
  avgLikes:     { type: Number, default: 0 },
  avgComments:  { type: Number, default: 0 },
  bestPostingTimes: [{ day: String, time: String, score: Number }],
  peakAudience: { type: String, default: '' },
  audienceTimezone: { type: String, default: 'UTC' },
  connected:    { type: Boolean, default: true },
  connectedAt:  { type: Date, default: Date.now },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  avatar:   { type: String, default: null },
  plan:     { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
  socialAccounts: [socialAccountSchema],
  stats: {
    totalPosts:    { type: Number, default: 0 },
    totalAnalyses: { type: Number, default: 0 },
    avgViralScore: { type: Number, default: 0 },
  },
  preferences: {
    notifications: { type: Boolean, default: true },
    emailReports:  { type: Boolean, default: false },
    autoAnalyze:   { type: Boolean, default: true },
  },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.model('User', userSchema);
