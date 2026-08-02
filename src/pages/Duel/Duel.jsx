import React, { useState } from 'react';
import { duelPlayers } from '../../services/api';
import './Duel.css';

function Duel() {
  const [tag1, setTag1] = useState('');
  const [tag2, setTag2] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleDuel = async () => {
    if (!tag1.trim() || !tag2.trim()) {
      setError('Pon los dos player tags, genio.');
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const data = await duelPlayers(tag1.trim(), tag2.trim());
      setResult(data);
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Uno de los jugadores no existe. Revisa los tags.');
      } else {
        setError('Error al buscar jugadores: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const getCowardColor = (pct) => {
    if (pct >= 80) return '#ff0000';
    if (pct >= 60) return '#ff6600';
    if (pct >= 40) return '#ffcc00';
    if (pct >= 20) return '#66cc66';
    return '#00cccc';
  };

  const handleShare = () => {
    if (!result) return;
    const text = `⚔️ DUELO DE COBARDÍA\n\n` +
      `${result.player1.emoji} ${result.player1.name}: ${result.player1.cowardPercentage}% - ${result.player1.cowardTitle}\n` +
      `${result.player2.emoji} ${result.player2.name}: ${result.player2.cowardPercentage}% - ${result.player2.cowardTitle}\n\n` +
      `🏆 ${result.verdict}\n\n#Cacorrímetro #ClashRoyale`;
    navigator.clipboard.writeText(text);
  };

  if (result) {
    const p1 = result.player1;
    const p2 = result.player2;
    const winner = p1.cowardPercentage >= p2.cowardPercentage ? p1 : p2;

    return (
      <div className="duel-result">
        <button className="duel-back-btn" onClick={() => setResult(null)}>← Nuevo Duelo</button>

        <div className="duel-versus">
          <div className="duel-player" style={{ borderColor: getCowardColor(p1.cowardPercentage) }}>
            <div className="duel-player-emoji">{p1.emoji}</div>
            <h3>{p1.name}</h3>
            <div className="duel-player-pct" style={{ color: getCowardColor(p1.cowardPercentage) }}>
              {p1.cowardPercentage}%
            </div>
            <div className="duel-player-title">{p1.cowardTitle}</div>
            <div className="duel-player-trophies">🏆 {p1.trophies}</div>
          </div>

          <div className="duel-vs">
            <span>VS</span>
          </div>

          <div className="duel-player" style={{ borderColor: getCowardColor(p2.cowardPercentage) }}>
            <div className="duel-player-emoji">{p2.emoji}</div>
            <h3>{p2.name}</h3>
            <div className="duel-player-pct" style={{ color: getCowardColor(p2.cowardPercentage) }}>
              {p2.cowardPercentage}%
            </div>
            <div className="duel-player-title">{p2.cowardTitle}</div>
            <div className="duel-player-trophies">🏆 {p2.trophies}</div>
          </div>
        </div>

        <div className="duel-verdict">
          <h2>🏆 VEREDICTO</h2>
          <p>{result.verdict}</p>
        </div>

        <div className="duel-winner-banner" style={{ borderColor: getCowardColor(winner.cowardPercentage) }}>
          <span>👑 MÁS COBARDE:</span>
          <strong>{winner.name}</strong>
          <span>con {winner.cowardPercentage}%</span>
        </div>

        <button className="duel-share-btn" onClick={handleShare}>📋 Compartir Duelo</button>
      </div>
    );
  }

  return (
    <div className="duel-page">
      <div className="duel-header">
        <h1>⚔️ DUELO DE COBARDÍA</h1>
        <p>¿Quién es más cobarde? Pon los tags de dos jugadores y descúbrelo.</p>
      </div>

      <div className="duel-form">
        <div className="duel-inputs">
          <div className="duel-input-group">
            <label>Jugador 1</label>
            <div className="duel-input-wrapper">
              <span>#</span>
              <input
                type="text"
                placeholder="TAG DEL JUGADOR 1"
                value={tag1}
                onChange={(e) => setTag1(e.target.value.toUpperCase())}
                maxLength={15}
              />
            </div>
          </div>

          <div className="duel-vs-icon">⚔️</div>

          <div className="duel-input-group">
            <label>Jugador 2</label>
            <div className="duel-input-wrapper">
              <span>#</span>
              <input
                type="text"
                placeholder="TAG DEL JUGADOR 2"
                value={tag2}
                onChange={(e) => setTag2(e.target.value.toUpperCase())}
                maxLength={15}
              />
            </div>
          </div>
        </div>

        <button className="duel-submit-btn" onClick={handleDuel} disabled={loading || !tag1.trim() || !tag2.trim()}>
          {loading ? '⚔️ Comparando ratas...' : '⚔️ ¡DUELO!'}
        </button>

        {error && <div className="duel-error">{error}</div>}
      </div>
    </div>
  );
}

export default Duel;
