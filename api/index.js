// Entry point on Vercel. Running locally uses src/server.js instead.
import app from '../src/app.js';
import { connectDatabase } from '../src/config/database.js';
import Guest from '../src/models/Guest.js';

export default async function handler(req, res) {
  try {
    await connectDatabase();
    await Guest.init(); // the unique guestId index must exist before accepting guests
  } catch (err) {
    console.error(`Database connection failed: ${err.message}`);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        success: false,
        message: 'The database is unavailable. Please try again.',
      }),
    );
    return;
  }
  app(req, res);
}
