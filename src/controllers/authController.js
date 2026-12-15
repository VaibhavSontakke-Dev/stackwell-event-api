import StaticUser from '../models/StaticUser.js';
import { hashPassword, verifyPassword } from '../utils/password.js';

// Checked when the username is unknown, so both failures take equally long and the
// response time does not reveal which usernames exist.
const UNKNOWN_USER_HASH = await hashPassword('unknown user');

// Identifies the user only. No other route depends on it: the app works without login.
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
    data: { username: user.username, name: user.name },
  });
}
