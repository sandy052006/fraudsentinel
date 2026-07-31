import React from 'react';

function formatDate(ts) {
  return new Date(ts).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false,
  });
}

export default function BlockedPanel({ blockedList, onUnblock }) {
  return (
    <div className="panel blocked-panel">
      <div className="panel-header">
        <h2 className="panel-title">
          <span className="panel-icon">🔒</span> Blocked UPI IDs
          {blockedList.length > 0 && (
            <span className="blocked-count-badge">{blockedList.length}</span>
          )}
        </h2>
        <span className="panel-sub">Persistent · Survives refresh</span>
      </div>

      {blockedList.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🛡️</span>
          <p>No UPI IDs blocked yet</p>
          <p className="empty-hint">Click 🚫 Block in the Alerts table to add one</p>
        </div>
      ) : (
        <div className="blocked-list">
          {blockedList.map((entry) => (
            <div key={entry.upiId} className="blocked-row">
              <div className="blocked-icon">🚫</div>
              <div className="blocked-info">
                <span className="blocked-upi">{entry.upiId}</span>
                <span className="blocked-meta">
                  {entry.reason} · {formatDate(entry.blockedAt)}
                </span>
              </div>
              <button
                className="unblock-btn"
                onClick={() => onUnblock(entry.upiId)}
                title={`Unblock ${entry.upiId}`}
              >
                ↩ Unblock
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
