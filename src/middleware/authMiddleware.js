import { isSessionValid } from '../models/Session.js';

export const readToken = (req) => /^Bearer (\S+)$/.exec(req.get('Authorization') ?? '')?.[1];

export async function requireLogin(req, res, next) {
  const token = readToken(req);
  if (token && (await isSessionValid(token))) return next();

  res.status(401).json({ success: false, message: 'Please log in to continue.' });
}
