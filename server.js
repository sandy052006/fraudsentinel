/**
 * FraudSentinel — Backend Server
 * Express + WebSocket + TensorFlow.js ML + OpenAI
 * Port: 4000
 */
import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import { generateTransaction } from './src/data/mockTransactions.js';
import { trainModel, mlScore } from './server/mlModel.js';
import { getSummary } from './server/aiSummary.js';

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 4000;
const TX_INTERVAL_MS = 2000;
const SUMMARY_INTERVAL_MS = 12000;

// ── State ──────────────────────────────────────────
let txHistory = [];
let mlReady = false;

// ── Broadcast to all connected clients ─────────────
function broadcast(type, payload) {
  const msg = JSON.stringify({ type, payload, ts: Date.now() });
  wss.clients.forEach(client => {
    if (client.readyState === 1) client.send(msg);
  });
}

// ── Train ML model on startup ──────────────────────
console.log('⚡ Training ML model on seed data...');
trainModel().then(() => {
  mlReady = true;
  console.log('✅ ML model ready');
});

// ── Transaction stream ─────────────────────────────
setInterval(async () => {
  if (wss.clients.size === 0) return;

  const raw = generateTransaction();
  const ml = mlReady ? await mlScore(raw) : { score: 50, confidence: 0 };
  const finalScore = Math.min(100, ml.score);

  const tx = {
    ...raw,
    riskScore: finalScore,
    mlScore: ml.score,
    mlConfidence: ml.confidence,
    triggeredRules: [],
    riskLevel: finalScore >= 80 ? 'CRITICAL' : finalScore >= 60 ? 'HIGH' : finalScore >= 30 ? 'MEDIUM' : 'SAFE',
    status: finalScore >= 60 ? 'flagged' : finalScore >= 30 ? 'review' : 'cleared',
    isBlocked: false,
    source: 'websocket',
  };

  txHistory = [...txHistory, tx].slice(-500);
  broadcast('TRANSACTION', tx);
}, TX_INTERVAL_MS);

// ── AI summary loop ────────────────────────────────
setInterval(async () => {
  if (wss.clients.size === 0 || txHistory.length < 5) return;
  try {
    const flagged = txHistory.filter(t => t.riskScore >= 60);
    const summary = await getSummary(txHistory, flagged);
    broadcast('AI_SUMMARY', summary);
  } catch (err) {
    console.error('AI summary error:', err.message);
  }
}, SUMMARY_INTERVAL_MS);

// ── Health check ───────────────────────────────────
app.get('/health', (_, res) => res.json({ status: 'ok', mlReady, txCount: txHistory.length }));

// ── WebSocket lifecycle ────────────────────────────
wss.on('connection', (ws) => {
  console.log(`🔌 Client connected (${wss.clients.size} total)`);

  // Send last 40 transactions as seed
  ws.send(JSON.stringify({ type: 'SEED', payload: txHistory.slice(-40), ts: Date.now() }));

  ws.on('close', () => console.log(`❌ Client disconnected (${wss.clients.size} remaining)`));
  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data);
      if (msg.type === 'BLOCK') {
        // Re-broadcast block event so all clients sync
        broadcast('BLOCK_UPDATE', { upiId: msg.upiId, blocked: true });
      }
    } catch {}
  });
});

server.listen(PORT, () => {
  console.log(`🚀 FraudSentinel server running on http://localhost:${PORT}`);
});
