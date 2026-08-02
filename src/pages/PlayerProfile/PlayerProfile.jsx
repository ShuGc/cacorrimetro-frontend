import React, { useState } from 'react';
import { roastPlayer, roastBattleLog } from '../../services/api';
import './PlayerProfile.css';

function PlayerProfile() {
  const [playerTag, setPlayerTag] = useState('');
  const [profile, setProfile] = useState(null);
  const [battles, setBattles] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('deck');

  const handleSearch = async () => {
    if (!playerTag.trim()) return;
    try {
      setLoading(true);
      setError(null);
      const cleanTag = playerTag.trim().replace('#', '');
      const profileData = await roastPlayer(cleanTag);
      setProfile(profileData);
      // Also fetch battle log
      try {
        const battleData = await roastBattleLog(cleanTag);
        setBattles(battleData);
      } catch (e) {
        setBattles(null);
      }
    } catch (err) {
      if (err.response?.status === 404) setError('Jugador no encontrado.');
      else setError('Error: ' + err.message);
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

  if (!profile) {
    return (
      <div className="profile-page">
        <div className="profile-header">
          <h1>👤 PERFIL COMPLETO</h1>
          <p>Busca un jugador para ver su perfil, mazo actual y historial de batallas con roast</p>
        </div>
        <div className="profile-search">
          <div className="profile-input-wrapper">
            <span>#</span>
            <input
              type="text"
              placeholder="PLAYER TAG"
              value={playerTag}
              onChange={(e) => setPlayerTag(e.target.value.toUpperCase())}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              maxLength={15}
            />
          </div>
          <button onClick={handleSearch} disabled={loading || !playerTag.trim()}>
            {loading ? '🔍 Buscando...' : '🔍 Buscar'}
          </button>
        </div>
        {error && <div className="profile-error">{error}</div>}
      </div>
    );
  }

  const rating = profile.cowardRating;

  return (
    <div className="profile-result">
      <button className="profile-back-btn" onClick={() => { setProfile(null); setBattles(null); }}>
        ← Buscar otro
      </button>

      <div className="profile-info-card">
        <div className="profile-name-section">
          <h2>{profile.playerName}</h2>
          <span className="profile-tag">{profile.playerTag}</span>
        </div>
        <div className="profile-stats">
          <div className="stat-item"><span className="stat-icon">🏆</span><span className="stat-value">{profile.trophies}</span><span className="stat-label">Trofeos</span></div>
          <div className="stat-item"><span className="stat-icon">⭐</span><span className="stat-value">{profile.bestTrophies}</span><span className="stat-label">Mejor</span></div>
          <div className="stat-item"><span className="stat-icon">{rating.emoji}</span><span className="stat-value" style={{color: getCowardColor(rating.percentage)}}>{rating.percentage}%</span><span className="stat-label">Cobardía</span></div>
        </div>
      </div>

      <div className="profile-tabs">
        <button className={activeTab === 'deck' ? 'active' : ''} onClick={() => setActiveTab('deck')}>🎴 Mazo Actual</button>
        <button className={activeTab === 'battles' ? 'active' : ''} onClick={() => setActiveTab('battles')}>⚔️ Batallas</button>
      </div>

      {activeTab === 'deck' && (
        <div className="profile-deck-section">
          <div className="profile-coward-hero" style={{ borderColor: getCowardColor(rating.percentage) }}>
            <div className="pch-emoji">{rating.emoji}</div>
            <div className="pch-pct" style={{ color: getCowardColor(rating.percentage) }}>{rating.percentage}%</div>
            <div className="pch-title">{rating.title}</div>
            <p className="pch-roast">{rating.roastMessage}</p>
          </div>

          {rating.comboBonus && rating.comboBonus.length > 0 && (
            <div className="profile-combos">
              <h3>🚨 Combos detectados</h3>
              {rating.comboBonus.map((c, i) => <div key={i} className="profile-combo-item">⚠️ {c}</div>)}
            </div>
          )}

          <div className="profile-cards-grid">
            {rating.cards.map((card) => (
              <div key={card.id} className="profile-card-item" style={{ borderColor: getCowardColor(card.cowardScore * 10) }}>
                <img src={card.imageUrl} alt={card.name} />
                <span className="profile-card-name">{card.name}</span>
                <span className="profile-card-score" style={{ background: getCowardColor(card.cowardScore * 10) }}>{card.cowardScore}/10</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'battles' && battles && (
        <div className="profile-battles-section">
          {battles.summary && (
            <div className="battles-summary">
              <h3>📊 Resumen de Batallas</h3>
              <div className="summary-stats">
                <div className="sum-stat"><span className="sum-value">{battles.summary.totalBattles}</span><span className="sum-label">Batallas</span></div>
                <div className="sum-stat win"><span className="sum-value">{battles.summary.wins}</span><span className="sum-label">Victorias</span></div>
                <div className="sum-stat loss"><span className="sum-value">{battles.summary.losses}</span><span className="sum-label">Derrotas</span></div>
                <div className="sum-stat"><span className="sum-value" style={{color: getCowardColor(battles.summary.averageCowardPercentage)}}>{battles.summary.averageCowardPercentage}%</span><span className="sum-label">Cobardía Prom.</span></div>
              </div>
              <p className="summary-roast">{battles.summary.overallRoast}</p>
              {battles.summary.mostUsedCowardCard !== 'Ninguna carta cobarde' && (
                <p className="summary-card">Carta cobarde favorita: <strong>{battles.summary.mostUsedCowardCard}</strong> ({battles.summary.mostUsedCowardCardCount}x)</p>
              )}
            </div>
          )}

          <div className="battles-list">
            {battles.battles && battles.battles.map((battle, i) => (
              <div key={i} className={`battle-item ${battle.won ? 'won' : 'lost'}`}>
                <div className="battle-result">{battle.won ? '✅' : '❌'} {battle.playerCrowns}-{battle.opponentCrowns}</div>
                <div className="battle-coward" style={{ color: getCowardColor(battle.cowardPercentage) }}>{battle.cowardPercentage}%</div>
                <div className="battle-cards">{battle.cardNames.join(', ')}</div>
                <div className="battle-roast">{battle.roastMessage}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'battles' && !battles && (
        <div className="profile-no-battles">No se pudieron cargar las batallas.</div>
      )}
    </div>
  );
}

export default PlayerProfile;
