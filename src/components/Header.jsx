import React from 'react';

export default function Header({ isLive, toggleLive, flaggedCount, blockedCount, connectionMode }) {
  const connLabel = connectionMode === 'websocket' ? '⚡ WebSocket' : connectionMode === 'polling' ? '🔄 Polling' : '⏳ Connecting';
  const connClass = connectionMode === 'websocket' ? 'conn-ws' : connectionMode === 'polling' ? 'conn-poll' : 'conn-wait';
  return (
    <header className="header">
      <div className="header-left">
        <div className="logo">
          <span className="logo-icon">🛡️</span>
          <div>
            <h1 className="logo-title">FraudSentinel</h1>
            <p className="logo-subtitle">Real-Time Transaction Monitoring</p>
          </div>
        </div>
      </div>

      <div className="header-center">
        {flaggedCount > 0 && (
          <div className="alert-badge-header">
            <span className="pulse-dot"></span>
            <span>{flaggedCount} Active Alert{flaggedCount !== 1 ? 's' : ''}</span>
          </div>
        )}
        {blockedCount > 0 && (
          <div className="blocked-badge-header">
            <span>🔒 {blockedCount} Blocked UPI{blockedCount !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      <div className="header-right">
        <div className={`conn-pill ${connClass}`}>{connLabel}</div>
        <div className={`live-indicator ${isLive ? 'live' : 'paused'}`}>
          <span className={`live-dot ${isLive ? 'active' : ''}`}></span>
          <span>{isLive ? 'LIVE' : 'PAUSED'}</span>
        </div>
        <button
          className={`btn-toggle ${isLive ? 'btn-pause' : 'btn-resume'}`}
          onClick={toggleLive}
          title={isLive ? 'Pause feed' : 'Resume feed'}
        >
          {isLive ? '⏸ Pause' : '▶ Resume'}
        </button>
        <div className="header-time">
          {new Date().toLocaleTimeString('en-IN', { hour12: false })} IST
        </div>
      </div>
    </header>
  );
}
