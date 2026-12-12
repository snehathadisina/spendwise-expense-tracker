function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((validationError) => validationError.message);
    return res.status(400).json({ message: 'Validation failed', errors: messages });
  }

  if (error.name === 'CastError') {
    const message = error.path === '_id' ? 'Invalid expense ID' : `Invalid value for ${error.path}`;
    return res.status(400).json({ message });
  }

  const status = error.statusCode || error.status || 500;

  if (status >= 500) {
    console.error(error);
  }

  const message = status >= 500 ? 'Internal server error' : error.message;
  res.status(status).json({ message });
}

module.exports = errorHandler;