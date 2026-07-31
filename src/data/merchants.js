export const MERCHANTS = [
  { id: 'M001', name: 'Amazon India', category: 'E-commerce', isInternational: false, riskFactor: 0.1 },
  { id: 'M002', name: 'Flipkart', category: 'E-commerce', isInternational: false, riskFactor: 0.1 },
  { id: 'M003', name: 'Swiggy', category: 'Food', isInternational: false, riskFactor: 0.05 },
  { id: 'M004', name: 'Zomato', category: 'Food', isInternational: false, riskFactor: 0.05 },
  { id: 'M005', name: 'Myntra', category: 'Fashion', isInternational: false, riskFactor: 0.1 },
  { id: 'M006', name: 'BookMyShow', category: 'Entertainment', isInternational: false, riskFactor: 0.05 },
  { id: 'M007', name: 'MakeMyTrip', category: 'Travel', isInternational: false, riskFactor: 0.15 },
  { id: 'M008', name: 'Ola Cabs', category: 'Transport', isInternational: false, riskFactor: 0.05 },
  { id: 'M009', name: 'Steam Store', category: 'Gaming', isInternational: true, riskFactor: 0.2 },
  { id: 'M010', name: 'Apple Inc', category: 'Tech', isInternational: true, riskFactor: 0.2 },
  { id: 'M011', name: 'CryptoExchange Pro', category: 'Crypto', isInternational: true, riskFactor: 0.6 },
  { id: 'M012', name: 'Unknown Merchant 7429', category: 'Unknown', isInternational: false, riskFactor: 0.8 },
  { id: 'M013', name: 'FastCash247', category: 'Finance', isInternational: false, riskFactor: 0.75 },
  { id: 'M014', name: 'Nykaa', category: 'Beauty', isInternational: false, riskFactor: 0.1 },
  { id: 'M015', name: 'IRCTC', category: 'Travel', isInternational: false, riskFactor: 0.05 },
  { id: 'M016', name: 'Zepto', category: 'Grocery', isInternational: false, riskFactor: 0.05 },
  { id: 'M017', name: 'QuickWire Transfer', category: 'Finance', isInternational: true, riskFactor: 0.85 },
  { id: 'M018', name: 'Paytm Mall', category: 'E-commerce', isInternational: false, riskFactor: 0.1 },
  { id: 'M019', name: 'BigBasket', category: 'Grocery', isInternational: false, riskFactor: 0.05 },
  { id: 'M020', name: 'ShadowPay Portal', category: 'Unknown', isInternational: true, riskFactor: 0.95 },
];

export const CITIES = [
  { name: 'Mumbai', state: 'Maharashtra', tier: 1 },
  { name: 'Delhi', state: 'Delhi', tier: 1 },
  { name: 'Bangalore', state: 'Karnataka', tier: 1 },
  { name: 'Hyderabad', state: 'Telangana', tier: 1 },
  { name: 'Chennai', state: 'Tamil Nadu', tier: 1 },
  { name: 'Kolkata', state: 'West Bengal', tier: 1 },
  { name: 'Pune', state: 'Maharashtra', tier: 2 },
  { name: 'Ahmedabad', state: 'Gujarat', tier: 2 },
  { name: 'Jaipur', state: 'Rajasthan', tier: 2 },
  { name: 'Lucknow', state: 'Uttar Pradesh', tier: 2 },
  { name: 'Bhopal', state: 'Madhya Pradesh', tier: 3 },
  { name: 'Patna', state: 'Bihar', tier: 3 },
  { name: 'Coimbatore', state: 'Tamil Nadu', tier: 3 },
  { name: 'Indore', state: 'Madhya Pradesh', tier: 3 },
  { name: 'Nagpur', state: 'Maharashtra', tier: 3 },
];

export const UPI_SUFFIXES = [
  '@okaxis', '@paytm', '@ybl', '@okhdfcbank', '@okicici',
  '@sbi', '@upi', '@apl', '@ibl', '@ptyes',
];

export const DEVICE_TYPES = ['iOS', 'Android', 'Web', 'Unknown'];

export const KNOWN_MERCHANTS = new Set(
  MERCHANTS.filter(m => m.riskFactor < 0.3).map(m => m.id)
);
