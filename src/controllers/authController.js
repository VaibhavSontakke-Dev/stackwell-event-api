import { readToken } from '../middleware/authMiddleware.js';
import { endSession, startSession } from '../models/Session.js';
import StaticUser from '../models/StaticUser.js';
import { hashPassword, verifyPassword } from '../utils/password.js';

// Checked when the username is unknown, so both failures take equally long and the
// response time does not reveal which usernames exist.
const UNKNOWN_USER_HASH = await hashPassword('unknown user');

// Returns a token, which the guest routes require.
export async function login(req, res) {
  const { username, password } = req.body;
  const user = await StaticUser.findOne({ username }).select('+password_hash').lean();
  const matches = await verifyPassword(password, user?.password_hash ?? UNKNOWN_USER_HASH);

  if (!user || !matches) {
    return res.status(401).json({ success: false, message: 'Incorrect username or password.' });
  }

  res.json({
    success: true,
    message: 'Logged in successfully',
    data: { username: user.username, name: user.name, token: await startSession(user._id) },
  });
}

export async function logout(req, res) {
  const token = readToken(req);
  if (token) await endSession(token);
  res.json({ success: true, message: 'Logged out successfully' });
}
