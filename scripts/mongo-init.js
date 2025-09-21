// MongoDB initialization script
db = db.getSiblingDB('task-management');

// Create collections
db.createCollection('users');
db.createCollection('tasks');

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.tasks.createIndex({ userId: 1 });
db.tasks.createIndex({ status: 1 });
db.tasks.createIndex({ priority: 1 });
db.tasks.createIndex({ createdAt: -1 });

// Create a default admin user (optional)
db.users.insertOne({
  email: 'admin@taskmanagement.com',
  password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBd.3nLzL0Q7K6', // password: admin123
  firstName: 'Admin',
  lastName: 'User',
  role: 'admin',
  createdAt: new Date(),
  updatedAt: new Date()
});

print('Database initialized successfully!');
