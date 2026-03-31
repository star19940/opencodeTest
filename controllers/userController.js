const User = require('../models/User');
const { generateToken, verifyToken } = require('../utils/auth');
const { validationResult } = require('express-validator');
const { Op } = require('sequelize');
require('dotenv').config();

const userController = {
  // Get all users (with pagination)
  getAllUsers: async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;

      const { rows, count } = await User.findAndCountAll({
        where: { isActive: true },
        order: [['createdAt', 'DESC']],
        limit,
        offset
      });

      res.status(200).json({
        status: 'success',
        data: rows,
        pagination: {
          page,
          limit,
          total: count,
          pages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch users'
      });
    }
  },

  // Get single user by ID
  getUserById: async (req, res) => {
    try {
      const { id } = req.params;
      
      const user = await User.findOne({
        where: { 
          id: parseInt(id),
          isActive: true 
        }
      });

      if (!user) {
        return res.status(404).json({
          status: 'error',
          message: 'User not found'
        });
      }

      res.status(200).json({
        status: 'success',
        data: user
      });
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch user'
      });
    }
  },

  // Create new user
  createUser: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { username, email, password, firstName, lastName } = req.body;

      // Check if username or email already exists
      const existingUser = await User.findOne({
        where: {
          $or: [
            { username },
            { email }
          ]
        }
      });

      if (existingUser) {
        return res.status(400).json({
          status: 'error',
          message: 'Username or email already exists'
        });
      }

      const user = await User.create({
        username,
        email,
        password,
        firstName,
        lastName
      });

      res.status(201).json({
        status: 'success',
        message: 'User created successfully',
        data: user
      });
    } catch (error) {
      console.error('Error creating user:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to create user'
      });
    }
  },

  // Update user
  updateUser: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const { username, email, firstName, lastName } = req.body;

      // Find user
      const user = await User.findOne({
        where: { 
          id: parseInt(id),
          isActive: true 
        }
      });

      if (!user) {
        return res.status(404).json({
          status: 'error',
          message: 'User not found'
        });
      }

      // Check if username or email already exists (excluding current user)
      const existingUser = await User.findOne({
        where: {
          $or: [
            { username },
            { email }
          ],
          $and: [
            { id: { [Op.ne]: parseInt(id) } },
            { isActive: true }
          ]
        }
      });

      if (existingUser) {
        return res.status(400).json({
          status: 'error',
          message: 'Username or email already exists'
        });
      }

      // Update user
      await user.update({
        username: username || user.username,
        email: email || user.email,
        firstName: firstName || user.firstName,
        lastName: lastName || user.lastName
      });

      res.status(200).json({
        status: 'success',
        message: 'User updated successfully',
        data: user
      });
    } catch (error) {
      console.error('Error updating user:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to update user'
      });
    }
  },

  // Delete user (soft delete)
  deleteUser: async (req, res) => {
    try {
      const { id } = req.params;

      const user = await User.findOne({
        where: { 
          id: parseInt(id),
          isActive: true 
        }
      });

      if (!user) {
        return res.status(404).json({
          status: 'error',
          message: 'User not found'
        });
      }

      await user.update({ isActive: false });

      res.status(200).json({
        status: 'success',
        message: 'User deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to delete user'
      });
    }
  },

  // Login user
  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          status: 'error',
          message: 'Email and password are required'
        });
      }

      const user = await User.findOne({
        where: {
          email,
          isActive: true
        }
      });

      if (!user) {
        return res.status(401).json({
          status: 'error',
          message: 'Invalid credentials'
        });
      }

      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        return res.status(401).json({
          status: 'error',
          message: 'Invalid credentials'
        });
      }

      const token = generateToken(user.id, user.username);

      res.status(200).json({
        status: 'success',
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName
          },
          token
        }
      });
    } catch (error) {
      console.error('Error during login:', error);
      res.status(500).json({
        status: 'error',
        message: 'Login failed'
      });
    }
  },

  // Get current user profile
  getProfile: async (req, res) => {
    try {
      const user = await User.findByPk(req.user.userId, {
        attributes: { exclude: ['password'] }
      });

      if (!user || !user.isActive) {
        return res.status(404).json({
          status: 'error',
          message: 'User not found'
        });
      }

      res.status(200).json({
        status: 'success',
        data: user
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch profile'
      });
    }
  },

  // Update user profile
  updateProfile: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { firstName, lastName } = req.body;

      const user = await User.findByPk(req.user.userId);

      if (!user || !user.isActive) {
        return res.status(404).json({
          status: 'error',
          message: 'User not found'
        });
      }

      await user.update({
        firstName: firstName || user.firstName,
        lastName: lastName || user.lastName
      });

      res.status(200).json({
        status: 'success',
        message: 'Profile updated successfully',
        data: user
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to update profile'
      });
    }
  }
};

module.exports = userController;