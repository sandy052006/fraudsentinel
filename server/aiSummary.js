/**
 * AI Summary Module
 * Uses OpenAI GPT-4o-mini (if API key available) or falls back to
 * enhanced rule-based summaries identical to the client-side version.
 */
import { analyzePatterns } from '../src/engine/fraudDetector.js';

// Try to load OpenAI — graceful fallback if key not set
let openaiClient = null;

async function initOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.log('ℹ️  OPENAI_API_KEY not set — using rule-based AI summaries');
    return;
  }
  try {
    const { OpenAI } = await import('openai');
    openaiClient = new OpenAI({ apiKey });
    console.log('✅ OpenAI client initialized (GPT-4o-mini)');
  } catch (err) {
    console.warn('⚠️  OpenAI init failed:', err.message);
  }
}

initOpenAI();

function buildPrompt(txHistory, flagged) {
  const recent = txHistory.slice(-20);
  const flaggedSummary = flagged.slice(-10).map(t =>
    `• ${t.id} | ₹${t.amount.toLocaleString('en-IN')} | ${t.merchant.name} | ${t.city.name} | Score: ${t.riskScore} | Rules: ${t.triggeredRules.map(r => r.label).join(', ')}`
  ).join('\n');

  const stats = {
    total: recent.length,
    flaggedCount: flagged.length,
    avgRisk: Math.round(txHistory.reduce((s, t) => s + t.riskScore, 0) / Math.max(txHistory.length, 1)),
    offHours: recent.filter(t => { const h = new Date(t.timestamp).getHours(); return h >= 22 || h < 6; }).length,
    intl: recent.filter(t => t.merchant.isInternational).length,
  };

  return `You are a financial fraud analyst AI for FraudSentinel, a real-time UPI transaction monitoring system.

Analyze the following transaction data and provide 2-3 concise, actionable fraud insights. Each insight should:
- Be 1-2 sentences
- Include specific numbers
- Suggest a risk level (CRITICAL/HIGH/MEDIUM)
- Focus on patterns, not individual transactions

STATISTICS:
- Recent transactions: ${stats.total}
- Flagged alerts (score ≥60): ${stats.flaggedCount}  
- Average risk score: ${stats.avgRisk}/100
- Off-hours transactions: ${stats.offHours}
- International transactions: ${stats.intl}

FLAGGED TRANSACTIONS:
${flaggedSummary || 'None'}

Return ONLY a JSON array in this exact format:
[
  {"icon": "🔴", "text": "...", "severity": "critical"},
  {"icon": "🟠", "text": "...", "severity": "high"}
]
Valid severity values: critical, high, medium, safe`;
}

export async function getSummary(txHistory, flagged) {
  // Try OpenAI first
  if (openaiClient) {
    try {
      const response = await openaiClient.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: buildPrompt(txHistory, flagged) }],
        temperature: 0.3,
        max_tokens: 400,
        response_format: { type: 'json_object' },
      });

      const content = response.choices[0].message.content;
      // Parse — OpenAI may return {insights: [...]} or just [...]
      const parsed = JSON.parse(content);
      const insights = Array.isArray(parsed) ? parsed : parsed.insights || parsed.data || [];

      if (insights.length > 0) {
        return { source: 'openai', insights };
      }
    } catch (err) {
      console.warn('OpenAI summary failed, falling back:', err.message);
    }
  }

  // Rule-based fallback (always works)
  const insights = analyzePatterns(txHistory, flagged);
  return { source: 'rules', insights };
}
