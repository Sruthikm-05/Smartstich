import Invoice from '../models/Invoice.js';

// Generate unique invoice number (e.g., INV-2024-0001)
export const generateInvoiceNumber = async () => {
  const lastInvoice = await Invoice.findOne().sort({ createdAt: -1 });
  let nextNum = 1;
  if (lastInvoice && lastInvoice.invoiceNumber) {
    const parts = lastInvoice.invoiceNumber.split('-');
    if (parts.length === 3) {
      nextNum = parseInt(parts[2]) + 1;
    }
  }
  const year = new Date().getFullYear();
  const padded = String(nextNum).padStart(4, '0');
  return `INV-${year}-${padded}`;
};

export const calculateGST = (amount, rate = 18) => {
  return (amount * rate) / 100;
};