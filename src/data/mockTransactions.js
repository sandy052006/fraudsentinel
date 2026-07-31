import { MERCHANTS, CITIES, UPI_SUFFIXES, DEVICE_TYPES } from './merchants.js';

let txCounter = 1000;
const seenMerchantsByUser = {};

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomAmount(merchant) {
  // High-risk merchants tend to have unusual amounts
  if (merchant.riskFactor > 0.7) {
    const base = Math.random() < 0.5
      ? Math.floor(Math.random() * 200) * 1000 + 50000   // round large amounts
      : Math.floor(Math.random() * 500000) + 10000;
    return base;
  }
  // Normal merchants: realistic distribution
  const tiers = [
    { max: 500, weight: 40 },
    { max: 2000, weight: 30 },
    { max: 10000, weight: 20 },
    { max: 50000, weight: 8 },
    { max: 200000, weight: 2 },
  ];
  const roll = Math.random() * 100;
  let cumulative = 0;
  for (const tier of tiers) {
    cumulative += tier.weight;
    if (roll < cumulative) {
      return Math.floor(Math.random() * tier.max) + 50;
    }
  }
  return Math.floor(Math.random() * 500) + 50;
}

function generateUpiId() {
  const prefix = `user${Math.floor(Math.random() * 9000) + 1000}`;
  return prefix + randomFrom(UPI_SUFFIXES);
}

export function generateTransaction(overrides = {}) {
  const merchant = overrides.merchant || randomFrom(MERCHANTS);
  const city = overrides.city || randomFrom(CITIES);
  const amount = overrides.amount || randomAmount(merchant);
  const upiId = overrides.upiId || generateUpiId();
  const device = overrides.device || randomFrom(DEVICE_TYPES);
  const now = new Date();

  // Track merchant-user relationship for "new merchant" detection
  if (!seenMerchantsByUser[upiId]) seenMerchantsByUser[upiId] = new Set();
  const isNewMerchant = !seenMerchantsByUser[upiId].has(merchant.id);
  seenMerchantsByUser[upiId].add(merchant.id);

  txCounter++;

  return {
    id: `TXN${txCounter}`,
    upiId,
    merchant,
    amount,
    city,
    device,
    timestamp: now.toISOString(),
    hour: now.getHours(),
    isNewMerchant,
    status: 'pending', // will be updated by fraud engine
    riskScore: 0,
    triggeredRules: [],
  };
}

export function generateSeedTransactions(count = 40) {
  const history = [];
  const now = Date.now();

  for (let i = 0; i < count; i++) {
    const minutesAgo = Math.floor(Math.random() * 60);
    const ts = new Date(now - minutesAgo * 60 * 1000);
    const tx = generateTransaction();
    tx.timestamp = ts.toISOString();
    tx.hour = ts.getHours();
    history.push(tx);
  }

  // Sort oldest first
  history.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  return history;
}
