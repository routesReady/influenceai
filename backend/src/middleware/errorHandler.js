export const errorHandler = (err, req, res, next) => {
  // Always log the full error + stack for debugging
  console.error('\n❌ Error on', req.method, req.path);
  console.error('   Message:', err.message);
  if (process.env.NODE_ENV !== 'production') {
    console.error('   Stack:', err.stack);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(400).json({ success: false, message: `${field} already exists` });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: Object.values(err.errors).map(e => e.message).join(', '),
    });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'File too large. Max 10 MB' });
  }
  if (err.http_code) {
    // Cloudinary-specific error
    return res.status(400).json({ success: false, message: `Cloudinary error: ${err.message}` });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
};
