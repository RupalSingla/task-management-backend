const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.DATABASE_URI || 'mongodb://localhost:27017/task-management';

async function seedDatabase() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db('task-management');
    
    // Clear existing data
    await db.collection('users').deleteMany({});
    await db.collection('tasks').deleteMany({});
    console.log('Cleared existing data');
    
    // Create indexes
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    await db.collection('tasks').createIndex({ userId: 1 });
    await db.collection('tasks').createIndex({ status: 1 });
    console.log('Created indexes');
    
    // Seed users
    const hashedPassword = await bcrypt.hash('password123', 12);
    
    const users = [
      {
        email: 'admin@taskmanagement.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        email: 'john.doe@example.com',
        password: hashedPassword,
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        email: 'jane.smith@example.com',
        password: hashedPassword,
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
    
    const userResult = await db.collection('users').insertMany(users);
    console.log(`Inserted ${userResult.insertedCount} users`);
    
    // Get user IDs for tasks
    const insertedUsers = await db.collection('users').find({}).toArray();
    const adminUser = insertedUsers.find(u => u.role === 'admin');
    const regularUsers = insertedUsers.filter(u => u.role === 'user');
    
    // Seed tasks
    const tasks = [
      {
        title: 'Setup project architecture',
        description: 'Design and implement the Nx monorepo structure',
        status: 'done',
        priority: 'high',
        userId: adminUser._id,
        dueDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
        completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Implement authentication',
        description: 'Add JWT-based authentication with Passport',
        status: 'done',
        priority: 'high',
        userId: adminUser._id,
        dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Create user management API',
        description: 'Implement CRUD operations for user management',
        status: 'in_progress',
        priority: 'medium',
        userId: adminUser._id,
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(),
      },
      {
        title: 'Complete task management features',
        description: 'Finish implementing task CRUD operations',
        status: 'todo',
        priority: 'medium',
        userId: regularUsers[0]._id,
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Write unit tests',
        description: 'Add comprehensive test coverage for all modules',
        status: 'todo',
        priority: 'high',
        userId: regularUsers[0]._id,
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Setup Docker configuration',
        description: 'Create Dockerfile and docker-compose.yml',
        status: 'done',
        priority: 'low',
        userId: regularUsers[1]._id,
        dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        title: 'Implement analytics dashboard',
        description: 'Create analytics endpoints for task statistics',
        status: 'in_progress',
        priority: 'medium',
        userId: regularUsers[1]._id,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(),
      },
    ];
    
    const taskResult = await db.collection('tasks').insertMany(tasks);
    console.log(`Inserted ${taskResult.insertedCount} tasks`);
    
    console.log('\n🎉 Database seeded successfully!');
    console.log('\nSample users created:');
    console.log('- admin@taskmanagement.com (password: password123) - ADMIN');
    console.log('- john.doe@example.com (password: password123) - USER');
    console.log('- jane.smith@example.com (password: password123) - USER');
    
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await client.close();
    console.log('Database connection closed');
  }
}

seedDatabase();
