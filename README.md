# Task Management Backend

A comprehensive NestJS-based task management system built with Nx monorepo architecture, featuring JWT authentication, role-based authorization, and analytics capabilities.

## 🏗️ Architecture

This project follows a modular monorepo structure using Nx:

```
task-management-backend/
├── apps/
│   └── api/                 # Main NestJS API application
├── libs/
│   ├── auth/               # Authentication & JWT implementation
│   ├── users/              # User management module
│   ├── tasks/              # Task management module
│   ├── analytics/          # Analytics & reporting (Admin only)
│   ├── models/             # Shared DTOs, enums, schemas
│   ├── data-access/        # Database repositories
│   └── utils/              # Shared utilities & error handling
└── scripts/                # Database initialization scripts
```

## 🚀 Features

### Authentication & Authorization

- **JWT-based authentication** with Passport strategies
- **Role-based access control** (USER, ADMIN)
- **Secure password hashing** with bcrypt
- **Protected routes** with guards and decorators

### Task Management

- **CRUD operations** for tasks
- **Status tracking** (TODO, IN_PROGRESS, DONE)
- **Priority levels** (LOW, MEDIUM, HIGH, URGENT)
- **User ownership** - users can only manage their own tasks
- **Admin override** - admins can manage all tasks

### Analytics (Admin Only)

- **Task statistics** by status and priority
- **Completion metrics** and average completion time
- **Per-user task counts** and performance
- **Completion rates** and trends

### Technical Features

- **MongoDB integration** with Mongoose
- **Input validation** with class-validator
- **Error handling** with custom exceptions
- **API documentation** with Swagger/OpenAPI
- **Docker support** for containerization
- **Comprehensive testing** with Jest

## 🛠️ Tech Stack

- **Framework**: NestJS 9+
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT with Passport
- **Validation**: class-validator & class-transformer
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest
- **Containerization**: Docker & Docker Compose
- **Monorepo**: Nx

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- MongoDB (local or Docker)
- Docker & Docker Compose (optional)

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

1. **Clone and setup**:

   ```bash
   git clone <repository-url>
   cd task-management-backend
   cp env.example .env
   ```

2. **Start with Docker**:

   ```bash
   docker-compose up -d
   ```

3. **Access the application**:
   - API: http://localhost:3000
   - Swagger Docs: http://localhost:3000/api/docs
   - MongoDB Express: http://localhost:8081 (admin/password)

### Option 2: Local Development

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Start MongoDB**:

   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:7.0

   # Or use local MongoDB installation
   mongod
   ```

3. **Setup environment**:

   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Start the application**:

   ```bash
   # Development mode
   npm run start:dev

   # Or using Nx
   npx nx serve api
   ```

## 🔧 Environment Configuration

Create a `.env` file based on `env.example`:

```env
# Database Configuration
DATABASE_URI=mongodb://localhost:27017/task-management

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# Application Configuration
NODE_ENV=development
PORT=3000
```

## 📚 API Documentation

Once the application is running, visit http://localhost:3000/api/docs for interactive Swagger documentation.

### Key Endpoints

#### Authentication

- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user

#### Tasks (Protected)

- `GET /api/v1/tasks` - Get user's tasks (or all tasks for admin)
- `POST /api/v1/tasks` - Create new task
- `GET /api/v1/tasks/:id` - Get specific task
- `PUT /api/v1/tasks/:id` - Update task
- `DELETE /api/v1/tasks/:id` - Delete task

#### Users (Protected)

- `GET /api/v1/users/profile` - Get current user profile
- `PUT /api/v1/users/:id` - Update user (own profile or admin)
- `GET /api/v1/users` - Get all users (admin only)
- `DELETE /api/v1/users/:id` - Delete user (admin only)

#### Analytics (Admin Only)

- `GET /api/v1/analytics/tasks` - Get task analytics and statistics

## 🧪 Testing

Run the test suite:

```bash
# Run all tests
npm test

# Run tests for specific library
npx nx test auth
npx nx test tasks

# Run tests with coverage
npm run test:cov

# Run e2e tests
npm run test:e2e
```

## 🐳 Docker

### Build and Run

```bash
# Build the Docker image
docker build -f api/Dockerfile -t task-management-api .

# Run the container
docker run -p 3000:3000 task-management-api
```

### Docker Compose Services

- **api**: NestJS application (port 3000)
- **mongo**: MongoDB database (port 27017)
- **mongo-express**: MongoDB web interface (port 8081)

## 🔐 Security Features

- **JWT Authentication** with configurable expiration
- **Password hashing** using bcrypt with salt rounds
- **Role-based authorization** with decorators and guards
- **Input validation** and sanitization
- **CORS protection** configurable origins
- **Error handling** without information leakage

## 📊 Database Schema

### Users Collection

```typescript
{
  _id: ObjectId,
  email: string (unique),
  password: string (hashed),
  firstName: string,
  lastName: string,
  role: 'user' | 'admin',
  createdAt: Date,
  updatedAt: Date
}
```

### Tasks Collection

```typescript
{
  _id: ObjectId,
  title: string,
  description?: string,
  status: 'todo' | 'in_progress' | 'done',
  priority: 'low' | 'medium' | 'high' | 'urgent',
  userId: ObjectId (ref: User),
  dueDate?: Date,
  completedAt?: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## 🚀 Deployment

### Production Considerations

1. **Environment Variables**:

   - Use strong JWT secrets
   - Configure production database URLs
   - Set appropriate CORS origins

2. **Database**:

   - Use MongoDB Atlas or managed MongoDB service
   - Configure proper indexes for performance
   - Set up database backups

3. **Security**:

   - Use HTTPS in production
   - Implement rate limiting
   - Set up monitoring and logging

4. **Docker Production**:

   ```bash
   # Build production image
   docker build -f api/Dockerfile -t task-management-api:prod .

   # Run with production environment
   docker run -p 3000:3000 \
     -e NODE_ENV=production \
     -e DATABASE_URI=mongodb://your-production-db \
     -e JWT_SECRET=your-production-secret \
     task-management-api:prod
   ```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:

- Check the [Issues](https://github.com/your-repo/issues) page
- Review the API documentation at `/api/docs`
- Check the test files for usage examples

---

**Happy coding! 🎉**
