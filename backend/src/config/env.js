import { resolve } from 'path';
import dotenv from 'dotenv';

// process.cwd() = the folder where you ran `npm run dev` (should be backend/)
// This is the most reliable approach on Windows
const fromCwd = resolve(process.cwd(), '.env');
const result  = dotenv.config({ path: fromCwd });

if (result.error) {
  // Fallback: try relative to this file (backend/src/config/env.js → backend/.env)
  try {
    const { fileURLToPath } = await import('url');
    const { dirname }       = await import('path');
    const __dirname         = dirname(fileURLToPath(import.meta.url));
    const fromFile          = resolve(__dirname, '../../.env');
    const r2                = dotenv.config({ path: fromFile });
    if (!r2.error) {
      console.log(`✅ Loaded .env from: ${fromFile}`);
    } else {
      console.error('❌ Could not find .env file!');
      console.error(`   Tried: ${fromCwd}`);
      console.error(`   Tried: ${fromFile}`);
      console.error('   Make sure .env is inside the backend/ folder.');
    }
  } catch(e) {
    console.error('❌ env load failed:', e.message);
  }
} else {
  console.log(`✅ Loaded .env from: ${fromCwd}`);
}
