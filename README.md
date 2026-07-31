# 🛡️ FraudSentinel — Real-Time Fraud Monitoring Dashboard

A production-grade fintech fraud monitoring dashboard built with React, Node.js, TensorFlow.js and WebSockets.

![FraudSentinel Dashboard](https://img.shields.io/badge/status-live-brightgreen) ![React](https://img.shields.io/badge/React-19-blue) ![TensorFlow.js](https://img.shields.io/badge/TF.js-ML-orange) ![WebSocket](https://img.shields.io/badge/WebSocket-realtime-purple)

## ✨ Features

- **⚡ Real-time WebSocket stream** — transactions broadcast from Node.js backend every 2s
- **🧠 ML Risk Scoring** — TensorFlow.js 2-layer neural network trained on 300 samples, scoring 7 transaction features
- **📋 Rule-based Fraud Detection** — 9 weighted rules → 0–100 risk score (`calculateRiskScore`)
- **🤖 AI Insights** — OpenAI GPT-4o-mini summaries (falls back to rule-based when key not set)
- **🚫 Block/Unblock UPI IDs** — persistent localStorage blocklist, synced across WebSocket clients
- **📊 3 Live Charts** — Risk distribution, activity timeline, pie breakdown (Recharts)
- **🗺️ Geographic Heatmap** — City-level fraud concentration
- **🔄 Polling fallback** — Works without backend (auto-switches between WebSocket/polling)

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start frontend only (polling mode)
npm run dev

# Start backend server (WebSocket + ML + AI)
node server.js

# Open dashboard
open http://localhost:5173
```

## 🤖 Enable OpenAI GPT-4o-mini

```powershell
$env:OPENAI_API_KEY = "sk-your-key-here"
node server.js
```

## 🏗️ Architecture

```
React Frontend (Vite, port 5173)
    ↕ WebSocket / polling fallback
Node.js Backend (port 4000)
    ├── Mock UPI transaction generator
    ├── TF.js ML model (7-feature neural net)
    ├── OpenAI GPT-4o-mini summaries
    └── WebSocket broadcast
```

## 🧠 ML Model Features

| Feature | Description |
|---|---|
| `amount_norm` | Transaction amount normalized 0–1 |
| `isInternational` | International merchant flag |
| `isNewMerchant` | First transaction with this merchant |
| `isOffHours` | 10PM–6AM transaction |
| `merchantRisk` | Merchant's base risk factor (0–1) |
| `isRoundNumber` | Multiple of ₹10,000 |
| `isUnknownDevice` | Device type = Unknown |

## 📦 Tech Stack

- **Frontend**: React 19, Vite, Recharts, Vanilla CSS
- **Backend**: Node.js, Express, ws (WebSocket)
- **ML**: TensorFlow.js (2-layer neural network)
- **AI**: OpenAI GPT-4o-mini (optional)
- **Persistence**: localStorage (blocked UPI list)

## 🌐 Deployment

- **Frontend** → Vercel (auto-deploys on push, polling mode)
- **Backend** → Railway / Render (set `VITE_WS_URL` env var in Vercel)

## 🔧 Environment Variables

| Variable | Description |
|---|---|
| `OPENAI_API_KEY` | OpenAI key for GPT-4o-mini summaries |
| `VITE_WS_URL` | WebSocket backend URL (e.g. `wss://your-app.railway.app`) |
