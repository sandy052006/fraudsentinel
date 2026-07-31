import React, { useRef, useEffect } from 'react';
import { getRiskColor, getRiskLabel } from '../engine/fraudDetector.js';

function formatAmount(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

function timeAgo(ts) {
  const diff = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
  if (diff < 5) return 'just now';
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

function TransactionRow({ tx, isNew }) {
  const color = getRiskColor(tx.riskScore);
  const label = getRiskLabel(tx.riskScore);

  return (
    <div className={`feed-row ${isNew ? 'feed-row-new' : ''} risk-${label.toLowerCase()}`}>
      <div className="feed-cell feed-id">
        <span className="tx-id">{tx.id}</span>
        <span className="tx-time">{timeAgo(tx.timestamp)}</span>
      </div>
      <div className="feed-cell feed-upi">
        <span className="upi-id">{tx.upiId}</span>
      </div>
      <div className="feed-cell feed-merchant">
        <span className="merchant-name">{tx.merchant.name}</span>
        <span className="merchant-cat">{tx.merchant.category}</span>
      </div>
      <div className="feed-cell feed-amount">
        <span className="amount">{formatAmount(tx.amount)}</span>
      </div>
      <div className="feed-cell feed-city">
        <span className="city">{tx.city.name}</span>
      </div>
      <div className="feed-cell feed-risk">
        <div className="risk-badge-wrap">
          <div
            className="risk-score-bar"
            style={{ width: `${tx.riskScore}%`, background: color }}
          ></div>
          <span className="risk-score-num" style={{ color }}>{tx.riskScore}</span>
        </div>
        <div className="risk-bottom">
          <span className="risk-label" style={{ color, borderColor: color }}>{label}</span>
          {tx.mlScore !== null && tx.mlScore !== undefined && (
            <span className="ml-score-pill" title={`ML confidence: ${tx.mlConfidence}%`}>
              🧠 {tx.mlScore}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LiveFeed({ transactions }) {
  const listRef = useRef(null);
  const lastCount = useRef(0);

  const displayed = [...transactions].reverse().slice(0, 60);

  useEffect(() => {
    if (listRef.current && transactions.length > lastCount.current) {
      listRef.current.scrollTop = 0;
    }
    lastCount.current = transactions.length;
  }, [transactions.length]);

  return (
    <div className="panel live-feed-panel">
      <div className="panel-header">
        <h2 className="panel-title">
          <span className="panel-icon">📡</span> Live Transaction Feed
        </h2>
        <span className="panel-count">{transactions.length} total</span>
      </div>
      <div className="feed-header-row">
        <span>TX ID / Time</span>
        <span>UPI ID</span>
        <span>Merchant</span>
        <span>Amount</span>
        <span>City</span>
        <span>Risk</span>
      </div>
      <div className="feed-list" ref={listRef}>
        {displayed.map((tx, i) => (
          <TransactionRow key={tx.id} tx={tx} isNew={i === 0} />
        ))}
      </div>
    </div>
  );
}
