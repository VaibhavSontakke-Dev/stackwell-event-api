import { validationResult } from 'express-validator';
import mongoose from 'mongoose';

export function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  res.status(400).json({
    success: false,
    message: 'Please correct the highlighted details.',
    errors: result
      .array({ onlyFirstError: true })
      .map(({ path, msg }) => ({ field: path, message: msg })),
  });
}

export function notFound(req, res) {
  res.status(404).json({ success: false, message: 'Not found' });
}

const isDatabaseUnavailable = (err) =>
  mongoose.connection.readyState !== 1 ||
  /^Mongo(ose)?(ServerSelection|Network|NotConnected|Topology)/.test(err.name);

// Express identifies error handlers by their four arguments.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  // Malformed JSON, oversized body, etc. (raised by express.json)
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ success: false, message: 'Invalid request' });
  }

  console.error(err);

  if (isDatabaseUnavailable(err)) {
    const outcome = req.originalUrl.startsWith('/api/auth') ? '' : ' The guest was not saved.';
    return res.status(503).json({
      success: false,
      message: `The database is unavailable.${outcome} Please try again.`,
    });
  }

  res.status(500).json({
    success: false,
    message: 'Something went wrong on the server. Please try again.',
  });
}
