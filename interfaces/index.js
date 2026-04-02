module.exports = {
  // User Interface Contract
  IUserService: interface(
    /**
     * Get all users with pagination
     * @param page - Page number (default: 1)
     * @param limit - Items per page (default: 10)
     * @returns Promise resolving to user array with pagination info
     */
    getAllUsers: (page: number, limit: number) => Promise<{ users: any[], pagination: { page: number, limit: number, total: number, pages: number } }>,
    
    /**
     * Get single user by ID
     * @param id - User ID
     * @returns Promise resolving to user or null
     */
    getUserById: (id: number) => Promise<any>,
    
    /**
     * Create new user
     * @param userData - User data to create
     * @returns Promise resolving to created user
     */
    createUser: (userData: any) => Promise<any>,
    
    /**
     * Update user
     * @param id - User ID
     * @param userData - User data to update
     * @returns Promise resolving to updated user
     */
    updateUser: (id: number, userData: any) => Promise<any>,
    
    /**
     * Delete user (soft delete)
     * @param id - User ID
     * @returns Promise resolving to boolean
     */
    deleteUser: (id: number) => Promise<boolean>,
    
    /**
     * Find user by email
     * @param email - User email
     * @returns Promise resolving to user or null
     */
    findByEmail: (email: string) => Promise<any>,
    
    /**
     * Find user by username
     * @param username - Username to search
     * @returns Promise resolving to user or null
     */
    findByUsername: (username: string) => Promise<any>
  ),
  
  // Authentication Interface Contract
  IAuthService: interface(
    /**
     * Generate JWT token for user
     * @param userId - User ID
     * @param username - Username
     * @returns JWT token
     */
    generateToken: (userId: number, username: string) => string,
    
    /**
     * Verify JWT token
     * @param token - JWT token to verify
     * @returns Decoded token payload or null if invalid
     */
    verifyToken: (token: string) => any,
    
    /**
     * Generate refresh token
     * @param userId - User ID
     * @returns Refresh token
     */
    generateRefreshToken: (userId: number) => string,
    
    /**
     * Verify refresh token
     * @param token - Refresh token to verify
     * @returns Decoded token payload or null if invalid
     */
    verifyRefreshToken: (token: string) => any
  ),
  
  // Controller Interface Contract
  IUserController: interface(
    /**
     * Request handler for getting all users
     */
    getAllUsers: (req: { query: { page?: string; limit?: string } }, res: any, next: Function) => Promise<void>,
    
    /**
     * Request handler for getting user by ID
     */
    getUserById: (req: { params: { id: string } }, res: any, next: Function) => Promise<void>,
    
    /**
     * Request handler for creating user
     */
    createUser: (req: { body: any }, res: any, next: Function) => Promise<void>,
    
    /**
     * Request handler for updating user
     */
    updateUser: (req: { params: { id: string }; body: any }, res: any, next: Function) => Promise<void>,
    
    /**
     * Request handler for deleting user
     */
    deleteUser: (req: { params: { id: string } }, res: any, next: Function) => Promise<void>,
    
    /**
     * Request handler for user login
     */
    login: (req: { body: { email: string; password: string } }, res: any, next: Function) => Promise<void>,
    
    /**
     * Request handler for getting user profile
     */
    getProfile: (req: { user: { userId: number } }, res: any, next: Function) => Promise<void>,
    
    /**
     * Request handler for updating user profile
     */
    updateProfile: (req: { user: { userId: number }; body: any }, res: any, next: Function) => Promise<void>
  )
}