const ApiError = require('../utils/ApiError');

/**
 * Global error handling middleware.
 * Catches all errors thrown in route handlers and middleware.
 * Returns clean, consistent JSON error responses.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Default values
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let status = err.status || 'error';

  // Prisma known request errors
  if (err.code === 'P2002') {
    statusCode = 409;
    status = 'fail';
    const field = err.meta?.target?.[0] || 'field';
    message = `A record with this ${field} already exists`;
  }

  if (err.code === 'P2025') {
    statusCode = 404;
    status = 'fail';
    message = 'Record not found';
  }

  if (err.code === 'P2023') {
    statusCode = 400;
    status = 'fail';
    message = 'Invalid ID format';
  }

  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    status = 'fail';
    message = 'File size exceeds the maximum limit of 5MB';
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    statusCode = 400;
    status = 'fail';
    message = 'Unexpected file field';
  }

  // JWT errors (fallback, normally caught in auth middleware)
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    status = 'fail';
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    status = 'fail';
    message = 'Token expired';
  }

  // Log unexpected errors in development
  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    console.error('💥 ERROR:', err);
  }

  res.status(statusCode).json({
    success: false,
    status,
    message,
    ...(process.env.NODE_ENV === 'development' && statusCode === 500 && {
      stack: err.stack,
    }),
  });
};

module.exports = errorHandler;
