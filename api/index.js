import app from '../server/src/app.js';
import { connectDB } from '../server/src/config/db.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    return app(req, res);
  } catch (error) {
    console.error('[Vercel API] Database connection error:', error.message);
    return res.status(500).json({
      message: 'Failed to connect to database.',
      ...(process.env.NODE_ENV !== 'production' && { error: error.message }),
    });
  }
}
