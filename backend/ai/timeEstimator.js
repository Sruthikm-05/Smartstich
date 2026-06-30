// Simple rule‑based estimator (placeholder for ML)
export const estimateTime = (items) => {
  if (!items || items.length === 0) return 0;
  let totalHours = 0;
  items.forEach(item => {
    // Assume each item takes 0.5 hour per piece, plus complexity factor
    totalHours += item.quantity * 0.5;
  });
  return Math.round(totalHours * 10) / 10; // round to 1 decimal
};