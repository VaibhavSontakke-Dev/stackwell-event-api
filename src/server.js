import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/database.js';
import Guest from './models/Guest.js';

const PORT = process.env.PORT || 5000;

try {
  await connectDatabase();
  await Guest.init(); // make sure the unique guestId index exists before accepting guests
} catch (err) {
  console.error(`Could not start: ${err.message}`);
  process.exit(1);
}

app
  .listen(PORT, () => console.log(`API running at http://localhost:${PORT}`))
  .on('error', (err) => {
    console.error(`Could not start: ${err.message}`);
    process.exit(1);
  });
