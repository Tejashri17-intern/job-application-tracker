// Central error-handling middleware
// Must be the last middleware in the stack
module.exports = (err, req, res, next) => {
  // Mongoose validation / duplicate key errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: Object.values(err.errors).map((e) => e.message).join(', '),
    });
  }
  if (err.code === 11000) {
    return res.status(400).json({ message: 'Duplicate field value' });
  }
  if (err instanceof mongoose.SchemaError) {
    return res.status(500).json({ message: 'Database schema error' });
  }
  // Cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format' });
  }
  // Unauthorized
  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({ message: 'Not authorized' });
  }
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error' });
};