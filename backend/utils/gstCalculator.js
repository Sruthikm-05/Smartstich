export const calculateGST = (amount, rate = 18) => {
  return (amount * rate) / 100;
};