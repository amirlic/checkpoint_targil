import express from 'express';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

const app = express();
const port = 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/userdb';

app.use(express.json());

// Add CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
  socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
})
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => {
    console.log('MongoDB connection error:', err);
    console.log('Make sure MongoDB is running on your system');
    process.exit(1);
  });

const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  emailAddress: { type: String, unique: true },
  password: String,
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Middleware to check MongoDB connection
app.use((req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ 
      error: 'Database connection not ready. Please make sure MongoDB is running.' 
    });
  }
  next();
});

const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10);
};

app.post('/create', async (req, res) => {
  const { firstName, lastName, emailAddress, password } = req.body;

  // Add validation logging
  console.log('Received create request:', { firstName, lastName, emailAddress, password: '***' });

  // Validate input
  if (!firstName || !lastName || !emailAddress || !password) {
    console.log('Validation failed: Missing required fields');
    return res.status(400).json({ 
      error: 'All fields are required',
      missing: {
        firstName: !firstName,
        lastName: !lastName,
        emailAddress: !emailAddress,
        password: !password
      }
    });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(emailAddress)) {
    console.log('Validation failed: Invalid email format');
    return res.status(400).json({ error: 'Invalid email format' });
  }

  // Validate password length
  if (password.length < 6) {
    console.log('Validation failed: Password too short');
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }

  try {
    console.log('Checking for existing user...');
    const existingUser = await User.findOne({ emailAddress });
    if (existingUser) {
      console.log('User already exists:', emailAddress);
      return res.status(400).json({ error: 'User already exists' });
    }

    console.log('Hashing password...');
    const hashedPassword = await hashPassword(password);

    console.log('Creating new user...');
    const newUser = new User({
      firstName,
      lastName,
      emailAddress,
      password: hashedPassword
    });

    console.log('Saving user to database...');
    const savedUser = await newUser.save();
    console.log('User saved successfully:', savedUser._id);

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: savedUser._id,
        firstName: savedUser.firstName,
        lastName: savedUser.lastName,
        emailAddress: savedUser.emailAddress
      }
    });

  } catch (error) {
    console.error('Create user error details:', error);
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    
    // Handle specific MongoDB errors
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Email address already exists' });
    }
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation error', 
        details: error.message 
      });
    }
    
    res.status(500).json({ 
      error: 'Server error during user creation',
      details: error.message 
    });
  }
});

app.delete('/users', async (req, res) => {
  const { firstName, lastName, emailAddress } = req.body;

  try {
    const deletedUser = await User.findOneAndDelete({
      firstName: firstName,
      lastName: lastName,
      emailAddress: emailAddress
    });
    
    if (!deletedUser) {
      return res.status(404).json({ error: 'User not found with provided details' });
    }

    res.json({ 
      message: 'User deleted successfully',
      deletedUser: {
        firstName: deletedUser.firstName,
        lastName: deletedUser.lastName,
        emailAddress: deletedUser.emailAddress
      }
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/users', async (req, res) => {
  try {
    const users = await User.find({}, '-password');
    
    res.json({
      users: users,
      count: users.length
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: error.message 
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
  console.log('MongoDB connection state:', mongoose.connection.readyState);
});