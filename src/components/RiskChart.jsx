import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#34c759', '#ffd60a', '#ff9500', '#ff3b5c'];
const RISK_BUCKETS = [
  { label: '0–29 Safe', min: 0, max: 29, color: '#34c759' },
  { label: '30–59 Medium', min: 30, max: 59, color: '#ffd60a' },
  { label: '60–79 High', min: 60, max: 79, color: '#ff9500' },
  { label: '80–100 Critical', min: 80, max: 100, color: '#ff3b5c' },
];

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <p className="tooltip-label">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>{p.name}: {p.value}</p>
        ))}
      </div>
    );
  }
  return null;
}

export default function RiskChart({ transactions }) {
  const bucketData = useMemo(() => {
    return RISK_BUCKETS.map(b => ({
      name: b.label,
      count: transactions.filter(t => t.riskScore >= b.min && t.riskScore <= b.max).length,
      color: b.color,
    }));
  }, [transactions]);

  const timelineData = useMemo(() => {
    const now = Date.now();
    const buckets = Array.from({ length: 12 }, (_, i) => ({
      label: `${(12 - i) * 5}m`,
      flagged: 0,
      total: 0,
    }));
    for (const tx of transactions) {
      const minsAgo = Math.floor((now - new Date(tx.timestamp).getTime()) / 60000);
      const idx = Math.floor(minsAgo / 5);
      if (idx < 12) {
        buckets[11 - idx].total++;
        if (tx.riskScore >= 60) buckets[11 - idx].flagged++;
      }
    }
    return buckets;
  }, [transactions]);

  const pieData = useMemo(() => {
    return bucketData.filter(b => b.count > 0);
  }, [bucketData]);

  return (
    <div className="panel charts-panel">
      <div className="panel-header">
        <h2 className="panel-title"><span className="panel-icon">📈</span> Risk Analytics</h2>
      </div>
      <div className="charts-grid">
        {/* Bar chart: risk distribution */}
        <div className="chart-block">
          <h3 className="chart-title">Risk Score Distribution</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={bucketData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="name" tick={{ fill: '#8a8f9e', fontSize: 10 }} />
              <YAxis tick={{ fill: '#8a8f9e', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {bucketData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Line chart: activity timeline */}
        <div className="chart-block">
          <h3 className="chart-title">Activity Timeline (last 60 min)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={timelineData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="label" tick={{ fill: '#8a8f9e', fontSize: 10 }} />
              <YAxis tick={{ fill: '#8a8f9e', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="total" name="Total" stroke="#6e6cff" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="flagged" name="Flagged" stroke="#ff3b5c" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart: proportion */}
        <div className="chart-block">
          <h3 className="chart-title">Risk Breakdown</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={3}
                dataKey="count"
              >
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value) => <span style={{ color: '#8a8f9e', fontSize: 11 }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
