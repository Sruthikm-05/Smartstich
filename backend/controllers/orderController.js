import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import { estimateTime } from '../ai/timeEstimator.js';

// ============= CRUD OPERATIONS (Your existing code) =============

// @desc    Create new order
// @route   POST /api/orders
const createOrder = asyncHandler(async (req, res) => {
  const { orderNumber, customerName, items, deadline } = req.body;
  
  // Check if order number already exists for this user
  const existingOrder = await Order.findOne({ 
    user: req.user._id, 
    orderNumber 
  });
  
  if (existingOrder) {
    res.status(400);
    throw new Error('Order number already exists for your account');
  }

  // AI estimate
  const estimatedTime = estimateTime(items);
  
  const order = new Order({
    user: req.user._id,
    orderNumber,
    customerName,
    items,
    deadline,
    estimatedTime,
  });
  
  const createdOrder = await order.save();
  res.status(201).json(createdOrder);
});

// @desc    Get all orders for logged-in user
// @route   GET /api/orders
const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate('assignedWorkers', 'name skill')
    .sort({ createdAt: -1 });
  res.json(orders);
});

// @desc    Get order by ID (verify ownership)
// @route   GET /api/orders/:id
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ 
    _id: req.params.id, 
    user: req.user._id
  }).populate('assignedWorkers');
  
  if (order) {
    res.json(order);
  } else {
    res.status(404);
    throw new Error('Order not found');
  }
});

// @desc    Update order (verify ownership)
// @route   PUT /api/orders/:id
const updateOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ 
    _id: req.params.id, 
    user: req.user._id
  });
  
  if (order) {
    order.status = req.body.status || order.status;
    order.assignedWorkers = req.body.assignedWorkers || order.assignedWorkers;
    order.items = req.body.items || order.items;
    order.deadline = req.body.deadline || order.deadline;
    
    if (req.body.status === 'completed' && !order.actualTime) {
      order.actualTime = req.body.actualTime || 0;
    }
    
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } else {
    res.status(404);
    throw new Error('Order not found');
  }
});

// @desc    Delete order (verify ownership)
// @route   DELETE /api/orders/:id
const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ 
    _id: req.params.id, 
    user: req.user._id
  });
  
  if (order) {
    await order.deleteOne();
    res.json({ message: 'Order removed' });
  } else {
    res.status(404);
    throw new Error('Order not found');
  }
});

// ============= AGGREGATION FUNCTIONS (NEW) =============

