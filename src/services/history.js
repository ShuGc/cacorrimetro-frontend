const HISTORY_KEY = 'cacorrimetro_history';
const MAX_ITEMS = 20;

export const getHistory = () => {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const addToHistory = (entry) => {
  const history = getHistory();
  const newEntry = {
    ...entry,
    timestamp: Date.now(),
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  };
  history.unshift(newEntry);
  // Keep only the last MAX_ITEMS
  const trimmed = history.slice(0, MAX_ITEMS);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  return trimmed;
};

export const clearHistory = () => {
  localStorage.removeItem(HISTORY_KEY);
};

// Helper to format a history entry for display
export const formatHistoryEntry = (entry) => {
  const date = new Date(entry.timestamp);
  const timeAgo = getTimeAgo(date);
  return { ...entry, timeAgo };
};

function getTimeAgo(date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'Hace un momento';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `Hace ${minutes}min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours}h`;
  const days = Math.floor(hours / 24);
  return `Hace ${days}d`;
}
