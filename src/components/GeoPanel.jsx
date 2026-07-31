import React, { useMemo } from 'react';

export default function GeoPanel({ transactions }) {
  const cityData = useMemo(() => {
    const map = {};
    for (const tx of transactions) {
      const key = tx.city.name;
      if (!map[key]) map[key] = { name: key, state: tx.city.state, total: 0, flagged: 0, volume: 0 };
      map[key].total++;
      map[key].volume += tx.amount;
      if (tx.riskScore >= 60) map[key].flagged++;
    }
    return Object.values(map)
      .sort((a, b) => b.flagged - a.flagged)
      .slice(0, 10);
  }, [transactions]);

  const maxFlagged = Math.max(...cityData.map(c => c.flagged), 1);

  const formatVolume = (v) => {
    if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
    if (v >= 1000) return `₹${(v / 1000).toFixed(0)}K`;
    return `₹${v}`;
  };

  return (
    <div className="panel geo-panel">
      <div className="panel-header">
        <h2 className="panel-title"><span className="panel-icon">🗺️</span> Geographic Heatmap</h2>
        <span className="panel-sub">Top cities by alerts</span>
      </div>
      <div className="geo-list">
        {cityData.map((city, i) => {
          const barWidth = maxFlagged > 0 ? (city.flagged / maxFlagged) * 100 : 0;
          const severity = city.flagged >= 3 ? 'critical' : city.flagged >= 1 ? 'warning' : 'safe';
          return (
            <div key={city.name} className={`geo-row geo-severity-${severity}`}>
              <div className="geo-rank">#{i + 1}</div>
              <div className="geo-info">
                <div className="geo-city-name">
                  {city.name}
                  <span className="geo-state">{city.state}</span>
                </div>
                <div className="geo-bar-wrap">
                  <div
                    className="geo-bar"
                    style={{
                      width: `${barWidth}%`,
                      background: city.flagged >= 3 ? '#ff3b5c' : city.flagged >= 1 ? '#ff9500' : '#34c759',
                    }}
                  ></div>
                </div>
              </div>
              <div className="geo-stats">
                <span className="geo-flagged">{city.flagged} alerts</span>
                <span className="geo-total">{city.total} txns</span>
                <span className="geo-volume">{formatVolume(city.volume)}</span>
              </div>
            </div>
          );
        })}
        {cityData.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon">🗺️</span>
            <p>Waiting for transaction data...</p>
          </div>
        )}
      </div>
    </div>
  );
}
