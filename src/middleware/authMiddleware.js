import { findSessionUserId } from '../models/Session.js';
import StaticUser from '../models/StaticUser.js';

export const readToken = (req) => /^Bearer (\S+)$/.exec(req.get('Authorization') ?? '')?.[1];

/** Lets logged-in staff through and makes their account available as req.user. */
export async function requireLogin(req, res, next) {
  const token = readToken(req);
  const userId = token && (await findSessionUserId(token));
  const user = userId && (await StaticUser.findById(userId).lean());

  if (user) {
    req.user = user;
    return next();
  }

  res.status(401).json({ success: false, message: 'Please log in to continue.' });
}
