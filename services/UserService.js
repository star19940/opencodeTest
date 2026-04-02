const User = require('../models/User');
const { IUserService } = require('../interfaces');
const { Op } = require('sequelize');

class UserService implements IUserService {
  /**
   * Get all users with pagination
   */
  async getAllUsers(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    
    const { rows, count } = await User.findAndCountAll({
      where: { isActive: true },
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
    
    return {
      users: rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    };
  }
  
  /**
   * Get single user by ID
   */
  async getUserById(id) {
    return await User.findOne({
      where: { 
        id: parseInt(id),
        isActive: true 
      }
    });
  }
  
  /**
   * Create new user
   */
  async createUser(userData) {
    const { username, email, password, firstName, lastName } = userData;
    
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
      throw new Error('Username or email already exists');
    }
    
    return await User.create({
      username,
      email,
      password,
      firstName,
      lastName
    });
  }
  
  /**
   * Update user
   */
  async updateUser(id, userData) {
    const { username, email, firstName, lastName } = userData;
    
    // Find user
    const user = await User.findOne({
      where: { 
        id: parseInt(id),
        isActive: true 
      }
    });
    
    if (!user) {
      throw new Error('User not found');
    }
    
    // Check if username or email already exists (excluding current user)
    const existingUser = await User.findOne({
      where: {
        $or: [
          { username },
          { email }
        ],
        id: { [Op.ne]: parseInt(id) }
      }
    });
    
    if (existingUser) {
      throw new Error('Username or email already exists');
    }
    
    // Update user
    await user.update({
      username: username || user.username,
      email: email || user.email,
      firstName: firstName || user.firstName,
      lastName: lastName || user.lastName
    });
    
    return user;
  }
  
  /**
   * Delete user (soft delete)
   */
  async deleteUser(id) {
    const user = await User.findOne({
      where: { 
        id: parseInt(id),
        isActive: true 
      }
    });
    
    if (!user) {
      return false;
    }
    
    await user.update({ isActive: false });
    return true;
  }
  
  /**
   * Find user by email
   */
  async findByEmail(email) {
    return await User.findOne({
      where: { 
        email,
        isActive: true 
      }
    });
  }
  
  /**
   * Find user by username
   */
  async findByUsername(username) {
    return await User.findOne({
      where: { 
        username,
        isActive: true 
      }
    });
  }
}

module.exports = UserService;