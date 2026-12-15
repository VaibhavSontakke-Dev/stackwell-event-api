import { createHash, randomBytes } from 'node:crypto';
import mongoose from 'mongoose';

const SESSION_DAYS = 7;

// One record per login. Only a hash of the token is stored, so reading the database
// does not let anyone act as a logged-in user.
const sessionSchema = new mongoose.Schema({
  token_hash: { type: String, required: true, unique: true },
  user_id: { type: Number, required: true },
  // MongoDB removes the record some time after this passes.
  expires_at: { type: Date, required: true, expires: 0 },
});
const Session = mongoose.model('Session', sessionSchema);

const hashToken = (token) => createHash('sha256').update(token).digest('hex');

/** Starts a session and returns the token the browser sends with each request. */
export async function startSession(userId) {
  const token = randomBytes(32).toString('base64url');
  await Session.create({
    token_hash: hashToken(token),
    user_id: userId,
    expires_at: new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000),
  });
  return token;
}

export async function isSessionValid(token) {
  const found = await Session.exists({
    token_hash: hashToken(token),
    expires_at: { $gt: new Date() },
  });
  return Boolean(found);
}

export const endSession = (token) => Session.deleteOne({ token_hash: hashToken(token) });

/** Logs a user out everywhere, for example after a password change. */
export const endUserSessions = (userId) => Session.deleteMany({ user_id: userId });
