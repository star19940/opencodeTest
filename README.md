# User Management System

A comprehensive user management system built with Node.js, Express, and PostgreSQL, featuring CRUD operations and authentication.

## Features

- **User Management**: Create, read, update, and delete users
- **Authentication**: Secure JWT-based authentication
- **Data Validation**: Comprehensive input validation
- **Error Handling**: Proper error handling and response formats
- **Security**: Password hashing, CORS, rate limiting, and helmet
- **Pagination**: Support for paginated user listing
- **Soft Delete**: Users are soft-deleted instead of permanently removed

## Tech Stack

- **Backend**: Node.js + Express.js
- **Database**: PostgreSQL + Sequelize ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Environment Management**: dotenv
- **Security**: helmet, cors, express-rate-limit

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd user-management-system
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update `.env` with your database and configuration details

5. Create the database:
```sql
CREATE DATABASE user_management;
```

6. Start the server:
```bash
npm start
# or for development (with auto-reload)
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/users/login` - User login
- `POST /api/users/register` - User registration

### Protected Routes (Require Authentication)
- `GET /api/users` - Get all users (with pagination)
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/profile` - Update current user profile
- `GET /api/users/profile` - Get current user profile
- `POST /api/users/:id` - Create new user (admin)
- `PATCH /api/users/:id` - Update user (admin)
- `DELETE /api/users/:id` - Delete user (soft delete, admin)

### Public Routes
- `GET /api/health` - Health check endpoint

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_NAME` | Database name | `user_management` |
| `DB_USER` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | `your_password` |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `JWT_SECRET` | JWT secret key | Required |
| `JWT_EXPIRES_IN` | JWT token expiration | `7d` |
| `REFRESH_TOKEN_EXPIRES_IN` | Refresh token expiration | `30d` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `CORS_ORIGIN` | CORS origin | `http://localhost:3000` |

## Database Schema

The system uses a single `users` table with the following fields:

- `id` (Integer, Primary Key) - Auto-incrementing user ID
- `username` (Varchar) - Unique username (3-20 characters, letters, numbers, underscores)
- `email` (Varchar) - Unique email address
- `password` (Varchar) - BCrypt hashed password
- `firstName` (Varchar) - User's first name
- `lastName` (Varchar) - User's last name
- `isActive` (Boolean) - Account status (soft delete)
- `createdAt` (DateTime) - Record creation timestamp
- `updatedAt` (DateTime) - Last update timestamp

## Error Responses

All error responses follow this format:
```json
{
  "status": "error",
  "message": "Error description",
  "errors": ["Error details array", ...]
}
```

## Success Responses

All success responses follow this format:
```json
{
  "status": "success",
  "message": "Operation description",
  "data": { /* Response data */ }
}
```

## Security Features

- **Password Hashing**: All passwords are hashed using BCrypt
- **JWT Authentication**: Stateless token-based authentication
- **CORS Protection**: Configurable CORS settings
- **Rate Limiting**: Prevents brute force attacks
- **Helmet**: Security headers for Express.js
- **Input Validation**: Comprehensive validation for all endpoints
- **SQL Injection Prevention**: Sequelize ORM prevents SQL injection
- **XSS Protection**: Content security policies through helmet

## Testing

Run tests with:
```bash
npm test
```

## Development

For development with auto-reload:
```bash
npm run dev
```

The server will be available at `http://localhost:3000`

## Database Migration

To run database migrations (if implemented):
```bash
npx sequelize-cli db:migrate
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.