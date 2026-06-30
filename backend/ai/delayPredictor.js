// Placeholder for AI delay prediction
export const predictDelay = (order) => {
  // In real scenario, use historical data and ML
  const currentTime = new Date();
  const deadline = new Date(order.deadline);
  const diffHours = (deadline - currentTime) / (1000 * 60 * 60);
  // Simple rule: if less than 24h and not started, predict delay
  if (order.status === 'pending' && diffHours < 24) {
    return { isDelayed: true, reason: 'Order not started, deadline close' };
  }
  return { isDelayed: false };
};