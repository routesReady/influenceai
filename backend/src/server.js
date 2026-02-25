// ⚠️ MUST be the very first import so env vars are set before anything else loads
import './config/env.js';

import express from 'express';
import cors    from 'cors';
import helmet  from 'helmet';
import morgan  from 'morgan';
import { connectDB }      from './config/db.js';
import { errorHandler }   from './middleware/errorHandler.js';
import { rateLimiter }    from './middleware/rateLimiter.js';
import authRoutes         from './routes/auth.routes.js';
import imageRoutes        from './routes/image.routes.js';
import analysisRoutes     from './routes/analysis.routes.js';
import socialRoutes       from './routes/social.routes.js';
import analyticsRoutes    from './routes/analytics.routes.js';
import aiToolsRoutes      from './routes/aitools.routes.js';

connectDB();

const app  = express();
const PORT = process.env.PORT || 5000;

// Allow any Vercel deployment URL + local dev
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  /\.vercel\.app$/,         // any *.vercel.app subdomain
].filter(Boolean);

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return cb(null, true);
    const allowed = allowedOrigins.some(o =>
      o instanceof RegExp ? o.test(origin) : o === origin
    );
    cb(allowed ? null : new Error('CORS: origin not allowed'), allowed);
  },
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(rateLimiter);

app.use('/api/auth',      authRoutes);
app.use('/api/images',    imageRoutes);
app.use('/api/analysis',  analysisRoutes);
app.use('/api/social',    socialRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ai-tools',  aiToolsRoutes);

app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🚀 InfluenceAI Server running on http://localhost:${PORT}`);
  console.log(`📊 Environment : ${process.env.NODE_ENV}`);
  console.log(`☁  Cloudinary  : ${process.env.CLOUDINARY_CLOUD_NAME ? `✓ ${process.env.CLOUDINARY_CLOUD_NAME}` : '✗ MISSING'}`);
  console.log(`🤖 Groq AI     : ${process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key_here' ? '✓ set' : '✗ MISSING — get free key at console.groq.com'}`);
  console.log(`🔑 JWT Secret  : ${process.env.JWT_SECRET ? '✓ set' : '✗ MISSING'}`);
  console.log(`🗄  MongoDB     : ${process.env.MONGODB_URI ? '✓ uri set' : '✗ MISSING'}\n`);
});
