import mongoose from 'mongoose';

const DB_NAME = 'inauguration_event';

let connecting;

/**
 * Connects once and reuses that connection. On Vercel this runs on every request,
 * so a failed attempt is forgotten and the next request tries again.
 */
export function connectDatabase() {
  connecting ??= connect().catch((err) => {
    connecting = undefined;
    throw err;
  });
  return connecting;
}

mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));

async function connect() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri === 'YOUR_MONGODB_CONNECTION_STRING') {
    throw new Error('MONGODB_URI is not set. Add your connection string to event-api/.env (or the Vercel project settings)');
  }

  await mongoose.connect(uri, {
    dbName: DB_NAME,
    // Fail well before the browser's own timeout, so the desk gets a definite
    // "not saved" answer rather than an ambiguous one.
    serverSelectionTimeoutMS: 8000,
    bufferCommands: false,
    // A guest is only confirmed once a majority of the replica set has the record.
    writeConcern: { w: 'majority' },
  });

  console.log(`MongoDB connected (database: ${DB_NAME})`);
}
