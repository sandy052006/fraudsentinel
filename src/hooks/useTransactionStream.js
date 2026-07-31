import { useState, useEffect, useRef, useCallback } from 'react';
import { calculateRiskScore, analyzePatterns } from '../engine/fraudDetector.js';
import { generateTransaction, generateSeedTransactions } from '../data/mockTransactions.js';
import { getBlockedList, blockUpi, unblockUpi } from '../engine/blocklist.js';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:4000';
const POLL_INTERVAL_MS = 2000; // fallback polling when WS unavailable
const MAX_HISTORY = 500;

function processLocally(tx, history) {
  const { riskScore, triggeredRules, riskLevel, isBlocked: blocked } = calculateRiskScore(tx, history);
  return {
    ...tx,
    riskScore,
    triggeredRules,
    riskLevel,
    isBlocked: !!blocked,
    status: blocked ? 'blocked' : riskScore >= 60 ? 'flagged' : riskScore >= 30 ? 'review' : 'cleared',
    source: 'local',
    mlScore: null,
    mlConfidence: null,
  };
}

export function useTransactionStream() {
  const [transactions, setTransactions] = useState([]);
  const [blockedList, setBlockedList] = useState(() => getBlockedList());
  const [isLive, setIsLive] = useState(true);
  const [connectionMode, setConnectionMode] = useState('connecting'); // 'websocket' | 'polling' | 'connecting'
  const [aiInsights, setAiInsights] = useState([]);
  const [aiSource, setAiSource] = useState('rules');

  const historyRef = useRef([]);
  const wsRef = useRef(null);
  const pollRef = useRef(null);
  const isLiveRef = useRef(true);

  // Keep isLiveRef in sync
  useEffect(() => { isLiveRef.current = isLive; }, [isLive]);

  // ── Seed with local data ─────────────────────────
  useEffect(() => {
    const seedRaw = generateSeedTransactions(35);
    const seeded = [];
    for (const tx of seedRaw) {
      seeded.push(processLocally(tx, seeded));
    }
    historyRef.current = seeded;
    setTransactions([...seeded]);
  }, []);

  // ── WebSocket connection ─────────────────────────
  useEffect(() => {
    let ws;
    let reconnectTimer;
    let wsConnected = false;

    function connectWS() {
      try {
        ws = new WebSocket(WS_URL);
        wsRef.current = ws;

        ws.onopen = () => {
          wsConnected = true;
          setConnectionMode('websocket');
          clearInterval(pollRef.current); // stop polling fallback
          console.log('🔌 WebSocket connected');
        };

        ws.onmessage = (event) => {
          if (!isLiveRef.current) return;
          try {
            const { type, payload } = JSON.parse(event.data);

            if (type === 'SEED') {
              const processed = payload.map(tx => ({
                ...tx,
                isBlocked: getBlockedList().some(b => b.upiId === tx.upiId),
              }));
              historyRef.current = processed;
              setTransactions([...processed]);

            } else if (type === 'TRANSACTION') {
              const isBlocked = getBlockedList().some(b => b.upiId === payload.upiId);
              const tx = isBlocked
                ? { ...payload, riskScore: 100, riskLevel: 'BLOCKED', isBlocked: true, status: 'blocked' }
                : { ...payload, isBlocked: false };
              historyRef.current = [...historyRef.current, tx].slice(-MAX_HISTORY);
              setTransactions(prev => [...prev, tx].slice(-MAX_HISTORY));

            } else if (type === 'AI_SUMMARY') {
              setAiInsights(payload.insights || []);
              setAiSource(payload.source || 'rules');

            } else if (type === 'BLOCK_UPDATE') {
              // Another client blocked a UPI — sync state
              setTransactions(prev =>
                prev.map(tx =>
                  tx.upiId === payload.upiId
                    ? { ...tx, riskScore: 100, riskLevel: 'BLOCKED', isBlocked: true, status: 'blocked' }
                    : tx
                )
              );
            }
          } catch {}
        };

        ws.onclose = () => {
          wsConnected = false;
          setConnectionMode('polling');
          startPollingFallback();
          reconnectTimer = setTimeout(connectWS, 3000);
        };

        ws.onerror = () => {
          if (!wsConnected) {
            setConnectionMode('polling');
            startPollingFallback();
          }
        };
      } catch {
        setConnectionMode('polling');
        startPollingFallback();
      }
    }

    connectWS();
    return () => {
      clearTimeout(reconnectTimer);
      clearInterval(pollRef.current);
      ws?.close();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Polling fallback (when WS unavailable) ───────
  function startPollingFallback() {
    clearInterval(pollRef.current);
    pollRef.current = setInterval(() => {
      if (!isLiveRef.current) return;
      const raw = generateTransaction();
      const processed = processLocally(raw, historyRef.current);
      historyRef.current = [...historyRef.current, processed].slice(-MAX_HISTORY);
      setTransactions(prev => [...prev, processed].slice(-MAX_HISTORY));
    }, POLL_INTERVAL_MS);
  }

  // Update AI insights from local rules when in polling mode
  useEffect(() => {
    if (connectionMode !== 'polling') return;
    const flagged = transactions.filter(t => t.riskScore >= 60);
    const localInsights = analyzePatterns(transactions, flagged);
    setAiInsights(localInsights);
    setAiSource('rules');
  }, [transactions, connectionMode]);

  const toggleLive = useCallback(() => {
    setIsLive(prev => {
      if (prev) clearInterval(pollRef.current);
      else if (connectionMode === 'polling') startPollingFallback();
      return !prev;
    });
  }, [connectionMode]);

  // ── Block / Unblock ─────────────────────────────
  const handleBlock = useCallback((upiId) => {
    const updated = blockUpi(upiId, 'Manual block from dashboard');
    setBlockedList([...updated]);

    setTransactions(prev =>
      prev.map(tx =>
        tx.upiId === upiId
          ? { ...tx, riskScore: 100, riskLevel: 'BLOCKED', isBlocked: true, status: 'blocked',
              triggeredRules: [{ id: 'BLOCKED', label: '🚫 UPI ID is on the blocklist', score: 100 }] }
          : tx
      )
    );

    // Notify server so other clients sync
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'BLOCK', upiId }));
    }
  }, []);

  const handleUnblock = useCallback((upiId) => {
    const updated = unblockUpi(upiId);
    setBlockedList([...updated]);
    setTransactions(prev =>
      prev.map(tx => {
        if (tx.upiId !== upiId) return tx;
        const rescored = calculateRiskScore(tx, historyRef.current);
        return {
          ...tx, ...rescored, isBlocked: false,
          status: rescored.riskScore >= 60 ? 'flagged' : rescored.riskScore >= 30 ? 'review' : 'cleared',
        };
      })
    );
  }, []);

  // ── Derived ─────────────────────────────────────
  const flagged = transactions.filter(t => t.riskScore >= 60);
  const avgRisk = transactions.length
    ? Math.round(transactions.reduce((s, t) => s + t.riskScore, 0) / transactions.length) : 0;
  const totalVolume = transactions.reduce((s, t) => s + t.amount, 0);

  return {
    transactions, flagged, aiInsights, aiSource, avgRisk, totalVolume,
    isLive, toggleLive, connectionMode,
    blockedList, handleBlock, handleUnblock,
  };
}