// @desc    Get order dashboard analytics with aggregation
// @route   GET /api/orders/analytics
const getOrderAnalytics = asyncHandler(async (req, res) => {
  const { startDate, endDate, status, priority } = req.query;
  
  // Build match conditions for current user
  const matchConditions = { user: req.user._id };
  
  if (startDate || endDate) {
    matchConditions.createdAt = {};
    if (startDate) matchConditions.createdAt.$gte = new Date(startDate);
    if (endDate) matchConditions.createdAt.$lte = new Date(endDate);
  }
  
  if (status && status !== 'all') matchConditions.status = status;
  if (priority && priority !== 'all') matchConditions.priority = priority;

  const analytics = await Order.aggregate([
    // Stage 1: Match user's orders with filters
    { $match: matchConditions },
    
    // Stage 2: Add computed fields
    {
      $addFields: {
        orderYear: { $year: "$createdAt" },
        orderMonth: { $month: "$createdAt" },
        orderWeek: { $week: "$createdAt" },
        orderDay: { $dayOfMonth: "$createdAt" },
        totalQuantity: {
          $sum: "$items.quantity"
        },
        totalValue: {
          $sum: { $multiply: ["$items.quantity", "$items.price"] }
        },
        isDelayed: {
          $cond: {
            if: { $and: ["$deadline", { $lt: ["$deadline", new Date()] }] },
            then: { $eq: ["$status", "pending"] },
            else: false
          }
        },
        daysToDeliver: {
          $ceil: {
            $divide: [
              { $subtract: ["$deadline", "$createdAt"] },
              1000 * 60 * 60 * 24
            ]
          }
        }
      }
    },
    
    // Stage 3: Facet for multiple aggregations
    {
      $facet: {
        // 1. Overall Statistics
        overallStats: [
          {
            $group: {
              _id: null,
              totalOrders: { $sum: 1 },
              totalQuantity: { $sum: "$totalQuantity" },
              totalRevenue: { $sum: "$totalValue" },
              averageOrderValue: { $avg: "$totalValue" },
              averageQuantity: { $avg: "$totalQuantity" },
              maxOrderValue: { $max: "$totalValue" },
              minOrderValue: { $min: "$totalValue" }
            }
          },
          {
            $project: {
              _id: 0,
              totalOrders: 1,
              totalQuantity: 1,
              totalRevenue: { $round: ["$totalRevenue", 2] },
              averageOrderValue: { $round: ["$averageOrderValue", 2] },
              averageQuantity: { $round: ["$averageQuantity", 2] },
              maxOrderValue: { $round: ["$maxOrderValue", 2] },
              minOrderValue: { $round: ["$minOrderValue", 2] }
            }
          }
        ],
        
        // 2. Status Distribution
        statusDistribution: [
          {
            $group: {
              _id: "$status",
              count: { $sum: 1 },
              revenue: { $sum: "$totalValue" },
              quantity: { $sum: "$totalQuantity" }
            }
          },
          {
            $project: {
              status: "$_id",
              count: 1,
              revenue: { $round: ["$revenue", 2] },
              quantity: 1,
              percentage: {
                $round: [
                  { $multiply: [{ $divide: ["$count", { $sum: "$count" }] }, 100] },
                  2
                ]
              }
            }
          },
          { $sort: { count: -1 } }
        ],
        
        // 3. Monthly Trends (for charts)
        monthlyTrends: [
          {
            $group: {
              _id: {
                year: "$orderYear",
                month: "$orderMonth"
              },
              monthName: { 
                $first: {
                  $dateToString: { format: "%Y-%m", date: "$createdAt" }
                }
              },
              orders: { $sum: 1 },
              revenue: { $sum: "$totalValue" },
              quantity: { $sum: "$totalQuantity" }
            }
          },
          { $sort: { "_id.year": 1, "_id.month": 1 } },
          {
            $project: {
              _id: 0,
              month: "$monthName",
              orders: 1,
              revenue: { $round: ["$revenue", 2] },
              quantity: 1,
              avgOrderValue: { $round: [{ $divide: ["$revenue", "$orders"] }, 2] }
            }
          }
        ],
        
        // 4. Weekly Trends (last 12 weeks)
        weeklyTrends: [
          {
            $group: {
              _id: {
                year: "$orderYear",
                week: "$orderWeek"
              },
              weekStart: { 
                $first: {
                  $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
                }
              },
              orders: { $sum: 1 },
              revenue: { $sum: "$totalValue" }
            }
          },
          { $sort: { "_id.year": -1, "_id.week": -1 } },
          { $limit: 12 },
          {
            $project: {
              _id: 0,
              week: "$weekStart",
              orders: 1,
              revenue: { $round: ["$revenue", 2] }
            }
          }
        ],
        
        // 5. Customer Analysis (top 10 customers)
        customerAnalysis: [
          {
            $group: {
              _id: "$customerName",
              totalOrders: { $sum: 1 },
              totalSpent: { $sum: "$totalValue" },
              avgOrderValue: { $avg: "$totalValue" },
              lastOrderDate: { $max: "$createdAt" }
            }
          },
          {
            $project: {
              customerName: "$_id",
              totalOrders: 1,
              totalSpent: { $round: ["$totalSpent", 2] },
              avgOrderValue: { $round: ["$avgOrderValue", 2] },
              lastOrderDate: 1
            }
          },
          { $sort: { totalSpent: -1 } },
          { $limit: 10 }
        ],
        
        // 6. Product Type Analysis (from items)
        productTypeAnalysis: [
          { $unwind: "$items" },
          {
            $group: {
              _id: "$items.product",
              totalOrders: { $sum: 1 },
              totalQuantity: { $sum: "$items.quantity" },
              totalRevenue: { 
                $sum: { $multiply: ["$items.quantity", "$items.price"] }
              }
            }
          },
          {
            $project: {
              productType: "$_id",
              totalOrders: 1,
              totalQuantity: 1,
              totalRevenue: { $round: ["$totalRevenue", 2] },
              avgQuantity: { $round: [{ $avg: "$totalQuantity" }, 2] }
            }
          },
          { $sort: { totalRevenue: -1 } }
        ],
        
        // 7. Delivery Performance
        deliveryPerformance: [
          {
            $group: {
              _id: null,
              avgDeliveryDays: { $avg: "$daysToDeliver" },
              delayedOrders: {
                $sum: { $cond: ["$isDelayed", 1, 0] }
              },
              onTimeOrders: {
                $sum: { $cond: ["$isDelayed", 0, 1] }
              },
              minDeliveryDays: { $min: "$daysToDeliver" },
              maxDeliveryDays: { $max: "$daysToDeliver" }
            }
          },
          {
            $project: {
              _id: 0,
              avgDeliveryDays: { $round: ["$avgDeliveryDays", 1] },
              delayedOrders: 1,
              onTimeOrders: 1,
              onTimePercentage: {
                $round: [
                  {
                    $multiply: [
                      { $divide: ["$onTimeOrders", { $add: ["$onTimeOrders", "$delayedOrders"] }] },
                      100
                    ]
                  },
                  2
                ]
              },
              minDeliveryDays: 1,
              maxDeliveryDays: 1
            }
          }
        ],
        
        // 8. Priority Analysis
        priorityAnalysis: [
          {
            $match: { priority: { $exists: true, $ne: null } }
          },
          {
            $group: {
              _id: "$priority",
              count: { $sum: 1 },
              revenue: { $sum: "$totalValue" },
              avgDeliveryDays: { $avg: "$daysToDeliver" }
            }
          },
          {
            $project: {
              priority: "$_id",
              count: 1,
              revenue: { $round: ["$revenue", 2] },
              avgDeliveryDays: { $round: ["$avgDeliveryDays", 1] }
            }
          },
          { $sort: { count: -1 } }
        ],
        
        // 9. Top Products by Quantity
        topProducts: [
          { $unwind: "$items" },
          {
            $group: {
              _id: "$items.product",
              totalQuantity: { $sum: "$items.quantity" },
              totalRevenue: { 
                $sum: { $multiply: ["$items.quantity", "$items.price"] }
              },
              orderCount: { $sum: 1 }
            }
          },
          {
            $project: {
              product: "$_id",
              totalQuantity: 1,
              totalRevenue: { $round: ["$totalRevenue", 2] },
              orderCount: 1
            }
          },
          { $sort: { totalQuantity: -1 } },
          { $limit: 10 }
        ],
        
        // 10. Pending Orders Analysis
        pendingOrdersAnalysis: [
          {
            $match: {
              status: { $in: ["pending", "in-production"] }
            }
          },
          {
            $group: {
              _id: "$status",
              count: { $sum: 1 },
              totalValue: { $sum: "$totalValue" },
              urgentOrders: {
                $sum: {
                  $cond: [
                    { $and: [
                      { $eq: ["$priority", "high"] },
                      { $lt: ["$deadline", new Date()] }
                    ] },
                    1,
                    0
                  ]
                }
              }
            }
          },
          {
            $project: {
              status: "$_id",
              count: 1,
              totalValue: { $round: ["$totalValue", 2] },
              urgentOrders: 1
            }
          }
        ],
        
        // 11. Completion Rate by Month
        completionRate: [
          {
            $group: {
              _id: {
                year: "$orderYear",
                month: "$orderMonth"
              },
              monthName: { 
                $first: {
                  $dateToString: { format: "%Y-%m", date: "$createdAt" }
                }
              },
              totalOrders: { $sum: 1 },
              completedOrders: {
                $sum: {
                  $cond: [{ $in: ["$status", ["completed", "delivered"]] }, 1, 0]
                }
              }
            }
          },
          {
            $project: {
              _id: 0,
              month: "$monthName",
              totalOrders: 1,
              completedOrders: 1,
              completionRate: {
                $round: [
                  { $multiply: [{ $divide: ["$completedOrders", "$totalOrders"] }, 100] },
                  2
                ]
              }
            }
          },
          { $sort: { month: -1 } },
          { $limit: 12 }
        ]
      }
    },
    
    // Stage 4: Format the final output
    {
      $project: {
        overallStats: { $arrayElemAt: ["$overallStats", 0] },
        statusDistribution: 1,
        monthlyTrends: 1,
        weeklyTrends: 1,
        customerAnalysis: 1,
        productTypeAnalysis: 1,
        deliveryPerformance: { $arrayElemAt: ["$deliveryPerformance", 0] },
        priorityAnalysis: 1,
        topProducts: 1,
        pendingOrdersAnalysis: 1,
        completionRate: 1
      }
    }
  ]);

  res.json({
    success: true,
    data: analytics[0] || {
      overallStats: {
        totalOrders: 0,
        totalQuantity: 0,
        totalRevenue: 0,
        averageOrderValue: 0,
        averageQuantity: 0,
        maxOrderValue: 0,
        minOrderValue: 0
      },
      statusDistribution: [],
      monthlyTrends: [],
      weeklyTrends: [],
      customerAnalysis: [],
      productTypeAnalysis: [],
      deliveryPerformance: {
        avgDeliveryDays: 0,
        delayedOrders: 0,
        onTimeOrders: 0,
        onTimePercentage: 0,
        minDeliveryDays: 0,
        maxDeliveryDays: 0
      },
      priorityAnalysis: [],
      topProducts: [],
      pendingOrdersAnalysis: [],
      completionRate: []
    }
  });
});

