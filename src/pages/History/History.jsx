import React, { useState, useEffect } from 'react';
import { getHistory, clearHistory, formatHistoryEntry } from '../../services/history';
import './History.css';

function History() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const handleClear = () => {
    clearHistory();
    setHistory([]);
  };

  const getCowardColor = (pct) => {
    if (pct >= 80) return '#ff0000';
    if (pct >= 60) return '#ff6600';
    if (pct >= 40) return '#ffcc00';
    if (pct >= 20) return '#66cc66';
    return '#00cccc';
  };

  return (
    <div className="history-page">
      <div className="history-header">
        <h1>📜 HISTORIAL DE COBARDÍA</h1>
        <p>Tus últimos análisis del Cacorrímetro y Roasts</p>
      </div>

      {history.length === 0 ? (
        <div className="history-empty">
          <div className="empty-icon">📭</div>
          <h2>Sin historial aún</h2>
          <p>Analiza un mazo en el Cacorrímetro o Rostea a un amigo para que aparezca aquí.</p>
        </div>
      ) : (
        <>
          <div className="history-actions">
            <span className="history-count">{history.length} análisis</span>
            <button className="history-clear-btn" onClick={handleClear}>🗑️ Limpiar historial</button>
          </div>

          <div className="history-list">
            {history.map((entry) => {
              const formatted = formatHistoryEntry(entry);
              return (
                <div key={entry.id} className="history-item" style={{ borderColor: getCowardColor(entry.percentage) }}>
                  <div className="history-item-emoji">{entry.emoji}</div>
                  <div className="history-item-info">
                    <div className="history-item-top">
                      {entry.type === 'roast' ? (
                        <span className="history-item-name">🎯 {entry.playerName} <span className="history-item-tag">{entry.playerTag}</span></span>
                      ) : (
                        <span className="history-item-name">🐀 Análisis manual</span>
                      )}
                      <span className="history-item-time">{formatted.timeAgo}</span>
                    </div>
                    <div className="history-item-bottom">
                      <span className="history-item-pct" style={{ color: getCowardColor(entry.percentage) }}>{entry.percentage}%</span>
                      <span className="history-item-title">{entry.title}</span>
                      {entry.cards && <span className="history-item-cards">{entry.cards.slice(0, 4).join(', ')}...</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default History;
