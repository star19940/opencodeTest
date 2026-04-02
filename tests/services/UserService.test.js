const UserService = require('../services/UserService');
const User = require('../models/User');
const Sequelize = require('sequelize');

jest.mock('../models/User');
jest.mock('sequelize');

describe('UserService', () => {
  let userService;
  let mockUserInstance;

  beforeEach(() => {
    userService = new UserService();
    
    // Mock User model
    User.findOne.mockResolvedValue(null);
    User.findAndCountAll.mockResolvedValue({
      rows: [],
      count: 0
    });
    User.create.mockResolvedValue({ id: 1, username: 'testuser' });
    
    mockUserInstance = {
      update: jest.fn().mockResolvedValue({}),
      comparePassword: jest.fn().mockResolvedValue(true)
    };
  });

  describe('getAllUsers', () => {
    it('should return paginated users', async () => {
      User.findAndCountAll.mockResolvedValue({
        rows: [{ id: 1, username: 'test' }],
        count: 1
      });

      const result = await userService.getAllUsers(1, 10);

      expect(result).toEqual({
        users: [{ id: 1, username: 'test' }],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          pages: 1
        }
      });

      expect(User.findAndCountAll).toHaveBeenCalledWith({
        where: { isActive: true },
        order: [['createdAt', 'DESC']],
        limit: 10,
        offset: 0
      });
    });

    it('should use default values for page and limit', async () => {
      await userService.getAllUsers();

      expect(User.findAndCountAll).toHaveBeenCalledWith({
        where: { isActive: true },
        order: [['createdAt', 'DESC']],
        limit: 10,
        offset: 0
      });
    });
  });

  describe('getUserById', () => {
    it('should return user when found', async () => {
      User.findOne.mockResolvedValue(mockUserInstance);

      const result = await userService.getUserById(1);

      expect(result).toBe(mockUserInstance);
      expect(User.findOne).toHaveBeenCalledWith({
        where: { id: 1, isActive: true }
      });
    });

    it('should return null when user not found', async () => {
      const result = await userService.getUserById(999);

      expect(result).toBeNull();
    });
  });

  describe('createUser', () => {
    it('should create user successfully', async () => {
      User.findOne.mockResolvedValue(null);

      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User'
      };

      const result = await userService.createUser(userData);

      expect(User.create).toHaveBeenCalledWith({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User'
      });

      expect(result).toEqual({ id: 1, username: 'testuser' });
    });

    it('should throw error when user already exists', async () => {
      User.findOne.mockResolvedValue({ id: 1 });

      const userData = {
        username: 'existinguser',
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User'
      };

      await expect(userService.createUser(userData)).rejects.toThrow('Username or email already exists');
    });
  });

  describe('updateUser', () => {
    it('should update user successfully', async () => {
      User.findOne.mockResolvedValue(mockUserInstance);
      User.findOne.mockResolvedValueOnce(null); // For duplicate check

      const userData = {
        username: 'updateduser',
        firstName: 'Updated'
      };

      const result = await userService.updateUser(1, userData);

      expect(User.findOne).toHaveBeenCalled();
      expect(mockUserInstance.update).toHaveBeenCalledWith({
        username: 'updateduser',
        email: undefined,
        firstName: 'Updated',
        lastName: undefined
      });

      expect(result).toBe(mockUserInstance);
    });

    it('should throw error when user not found', async () => {
      User.findOne.mockResolvedValue(null);

      await expect(userService.updateUser(999, {})).rejects.toThrow('User not found');
    });

    it('should throw error when username or email already exists', async () => {
      User.findOne.mockResolvedValue(mockUserInstance);
      User.findOne.mockResolvedValueOnce({ id: 2 }); // Duplicate user

      await expect(userService.updateUser(1, { username: 'existinguser' })).rejects.toThrow('Username or email already exists');
    });
  });

  describe('deleteUser', () => {
    it('should delete user successfully', async () => {
      User.findOne.mockResolvedValue(mockUserInstance);

      const result = await userService.deleteUser(1);

      expect(result).toBe(true);
      expect(mockUserInstance.update).toHaveBeenCalledWith({ isActive: false });
    });

    it('should return false when user not found', async () => {
      User.findOne.mockResolvedValue(null);

      const result = await userService.deleteUser(999);

      expect(result).toBe(false);
    });
  });

  describe('findByEmail', () => {
    it('should return user when found by email', async () => {
      User.findOne.mockResolvedValue(mockUserInstance);

      const result = await userService.findByEmail('test@example.com');

      expect(result).toBe(mockUserInstance);
      expect(User.findOne).toHaveBeenCalledWith({
        where: { email: 'test@example.com', isActive: true }
      });
    });

    it('should return null when user not found by email', async () => {
      User.findOne.mockResolvedValue(null);

      const result = await userService.findByEmail('nonexistent@example.com');

      expect(result).toBeNull();
    });
  });

  describe('findByUsername', () => {
    it('should return user when found by username', async () => {
      User.findOne.mockResolvedValue(mockUserInstance);

      const result = await userService.findByUsername('testuser');

      expect(result).toBe(mockUserInstance);
      expect(User.findOne).toHaveBeenCalledWith({
        where: { username: 'testuser', isActive: true }
      });
    });

    it('should return null when user not found by username', async () => {
      User.findOne.mockResolvedValue(null);

      const result = await userService.findByUsername('nonexistent');

      expect(result).toBeNull();
    });
  });
});