// @desc    Get real-time order statistics for dashboard
// @route   GET /api/orders/statistics
const getOrderStatistics = asyncHandler(async (req, res) => {
  const statistics = await Order.aggregate([
    { $match: { user: req.user._id } },
    {
      $facet: {
        // Today's orders
        todayOrders: [
          {
            $match: {
              createdAt: {
                $gte: new Date(new Date().setHours(0, 0, 0, 0)),
                $lte: new Date(new Date().setHours(23, 59, 59, 999))
              }
            }
          },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              revenue: { 
                $sum: { 
                  $sum: { $multiply: ["$items.quantity", "$items.price"] }
                }
              }
            }
          }
        ],
        
        // This week's orders
        weekOrders: [
          {
            $match: {
              createdAt: {
                $gte: new Date(new Date().setDate(new Date().getDate() - 7))
              }
            }
          },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              revenue: { 
                $sum: { 
                  $sum: { $multiply: ["$items.quantity", "$items.price"] }
                }
              }
            }
          }
        ],
        
        // This month's orders
        monthOrders: [
          {
            $match: {
              createdAt: {
                $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
              }
            }
          },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              revenue: { 
                $sum: { 
                  $sum: { $multiply: ["$items.quantity", "$items.price"] }
                }
              }
            }
          }
        ],
        
        // Pending orders
        pendingOrders: [
          {
            $match: {
              status: { $in: ["pending", "in-production"] }
            }
          },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              urgent: {
                $sum: {
                  $cond: [
                    { $eq: ["$priority", "high"] },
                    1,
                    0
                  ]
                }
              },
              totalValue: { 
                $sum: { 
                  $sum: { $multiply: ["$items.quantity", "$items.price"] }
                }
              }
            }
          }
        ],
        
        // Completed orders
        completedOrders: [
          {
            $match: { status: "completed" }
          },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              revenue: { 
                $sum: { 
                  $sum: { $multiply: ["$items.quantity", "$items.price"] }
                }
              }
            }
          }
        ],
        
        // Delivered orders
        deliveredOrders: [
          {
            $match: { status: "delivered" }
          },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              revenue: { 
                $sum: { 
                  $sum: { $multiply: ["$items.quantity", "$items.price"] }
                }
              }
            }
          }
        ]
      }
    }
  ]);

  const result = statistics[0];
  
  res.json({
    success: true,
    data: {
      today: result.todayOrders[0] || { count: 0, revenue: 0 },
      week: result.weekOrders[0] || { count: 0, revenue: 0 },
      month: result.monthOrders[0] || { count: 0, revenue: 0 },
      pending: result.pendingOrders[0] || { count: 0, urgent: 0, totalValue: 0 },
      completed: result.completedOrders[0] || { count: 0, revenue: 0 },
      delivered: result.deliveredOrders[0] || { count: 0, revenue: 0 }
    }
  });
});

