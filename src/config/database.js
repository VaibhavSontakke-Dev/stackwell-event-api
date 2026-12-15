import mongoose from 'mongoose';

const DB_NAME = 'inauguration_event';

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri === 'YOUR_MONGODB_CONNECTION_STRING') {
    throw new Error('MONGODB_URI is not set. Add your connection string to event-api/.env');
  }

  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));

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
