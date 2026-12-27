import type { ErrorRequestHandler, RequestHandler } from 'express';
import multer from 'multer';
import mongoose from 'mongoose';

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({
    status: 'fail',
    message: `Route ${req.method} ${req.originalUrl} was not found`,
  });
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  console.error(err);

  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ status: 'fail', message: 'Invalid JSON payload' });
    return;
  }

  if ((err as { type?: string }).type === 'entity.too.large') {
    res.status(413).json({ status: 'fail', message: 'Request payload is too large' });
    return;
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      res.status(415).json({
        status: 'fail',
        message: 'Profile picture must be an image file',
      });
      return;
    }

    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Profile image must be 8 MB or smaller'
        : 'Invalid file upload';
    res.status(400).json({ status: 'fail', message });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({ status: 'fail', message: `Invalid ${err.path}` });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const message = Object.values(err.errors)
      .map((validationError) => validationError.message)
      .join('. ');
    res.status(400).json({ status: 'fail', message });
    return;
  }

  if ((err as { code?: number }).code === 11000) {
    res.status(409).json({
      status: 'fail',
      message: 'An account with those details already exists',
    });
    return;
  }

  res.status(500).json({ status: 'error', message: 'internal server error' });
};