// @desc    Get order timeline data for charts
// @route   GET /api/orders/timeline
const getOrderTimeline = asyncHandler(async (req, res) => {
  const { period = 'monthly' } = req.query; // daily, weekly, monthly, yearly
  
  let groupBy;
  let dateFormat;
  
  switch(period) {
    case 'daily':
      groupBy = {
        year: { $year: "$createdAt" },
        month: { $month: "$createdAt" },
        day: { $dayOfMonth: "$createdAt" }
      };
      dateFormat = "%Y-%m-%d";
      break;
    case 'weekly':
      groupBy = {
        year: { $year: "$createdAt" },
        week: { $week: "$createdAt" }
      };
      dateFormat = "%Y-W%V";
      break;
    case 'yearly':
      groupBy = {
        year: { $year: "$createdAt" }
      };
      dateFormat = "%Y";
      break;
    default: // monthly
      groupBy = {
        year: { $year: "$createdAt" },
        month: { $month: "$createdAt" }
      };
      dateFormat = "%Y-%m";
  }
  
  const timeline = await Order.aggregate([
    { $match: { user: req.user._id } },
    {
      $group: {
        _id: groupBy,
        period: { 
          $first: { $dateToString: { format: dateFormat, date: "$createdAt" } }
        },
        orders: { $sum: 1 },
        revenue: { 
          $sum: { 
            $sum: { $multiply: ["$items.quantity", "$items.price"] }
          }
        },
        quantity: { 
          $sum: { $sum: "$items.quantity" }
        }
      }
    },
    { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
    {
      $project: {
        _id: 0,
        period: 1,
        orders: 1,
        revenue: { $round: ["$revenue", 2] },
        quantity: 1
      }
    }
  ]);
  
  res.json({
    success: true,
    data: timeline
  });
});

// @desc    Get order forecasting data
// @route   GET /api/orders/forecast
const getOrderForecast = asyncHandler(async (req, res) => {
  const forecast = await Order.aggregate([
    { $match: { user: req.user._id } },
    {
      $match: {
        createdAt: {
          $gte: new Date(new Date().setMonth(new Date().getMonth() - 6))
        }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" }
        },
        monthName: { 
          $first: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }
        },
        totalOrders: { $sum: 1 },
        totalRevenue: { 
          $sum: { 
            $sum: { $multiply: ["$items.quantity", "$items.price"] }
          }
        }
      }
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
    {
      $group: {
        _id: null,
        historicalData: {
          $push: {
            month: "$monthName",
            orders: "$totalOrders",
            revenue: "$totalRevenue"
          }
        },
        avgMonthlyOrders: { $avg: "$totalOrders" },
        avgMonthlyRevenue: { $avg: "$totalRevenue" }
      }
    },
    {
      $project: {
        _id: 0,
        historicalData: 1,
        avgMonthlyOrders: { $round: ["$avgMonthlyOrders", 0] },
        avgMonthlyRevenue: { $round: ["$avgMonthlyRevenue", 2] },
        forecast: {
          nextMonth: {
            orders: { $round: ["$avgMonthlyOrders", 0] },
            revenue: { $round: ["$avgMonthlyRevenue", 2] }
          },
          nextQuarter: {
            orders: { $round: [{ $multiply: ["$avgMonthlyOrders", 3] }, 0] },
            revenue: { $round: [{ $multiply: ["$avgMonthlyRevenue", 3] }, 2] }
          }
        }
      }
    }
  ]);
  
  res.json({
    success: true,
    data: forecast[0] || {
      historicalData: [],
      avgMonthlyOrders: 0,
      avgMonthlyRevenue: 0,
      forecast: {
        nextMonth: { orders: 0, revenue: 0 },
        nextQuarter: { orders: 0, revenue: 0 }
      }
    }
  });
});

// Export all functions
export { 
  createOrder, 
  getOrders, 
  getOrderById, 
  updateOrder, 
  deleteOrder,
  getOrderAnalytics,
  getOrderStatistics,
  getOrderTimeline,
  getOrderForecast
};