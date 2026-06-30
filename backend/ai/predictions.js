import Order from '../models/Order.js'
import Worker from '../models/Worker.js'

// AI Prediction Engine
export const getPredictions = async () => {
  const predictions = []
  
  // 1. Workload Prediction
  const pendingOrders = await Order.countDocuments({ status: 'pending' })
  const inProduction = await Order.countDocuments({ status: 'in-production' })
  const availableWorkers = await Worker.countDocuments({ isAvailable: true })
  
  const workloadScore = (inProduction + pendingOrders) / Math.max(availableWorkers, 1)
  
  if (workloadScore > 3) {
    predictions.push({
      type: 'warning',
      message: '⚠️ High workload detected. Consider hiring more workers.',
      priority: 'high'
    })
  }

  // 2. Delay Risk Prediction
  const atRiskOrders = await Order.find({
    status: { $ne: 'completed' },
    deadline: { $lt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) }
  }).countDocuments()

  if (atRiskOrders > 0) {
    predictions.push({
      type: 'danger',
      message: `⚠️ ${atRiskOrders} orders are at risk of missing deadlines`,
      priority: 'high'
    })
  }

  // 3. Efficiency Analysis
  const completedThisWeek = await Order.countDocuments({
    status: 'completed',
    updatedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
  })

  const efficiency = (completedThisWeek / Math.max(inProduction, 1)) * 100

  predictions.push({
    type: 'info',
    message: `📊 Production efficiency is at ${efficiency.toFixed(1)}% this week`,
    priority: 'medium'
  })

  // 4. Resource Optimization
  const idleWorkers = await Worker.countDocuments({ 
    isAvailable: true,
    assignedOrder: null 
  })

  if (idleWorkers > 0 && pendingOrders > 0) {
    predictions.push({
      type: 'optimization',
      message: `💡 Assign ${idleWorkers} idle workers to pending orders`,
      priority: 'medium'
    })
  }

  // 5. Trend Prediction
  const lastMonthOrders = await Order.countDocuments({
    createdAt: { 
      $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      $lt: new Date()
    }
  })

  const previousMonthOrders = await Order.countDocuments({
    createdAt: { 
      $gte: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      $lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    }
  })

  const growthRate = ((lastMonthOrders - previousMonthOrders) / Math.max(previousMonthOrders, 1)) * 100

  if (growthRate > 20) {
    predictions.push({
      type: 'trend',
      message: `📈 Business growing at ${growthRate.toFixed(1)}% month-over-month`,
      priority: 'low'
    })
  }

  return predictions
}