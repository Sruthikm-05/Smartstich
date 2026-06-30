import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import workerRoutes from './routes/workerRoutes.js';
import productionRoutes from './routes/productionRoutes.js';
import inventoryRoutes from './routes/inventoryRoutes.js';
import billingRoutes from './routes/billingRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import Order from './models/Order.js';  // Add this import
import Worker from './models/Worker.js';  // Add this import
import Inventory from './models/Inventory.js';  // Add this import

dotenv.config();
connectDB();

const app = express();
const httpServer = createServer(app);

// Configure CORS for both Express and Socket.IO
const corsOptions = {
  origin: 'http://localhost:3000', // Your frontend URL
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.use(express.json());

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: corsOptions,
  transports: ['websocket', 'polling']
});

// Socket.IO middleware for authentication
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication required'));
  }
  
  try {
    // Verify token (you can use your existing JWT verification)
    const jwt = token.split(' ')[1] || token;
    // Add your JWT verification logic here
    socket.userId = 'verified-user-id'; // Set from verified token
    next();
  } catch (err) {
    next(new Error('Invalid token'));
  }
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`✅ Client connected: ${socket.id}`);

  // Join a room based on user role or ID
  socket.on('join-dashboard', (userId) => {
    socket.join(`user-${userId}`);
    socket.join('dashboard');
    console.log(`User ${userId} joined dashboard room`);
  });

  // Order updates
  socket.on('order-updated', (orderData) => {
    // Broadcast to all connected clients
    io.emit('order-updated', orderData);
    // Also emit to specific rooms if needed
    io.to('dashboard').emit('dashboard-update', {
      type: 'ORDER_UPDATED',
      data: orderData
    });
  });

  // Production updates
  socket.on('production-updated', (productionData) => {
    io.emit('production-updated', productionData);
    io.to('dashboard').emit('dashboard-update', {
      type: 'PRODUCTION_UPDATED',
      data: productionData
    });
  });

  // Worker status updates
  socket.on('worker-status-changed', (workerData) => {
    io.emit('worker-status-changed', workerData);
    io.to('dashboard').emit('dashboard-update', {
      type: 'WORKER_STATUS_CHANGED',
      data: workerData
    });
  });

  // Inventory alerts
  socket.on('inventory-low', (inventoryData) => {
    io.emit('inventory-low', inventoryData);
    io.to('dashboard').emit('dashboard-update', {
      type: 'INVENTORY_LOW',
      data: inventoryData
    });
  });

  // New order created
  socket.on('new-order', (orderData) => {
    io.emit('new-order', orderData);
    io.to('dashboard').emit('dashboard-update', {
      type: 'NEW_ORDER',
      data: orderData
    });
  });

  // Billing updates
  socket.on('billing-updated', (billingData) => {
    io.emit('billing-updated', billingData);
    io.to('dashboard').emit('dashboard-update', {
      type: 'BILLING_UPDATED',
      data: billingData
    });
  });

  // AI predictions update
  socket.on('ai-predictions-updated', (predictionsData) => {
    io.emit('ai-predictions-updated', predictionsData);
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
    socket.leave('dashboard');
  });

  // Handle errors
  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });
});

// Make io accessible to routes
app.set('io', io);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/production', productionRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/ai', aiRoutes);

// TEMPORARY CLEAR DATA ROUTE - REMOVE AFTER USE
app.delete('/api/clear-all-data', async (req, res) => {
  try {
    const orderResult = await Order.deleteMany({});
    const workerResult = await Worker.deleteMany({});
    const inventoryResult = await Inventory.deleteMany({});
    
    res.json({
      message: 'All mock data cleared successfully!',
      cleared: {
        orders: orderResult.deletedCount,
        workers: workerResult.deletedCount,
        inventory: inventoryResult.deletedCount
      },
      instruction: 'Now insert your real data using MongoDB Compass'
    });
  } catch (error) {
    console.error('Error clearing data:', error);
    res.status(500).json({ 
      error: error.message,
      hint: 'Make sure models are imported correctly'
    });
  }
});

// Base route
app.get('/', (req, res) => {
  res.send('SmartStitch API is running...');
});

// Socket.IO health check
app.get('/api/socket-health', (req, res) => {
  res.json({
    status: 'ok',
    connectedClients: io.engine.clientsCount,
    rooms: Array.from(io.sockets.adapter.rooms.keys())
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🔌 Socket.IO server ready`);
  console.log(`🗑️  Clear data endpoint: DELETE http://localhost:${PORT}/api/clear-all-data`);
});