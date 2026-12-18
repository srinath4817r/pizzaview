export const FOOD_GST_RATE = 0.05; // 5% Restaurant GST in India
export const FREE_DELIVERY_THRESHOLD_INR = 499;
export const STANDARD_DELIVERY_FEE_INR = 39;
export const EXPRESS_DELIVERY_FEE_INR = 69;

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}
