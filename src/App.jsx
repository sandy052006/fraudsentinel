import React from 'react';
import { useTransactionStream } from './hooks/useTransactionStream.js';
import Header from './components/Header.jsx';
import KPICards from './components/KPICards.jsx';
import LiveFeed from './components/LiveFeed.jsx';
import AlertsTable from './components/AlertsTable.jsx';
import RiskChart from './components/RiskChart.jsx';
import GeoPanel from './components/GeoPanel.jsx';
import AIInsights from './components/AIInsights.jsx';
import BlockedPanel from './components/BlockedPanel.jsx';

export default function App() {
  const {
    transactions, flagged, aiInsights, aiSource, avgRisk, totalVolume,
    isLive, toggleLive, connectionMode,
    blockedList, handleBlock, handleUnblock,
  } = useTransactionStream();

  return (
    <div className="app">
      <Header isLive={isLive} toggleLive={toggleLive} flaggedCount={flagged.length} blockedCount={blockedList.length} connectionMode={connectionMode} />

      <main className="dashboard">
        {/* Row 1: KPI Cards */}
        <section className="section-kpi">
          <KPICards
            transactions={transactions}
            flagged={flagged}
            avgRisk={avgRisk}
            totalVolume={totalVolume}
            blockedCount={blockedList.length}
          />
        </section>

        {/* Row 2: Live Feed + AI Insights */}
        <section className="section-main">
          <LiveFeed transactions={transactions} />
          <AIInsights insights={aiInsights} source={aiSource} />
        </section>

        {/* Row 3: Charts + Geo */}
        <section className="section-analytics">
          <RiskChart transactions={transactions} />
          <GeoPanel transactions={transactions} />
        </section>

        {/* Row 4: Alerts Table + Blocked Panel */}
        <section className="section-bottom">
          <AlertsTable flagged={flagged} onBlock={handleBlock} />
          <BlockedPanel blockedList={blockedList} onUnblock={handleUnblock} />
        </section>
      </main>

      <footer className="footer">
        <span>FraudSentinel © 2025 · {transactions.length} monitored · {flagged.length} flagged · {blockedList.length} blocked</span>
      </footer>
    </div>
  );
}
