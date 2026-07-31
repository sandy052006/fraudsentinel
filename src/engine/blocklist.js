/**
 * Blocked UPI List Manager
 * Persists blocked UPI IDs to localStorage.
 */

const STORAGE_KEY = 'fraudsentinel_blocked_upis';

export function getBlockedList() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function blockUpi(upiId, reason = 'Manual block') {
  const list = getBlockedList();
  if (!list.find(e => e.upiId === upiId)) {
    list.push({ upiId, reason, blockedAt: new Date().toISOString() });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }
  return list;
}

export function unblockUpi(upiId) {
  const list = getBlockedList().filter(e => e.upiId !== upiId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  return list;
}

export function isBlocked(upiId) {
  return getBlockedList().some(e => e.upiId === upiId);
}
