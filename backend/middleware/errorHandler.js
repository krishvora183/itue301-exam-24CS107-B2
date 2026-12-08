module.exports = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors: Object.values(error.errors).map(({ message }) => message),
    });
  }
  if (error.code === 11000) {
    const message = error.keyPattern?.email ? 'Email already registered.' : 'A unique value already exists.';
    return res.status(409).json({ success: false, message });
  }
  if (error.name === 'CastError' || error.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid identifier or JSON body.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: 'Request body is too large.' });
  }
  console.error('[API]', error.name, error.code ?? '');
  return res.status(500).json({ success: false, message: 'Unexpected server error.' });
};
