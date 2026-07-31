import React from 'react';

function KPICard({ icon, label, value, sub, color, trend }) {
  return (
    <div className="kpi-card" style={{ '--accent': color }}>
      <div className="kpi-icon">{icon}</div>
      <div className="kpi-body">
        <span className="kpi-label">{label}</span>
        <span className="kpi-value" style={{ color }}>{value}</span>
        {sub && <span className="kpi-sub">{sub}</span>}
      </div>
      {trend !== undefined && (
        <div className={`kpi-trend ${trend >= 0 ? 'up' : 'down'}`}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%
        </div>
      )}
      <div className="kpi-glow" style={{ background: color }}></div>
    </div>
  );
}

export default function KPICards({ transactions, flagged, avgRisk, totalVolume }) {
  const flagRate = transactions.length
    ? ((flagged.length / transactions.length) * 100).toFixed(1)
    : '0.0';

  const formatVolume = (v) => {
    if (v >= 10000000) return `₹${(v / 10000000).toFixed(2)} Cr`;
    if (v >= 100000) return `₹${(v / 100000).toFixed(2)} L`;
    if (v >= 1000) return `₹${(v / 1000).toFixed(1)} K`;
    return `₹${v}`;
  };

  const riskColor = avgRisk >= 60 ? '#ff3b5c' : avgRisk >= 30 ? '#ff9500' : '#34c759';

  return (
    <div className="kpi-grid">
      <KPICard
        icon="📊"
        label="Total Transactions"
        value={transactions.length.toLocaleString()}
        sub="Last 500 events"
        color="#6e6cff"
      />
      <KPICard
        icon="⚠️"
        label="Flagged Alerts"
        value={flagged.length}
        sub={`${flagRate}% flag rate`}
        color="#ff3b5c"
      />
      <KPICard
        icon="🎯"
        label="Avg Risk Score"
        value={`${avgRisk}/100`}
        sub={avgRisk >= 60 ? 'Elevated — review needed' : 'Within normal range'}
        color={riskColor}
      />
      <KPICard
        icon="💸"
        label="Total Volume"
        value={formatVolume(totalVolume)}
        sub="Monitored value"
        color="#00d4aa"
      />
    </div>
  );
}
