/**
 * Fraud Detection Engine
 * Scores transactions 0–100 based on weighted rules.
 * Also provides pattern analysis for AI insights panel.
 */
import { isBlocked } from './blocklist.js';

export const RISK_THRESHOLDS = {
  LOW: 30,
  MEDIUM: 60,
  HIGH: 80,
};

export const RULES = [
  {
    id: 'HIGH_AMOUNT',
    label: 'High transaction amount (>₹50,000)',
    check: (tx) => tx.amount > 50000,
    score: 30,
  },
  {
    id: 'VERY_HIGH_AMOUNT',
    label: 'Very high transaction amount (>₹1,00,000)',
    check: (tx) => tx.amount > 100000,
    score: 20, // additive with HIGH_AMOUNT → 50 total
  },
  {
    id: 'NEW_MERCHANT',
    label: 'First transaction with this merchant',
    check: (tx) => tx.isNewMerchant,
    score: 20,
  },
  {
    id: 'OFF_HOURS',
    label: 'Transaction during off-hours (10PM–6AM)',
    check: (tx) => tx.hour >= 22 || tx.hour < 6,
    score: 18,
  },
  {
    id: 'INTERNATIONAL',
    label: 'International merchant',
    check: (tx) => tx.merchant.isInternational,
    score: 18,
  },
  {
    id: 'HIGH_RISK_MERCHANT',
    label: 'Suspicious merchant category',
    check: (tx) => tx.merchant.riskFactor > 0.6,
    score: 35,
  },
  {
    id: 'ROUND_NUMBER',
    label: 'Suspiciously round amount (multiple of ₹10,000)',
    check: (tx) => tx.amount >= 10000 && tx.amount % 10000 === 0,
    score: 8,
  },
  {
    id: 'UNKNOWN_DEVICE',
    label: 'Transaction from unknown device type',
    check: (tx) => tx.device === 'Unknown',
    score: 15,
  },
  {
    id: 'HIGH_FREQUENCY',
    label: 'High-frequency activity (>4 txns in 10 min)',
    check: (tx, history) => {
      const tenMinAgo = new Date(tx.timestamp).getTime() - 10 * 60 * 1000;
      const recent = history.filter(
        h => h.upiId === tx.upiId && new Date(h.timestamp).getTime() > tenMinAgo
      );
      return recent.length > 4;
    },
    score: 28,
  },
];

/**
 * Main scoring function
 * @param {Object} tx - Transaction object
 * @param {Array} history - Array of recent transactions
 * @returns {Object} { riskScore, triggeredRules, riskLevel }
 */
export function calculateRiskScore(tx, history = []) {
  let score = 0;
  const triggeredRules = [];

  // Blocked UPI — instant maximum score
  if (isBlocked(tx.upiId)) {
    return {
      riskScore: 100,
      triggeredRules: [{ id: 'BLOCKED', label: '🚫 UPI ID is on the blocklist', score: 100 }],
      riskLevel: 'BLOCKED',
      isBlocked: true,
    };
  }

  for (const rule of RULES) {
    if (rule.check(tx, history)) {
      score += rule.score;
      triggeredRules.push({ id: rule.id, label: rule.label, score: rule.score });
    }
  }

  // Add merchant base risk factor
  score += Math.floor(tx.merchant.riskFactor * 15);

  // Clamp to 100
  score = Math.min(100, score);

  let riskLevel = 'LOW';
  if (score >= RISK_THRESHOLDS.HIGH) riskLevel = 'HIGH';
  else if (score >= RISK_THRESHOLDS.MEDIUM) riskLevel = 'MEDIUM';
  else if (score >= RISK_THRESHOLDS.LOW) riskLevel = 'LOW';
  else riskLevel = 'SAFE';

  return { riskScore: score, triggeredRules, riskLevel, isBlocked: false };
}

/**
 * Analyzes flagged transactions and returns AI-style insight strings
 * @param {Array} allTxns - All transactions (last N)
 * @param {Array} flagged - High-risk transactions
 * @returns {Array} Array of insight objects { icon, text, severity }
 */
export function analyzePatterns(allTxns, flagged) {
  const insights = [];
  const now = Date.now();
  const last10min = allTxns.filter(t => now - new Date(t.timestamp).getTime() < 10 * 60 * 1000);
  const last1h = allTxns.filter(t => now - new Date(t.timestamp).getTime() < 60 * 60 * 1000);

  // Pattern 1: High-value surge
  const highValue = last10min.filter(t => t.amount > 50000);
  if (highValue.length >= 2) {
    insights.push({
      icon: '💰',
      text: `${highValue.length} high-value transactions (>₹50K) detected in the last 10 minutes — possible coordinated fraud attempt.`,
      severity: 'critical',
    });
  }

  // Pattern 2: Suspicious merchant concentration
  const suspiciousMerchantTxns = flagged.filter(t => t.merchant.riskFactor > 0.6);
  if (suspiciousMerchantTxns.length > 0) {
    const merchantNames = [...new Set(suspiciousMerchantTxns.map(t => t.merchant.name))];
    insights.push({
      icon: '🏪',
      text: `${suspiciousMerchantTxns.length} flagged transaction(s) to high-risk merchants: ${merchantNames.slice(0, 2).join(', ')}${merchantNames.length > 2 ? ' and others' : ''}.`,
      severity: 'high',
    });
  }

  // Pattern 3: Off-hours activity
  const offHours = last1h.filter(t => t.hour >= 22 || t.hour < 6);
  if (offHours.length >= 3) {
    insights.push({
      icon: '🌙',
      text: `${offHours.length} transactions recorded between 10PM–6AM in the past hour — unusual off-hours activity spike.`,
      severity: 'medium',
    });
  }

  // Pattern 4: New merchant surge
  const newMerchantFlagged = flagged.filter(t => t.isNewMerchant);
  if (newMerchantFlagged.length >= 2) {
    insights.push({
      icon: '🆕',
      text: `${newMerchantFlagged.length} high-risk alerts involve first-time merchants — account takeover pattern suspected.`,
      severity: 'high',
    });
  }

  // Pattern 5: International transactions
  const intlTxns = last1h.filter(t => t.merchant.isInternational);
  if (intlTxns.length >= 2) {
    insights.push({
      icon: '🌍',
      text: `${intlTxns.length} international transactions in the last hour. Total exposure: ₹${intlTxns.reduce((s, t) => s + t.amount, 0).toLocaleString('en-IN')}.`,
      severity: intlTxns.some(t => t.riskScore > 60) ? 'high' : 'medium',
    });
  }

  // Pattern 6: Unknown device
  const unknownDevice = flagged.filter(t => t.device === 'Unknown');
  if (unknownDevice.length >= 1) {
    insights.push({
      icon: '📱',
      text: `${unknownDevice.length} flagged transaction(s) originated from unrecognized devices — possible credential theft.`,
      severity: 'medium',
    });
  }

  // Pattern 7: All-clear
  if (insights.length === 0) {
    insights.push({
      icon: '✅',
      text: 'Transaction patterns look normal. No anomalies detected in the current monitoring window.',
      severity: 'safe',
    });
  }

  return insights;
}

/**
 * Get risk color for a score
 */
export function getRiskColor(score) {
  if (score >= 80) return '#ff3b5c';
  if (score >= 60) return '#ff9500';
  if (score >= 30) return '#ffd60a';
  return '#34c759';
}

export function getRiskLabel(score) {
  if (score >= 80) return 'CRITICAL';
  if (score >= 60) return 'HIGH';
  if (score >= 30) return 'MEDIUM';
  return 'SAFE';
}
