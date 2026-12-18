import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} not found.`
    }
  });
}

export function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected server error occurred.';
  let details = err.details;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = `Invalid identifier for ${err.path || 'parameter'}.`;
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_RESOURCE';
    const field = Object.keys(err.keyPattern || {})[0] || 'resource';
    message = `A record with this ${field} already exists.`;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Please check the submitted fields.';
    details = Object.values(err.errors || {}).map((e) => ({
      field: e.path,
      message: e.message
    }));
  }

  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Malformed JSON request body.';
  }

  if (statusCode >= 500 && env.nodeEnv !== 'test') {
    console.error(`[${req.requestId || 'no-req-id'}]`, err.stack || err.message);
  }

  if (statusCode >= 500 && env.nodeEnv === 'production') {
    message = 'An unexpected server error occurred.';
    details = undefined;
  }

  const errorPayload = { code, message };
  if (details && details.length > 0) {
    errorPayload.details = details;
  }

  res.status(statusCode).json({
    success: false,
    error: errorPayload
  });
}
