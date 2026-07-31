import React from 'react';

const SEVERITY_CONFIG = {
  critical: { color: '#ff3b5c', bg: 'rgba(255,59,92,0.1)', border: 'rgba(255,59,92,0.3)', label: 'CRITICAL' },
  high: { color: '#ff9500', bg: 'rgba(255,149,0,0.1)', border: 'rgba(255,149,0,0.3)', label: 'HIGH' },
  medium: { color: '#ffd60a', bg: 'rgba(255,214,10,0.08)', border: 'rgba(255,214,10,0.3)', label: 'MEDIUM' },
  safe: { color: '#34c759', bg: 'rgba(52,199,89,0.1)', border: 'rgba(52,199,89,0.3)', label: 'OK' },
};

export default function AIInsights({ insights, source = 'rules' }) {
  const isOpenAI = source === 'openai';
  return (
    <div className="panel ai-panel">
      <div className="panel-header">
        <h2 className="panel-title">
          <span className="panel-icon">🤖</span> AI Pattern Insights
        </h2>
        <span className={`ai-badge ${isOpenAI ? 'ai-badge-openai' : ''}`}>
          {isOpenAI ? '✨ GPT-4o-mini' : 'Rule Engine v2'}
        </span>
      </div>
      <div className="insights-list">
        {insights.map((insight, i) => {
          const cfg = SEVERITY_CONFIG[insight.severity] || SEVERITY_CONFIG.safe;
          return (
            <div
              key={i}
              className="insight-card"
              style={{
                background: cfg.bg,
                borderColor: cfg.border,
                animationDelay: `${i * 80}ms`,
              }}
            >
              <div className="insight-icon">{insight.icon}</div>
              <div className="insight-body">
                <span className="insight-severity" style={{ color: cfg.color }}>
                  {cfg.label}
                </span>
                <p className="insight-text">{insight.text}</p>
              </div>
              <div className="insight-pulse" style={{ background: cfg.color }}></div>
            </div>
          );
        })}
      </div>
      <div className="ai-footer">
        <span className="ai-footer-text">
          {isOpenAI
            ? '✨ Powered by OpenAI GPT-4o-mini · Refreshes every 12s'
            : '🔄 Rule engine · Updated every 2 seconds · Last 500 transactions'}
        </span>
      </div>
    </div>
  );
}
