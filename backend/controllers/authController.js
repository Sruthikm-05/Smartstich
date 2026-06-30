import asyncHandler from 'express-async-handler';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Worker from '../models/Worker.js';
import Inventory from '../models/Inventory.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// Helper function to seed sample data for new users
const seedUserData = async (userId) => {
  try {
    // Check if user already has data
    const existingOrders = await Order.findOne({ user: userId });
    if (existingOrders) return;

    // Create sample order
    const sampleOrder = new Order({
      user: userId,
      orderNumber: 'ORD-001',
      customerName: 'Sample Customer',
      items: [{
        description: 'Cotton Shirt',
        quantity: 10,
        rate: 500
      }],
      status: 'pending',
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      estimatedTime: 5
    });
    await sampleOrder.save();

    // Create second sample order
    const sampleOrder2 = new Order({
      user: userId,
      orderNumber: 'ORD-002',
      customerName: 'Premium Client',
      items: [{
        description: 'Silk Saree',
        quantity: 5,
        rate: 2000
      }],
      status: 'in-production',
      deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      estimatedTime: 8
    });
    await sampleOrder2.save();

    // Create third sample order
    const sampleOrder3 = new Order({
      user: userId,
      orderNumber: 'ORD-003',
      customerName: 'Wholesale Buyer',
      items: [
        {
          description: 'T-Shirts',
          quantity: 50,
          rate: 300
        },
        {
          description: 'Jeans',
          quantity: 25,
          rate: 800
        }
      ],
      status: 'completed',
      deadline: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      estimatedTime: 15,
      actualTime: 14
    });
    await sampleOrder3.save();

    // Create sample workers
    const workers = [
      { 
        user: userId, 
        name: 'Rajesh Kumar', 
        skill: 'cutter', 
        hourlyWage: 200,
        isAvailable: true 
      },
      { 
        user: userId, 
        name: 'Priya Singh', 
        skill: 'tailor', 
        hourlyWage: 250,
        isAvailable: true 
      },
      { 
        user: userId, 
        name: 'Amit Patel', 
        skill: 'finisher', 
        hourlyWage: 180,
        isAvailable: false,
        assignedOrder: sampleOrder2._id
      }
    ];
    await Worker.insertMany(workers);

    // Create sample inventory
    const inventory = [
      { 
        user: userId, 
        name: 'Cotton Fabric', 
        category: 'fabric', 
        quantity: 150, 
        unit: 'meter', 
        reorderLevel: 30,
        pricePerUnit: 250
      },
      { 
        user: userId, 
        name: 'Polyester Thread', 
        category: 'thread', 
        quantity: 75, 
        unit: 'roll', 
        reorderLevel: 20,
        pricePerUnit: 50
      },
      { 
        user: userId, 
        name: 'Metal Buttons', 
        category: 'button', 
        quantity: 500, 
        unit: 'piece', 
        reorderLevel: 100,
        pricePerUnit: 5
      },
      { 
        user: userId, 
        name: 'Zippers', 
        category: 'zipper', 
        quantity: 200, 
        unit: 'piece', 
        reorderLevel: 50,
        pricePerUnit: 15
      }
    ];
    await Inventory.insertMany(inventory);

    console.log(`✅ Sample data created for user: ${userId}`);
  } catch (error) {
    console.error('Error seeding user data:', error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  
  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Register new user with sample data
// @route   POST /api/auth/register
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  
  // Check if user exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  // Create new user
  const user = await User.create({ 
    name, 
    email, 
    password, 
    role: role || 'worker' 
  });

  if (user) {
    // Seed sample data for new user
    await seedUserData(user._id);

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Get user profile
// @route   GET /api/auth/profile
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.json(user);
});

// @desc    Update user profile
// @route   PUT /api/auth/profile
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  
  if (user) {
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    
    if (req.body.password) {
      user.password = req.body.password;
    }
    
    const updatedUser = await user.save();
    
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      token: generateToken(updatedUser._id),
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Delete user account and all associated data
// @route   DELETE /api/auth/profile
const deleteUserAccount = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  
  // Delete all user data
  await Order.deleteMany({ user: userId });
  await Worker.deleteMany({ user: userId });
  await Inventory.deleteMany({ user: userId });
  await User.findByIdAndDelete(userId);
  
  res.json({ message: 'Account and all associated data deleted successfully' });
});

export { 
  loginUser, 
  registerUser, 
  getUserProfile, 
  updateUserProfile,
  deleteUserAccount 
};