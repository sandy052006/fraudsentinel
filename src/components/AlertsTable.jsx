import React, { useState } from 'react';
import { getRiskColor } from '../engine/fraudDetector.js';

function formatAmount(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('en-IN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function AlertsTable({ flagged, onBlock }) {
  const [sortBy, setSortBy] = useState('riskScore');
  const [sortDir, setSortDir] = useState('desc');
  const [expanded, setExpanded] = useState(null);
  const [blocking, setBlocking] = useState(null);

  const handleSort = (col) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('desc'); }
  };

  const handleBlock = (upiId) => {
    setBlocking(upiId);
    setTimeout(() => {
      onBlock(upiId);
      setBlocking(null);
    }, 300);
  };

  const sorted = [...flagged].sort((a, b) => {
    let av = a[sortBy], bv = b[sortBy];
    if (sortBy === 'timestamp') { av = new Date(av); bv = new Date(bv); }
    if (typeof av === 'string') return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    return sortDir === 'asc' ? av - bv : bv - av;
  });

  const SortIcon = ({ col }) => (
    <span className="sort-icon">{sortBy === col ? (sortDir === 'asc' ? '↑' : '↓') : '⇅'}</span>
  );

  return (
    <div className="panel alerts-panel">
      <div className="panel-header">
        <h2 className="panel-title">
          <span className="panel-icon">🚨</span> Fraud Alerts
          {flagged.length > 0 && (
            <span className="alerts-count-badge">{flagged.length}</span>
          )}
        </h2>
        <span className="panel-sub">Risk score ≥ 60 · Click ▼ to expand rules · Click 🚫 to block</span>
      </div>

      {flagged.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">✅</span>
          <p>No flagged transactions yet</p>
        </div>
      ) : (
        <div className="alerts-table-wrap">
          <table className="alerts-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('id')}>TX ID <SortIcon col="id" /></th>
                <th onClick={() => handleSort('timestamp')}>Time <SortIcon col="timestamp" /></th>
                <th>Merchant</th>
                <th onClick={() => handleSort('amount')}>Amount <SortIcon col="amount" /></th>
                <th>UPI ID</th>
                <th onClick={() => handleSort('riskScore')}>Risk <SortIcon col="riskScore" /></th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {sorted.slice(0, 50).map(tx => {
                const color = tx.isBlocked ? '#ff3b5c' : getRiskColor(tx.riskScore);
                const isOpen = expanded === tx.id;
                const isBlockingThis = blocking === tx.upiId;
                return (
                  <React.Fragment key={tx.id}>
                    <tr className={`alert-row ${isOpen ? 'alert-row-open' : ''} ${tx.isBlocked ? 'alert-row-blocked' : ''}`}>
                      <td>
                        <div className="tx-id-cell">
                          <code className="tx-code">{tx.id}</code>
                          {tx.isBlocked && <span className="blocked-badge">BLOCKED</span>}
                        </div>
                      </td>
                      <td className="tx-time-cell">{formatTime(tx.timestamp)}</td>
                      <td>
                        <div className="merchant-cell">
                          <span>{tx.merchant.name}</span>
                          {tx.merchant.isInternational && <span className="intl-tag">🌍 INTL</span>}
                        </div>
                      </td>
                      <td className="amount-cell">{formatAmount(tx.amount)}</td>
                      <td className="upi-cell">{tx.upiId}</td>
                      <td>
                        <div className="risk-pill" style={{ background: color + '22', border: `1px solid ${color}`, color }}>
                          <span className="risk-pill-dot" style={{ background: color }}></span>
                          {tx.riskScore}
                        </div>
                      </td>
                      <td>
                        <div className="action-cell">
                          <button
                            className="expand-btn"
                            onClick={() => setExpanded(isOpen ? null : tx.id)}
                            title="Show rules"
                          >
                            {isOpen ? '▲' : '▼'}
                          </button>
                          {!tx.isBlocked && (
                            <button
                              className={`block-btn ${isBlockingThis ? 'block-btn-loading' : ''}`}
                              onClick={() => handleBlock(tx.upiId)}
                              disabled={isBlockingThis}
                              title={`Block ${tx.upiId}`}
                            >
                              {isBlockingThis ? '⏳' : '🚫 Block'}
                            </button>
                          )}
                          {tx.isBlocked && (
                            <span className="blocked-label">🔒 Blocked</span>
                          )}
                        </div>
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="alert-detail-row">
                        <td colSpan={7}>
                          <div className="alert-detail">
                            <div className="detail-section">
                              <strong>Triggered Rules:</strong>
                              <ul className="rules-list">
                                {tx.triggeredRules.map(r => (
                                  <li key={r.id} className="rule-item">
                                    <span className="rule-label">{r.label}</span>
                                    <span className="rule-score">+{r.score} pts</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="detail-section">
                              <strong>Device:</strong> {tx.device} &nbsp;|&nbsp;
                              <strong>City:</strong> {tx.city.name}, {tx.city.state} &nbsp;|&nbsp;
                              <strong>New Merchant:</strong> {tx.isNewMerchant ? '⚠️ Yes' : 'No'}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
