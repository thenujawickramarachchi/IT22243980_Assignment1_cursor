const jwt = require('jsonwebtoken');

// Middleware to protect routes that require a valid JWT
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authorization header missing or malformed.',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: 'Access token is missing.' });
    }

    // Verify and decode the JWT
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        return res
          .status(401)
          .json({ success: false, message: 'Invalid or expired token.' });
      }

      // Attach decoded payload so handlers can access user information
      req.user = decoded;
      return next();
    });
  } catch (error) {
    console.error('Error in authMiddleware:', error);
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error.' });
  }
};

module.exports = { authMiddleware };

