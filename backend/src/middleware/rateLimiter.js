import rateLimit from 'express-rate-limit';

export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 200,
  message: { success: false, message: 'Too many requests' },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 10,
  message: { success: false, message: 'Too many auth attempts' },
});

export const analysisLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, max: 30,
  message: { success: false, message: 'Analysis limit reached (30/hr)' },
});
