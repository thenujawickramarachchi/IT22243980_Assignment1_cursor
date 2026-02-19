const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// In-memory user store. In production this would be a database.
// Each user: { id, username, email, passwordHash }
const users = [];

// Helper to validate registration and login payloads on the backend
const isValidEmail = (email) => {
  // Simple email regex for basic format validation
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
};

// POST /register
// Body: { username, email, password }
router.post('/register', async (req, res) => {
  try {
    // Normalize input to avoid issues with surrounding whitespace and
    // inconsistent email casing.
    let { username, email, password } = req.body;

    username = typeof username === 'string' ? username.trim() : '';
    email =
      typeof email === 'string' ? email.trim().toLowerCase() : '';
    password = typeof password === 'string' ? password.trim() : '';

    // Basic field presence checks
    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: 'All fields are required.' });
    }

    if (!isValidEmail(email)) {
      return res
        .status(400)
        .json({ success: false, message: 'Please provide a valid email.' });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    // Check for duplicate username or email
    const existingUser = users.find(
      (u) => u.username === username || u.email === email
    );

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          existingUser.username === username
            ? 'Username is already taken.'
            : 'Email is already registered.',
      });
    }

    // Hash password before storing
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const newUser = {
      id: users.length + 1,
      username,
      email,
      passwordHash,
    };

    users.push(newUser);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
      },
    });
  } catch (error) {
    console.error('Error in /register:', error);
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error.' });
  }
});

// POST /login
// Body: { email, password }
router.post('/login', async (req, res) => {
  try {
    let { email, password } = req.body;

    email =
      typeof email === 'string' ? email.trim().toLowerCase() : '';
    password = typeof password === 'string' ? password.trim() : '';

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: 'Email and password are required.' });
    }

    if (!isValidEmail(email)) {
      return res
        .status(400)
        .json({ success: false, message: 'Please provide a valid email.' });
    }

    const user = users.find((u) => u.email === email);

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: 'Invalid email or password.' });
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatch) {
      return res
        .status(401)
        .json({ success: false, message: 'Invalid email or password.' });
    }

    const payload = {
      id: user.id,
      username: user.username,
      email: user.email,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      username: user.username,
      token,
    });
  } catch (error) {
    console.error('Error in /login:', error);
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error.' });
  }
});

// GET /profile (protected)
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    // authMiddleware attaches decoded user payload to req.user
    const { id, username, email } = req.user;

    return res.status(200).json({
      success: true,
      profile: { id, username, email },
    });
  } catch (error) {
    console.error('Error in /profile:', error);
    return res
      .status(500)
      .json({ success: false, message: 'Internal server error.' });
  }
});

module.exports = router;

