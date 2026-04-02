const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const { UserService, AuthService } = require('../services');

const router = express.Router();

// Initialize services
const userService = new UserService();
const authService = new AuthService();

// Set dependencies in controller
userController.setDependencies(userService, authService);

// Validation middleware
const validateUser = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage('Username must be between 3 and 20 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  
  body('firstName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters'),
  
  body('lastName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters')
];

const validateUpdateUser = [
  body('username')
    .optional()
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage('Username must be between 3 and 20 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email address'),
  
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters'),
  
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters')
];

const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

const validateProfileUpdate = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters'),
  
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters')
];

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'Access token required'
    });
  }

  const verified = auth.verifyToken(token);
  if (!verified) {
    return res.status(403).json({
      status: 'error',
      message: 'Invalid or expired token'
    });
  }

  req.user = verified;
  next();
};

// Protected routes
const protectedRoutes = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'Access token required'
    });
  }

  const verified = auth.verifyToken(token);
  if (!verified) {
    return res.status(403).json({
      status: 'error',
      message: 'Invalid or expired token'
    });
  }

  req.user = verified;
  next();
};

// Public routes
router.post('/login', validateLogin, userController.login);
router.post('/register', validateUser, userController.createUser);

// Protected routes
router.get('/', protectedRoutes, userController.getAllUsers);
router.get('/profile', protectedRoutes, userController.getProfile);
router.patch('/profile', protectedRoutes, validateProfileUpdate, userController.updateProfile);

// User management routes (admin only - you can add role-based access)
router.get('/:id', protectedRoutes, userController.getUserById);
router.patch('/:id', protectedRoutes, validateUpdateUser, userController.updateUser);
router.delete('/:id', protectedRoutes, userController.deleteUser);

module.exports = router;