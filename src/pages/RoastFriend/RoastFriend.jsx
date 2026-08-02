import React, { useState } from 'react';
import { roastPlayer } from '../../services/api';
import { addToHistory } from '../../services/history';
import './RoastFriend.css';

function RoastFriend() {
  const [playerTag, setPlayerTag] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleRoast = async () => {
    if (!playerTag.trim()) {
      setError('Pon un player tag, genio.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await roastPlayer(playerTag.trim());
      setResult(data);
      // Save to history
      addToHistory({
        type: 'roast',
        playerName: data.playerName,
        playerTag: data.playerTag,
        percentage: data.cowardRating.percentage,
        title: data.cowardRating.title,
        emoji: data.cowardRating.emoji,
      });
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Jugador no encontrado. ¿Seguro que ese tag existe? Revisa que no lo hayas inventado.');
      } else if (err.response?.status === 400) {
        setError('Este jugador no tiene mazo equipado. Probablemente desinstaló el juego (buena decisión).');
      } else {
        setError('Error al buscar al jugador. La API de Supercell no coopera.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleRoast();
  };

  const handleReset = () => {
    setResult(null);
    setPlayerTag('');
    setError(null);
  };

  const getCowardColor = (percentage) => {
    if (percentage >= 90) return '#ff0000';
    if (percentage >= 80) return '#ff3300';
    if (percentage >= 70) return '#ff6600';
    if (percentage >= 60) return '#ff9900';
    if (percentage >= 50) return '#ffcc00';
    if (percentage >= 40) return '#cccc00';
    if (percentage >= 30) return '#99cc33';
    if (percentage >= 20) return '#66cc66';
    if (percentage >= 10) return '#33cc99';
    return '#00cccc';
  };

  const getCardCowardColor = (score) => {
    if (score >= 9) return '#ff0000';
    if (score >= 7) return '#ff6600';
    if (score >= 5) return '#ffcc00';
    if (score >= 3) return '#66cc66';
    return '#00cccc';
  };

  const handleShare = () => {
    if (!result) return;
    const rating = result.cowardRating;
    const text = `🐀 CACORRÍMETRO - Roast a ${result.playerName}\n\n` +
      `${rating.emoji} ${rating.percentage}% COBARDE\n` +
      `Título: ${rating.title}\n` +
      `Trofeos: ${result.trophies} 🏆\n\n` +
      `"${rating.roastMessage}"\n\n` +
      `Mazo: ${rating.cards.map(c => c.name).join(', ')}\n\n` +
      (rating.comboBonus.length > 0 ? `⚠️ Combos detectados:\n${rating.comboBonus.join('\n')}\n\n` : '') +
      `${rating.recommendation}\n\n` +
      `#Cacorrímetro #ClashRoyale`;

    navigator.clipboard.writeText(text).then(() => {
      const btn = document.querySelector('.roast-share-btn');
      if (btn) {
        const original = btn.textContent;
        btn.textContent = '✓ Copiado al portapapeles!';
        btn.style.background = '#10b981';
        setTimeout(() => {
          btn.textContent = original;
          btn.style.background = '';
        }, 2500);
      }
    });
  };

  // RESULTADO
  if (result) {
    const rating = result.cowardRating;
    return (
      <div className="roast-result">
        <button className="roast-back-btn" onClick={handleReset}>
          ← Roastear a Otro
        </button>

        <div className="roast-result-container">
          {/* Player info */}
          <div className="roast-player-info">
            <div className="player-name-tag">
              <h2>{result.playerName}</h2>
              <span className="player-tag-display">{result.playerTag}</span>
            </div>
            <div className="player-trophies">
              <span className="trophy-icon">🏆</span>
              <div className="trophy-info">
                <span className="trophy-current">{result.trophies}</span>
                <span className="trophy-best">Best: {result.bestTrophies}</span>
              </div>
            </div>
          </div>

          {/* Hero con porcentaje */}
          <div className="roast-hero" style={{ borderColor: getCowardColor(rating.percentage) }}>
            <div className="roast-emoji">{rating.emoji}</div>
            <div className="roast-percentage" style={{ color: getCowardColor(rating.percentage) }}>
              {rating.percentage}%
            </div>
            <div className="roast-title" style={{ color: getCowardColor(rating.percentage) }}>
              {rating.title}
            </div>
            <div className="roast-bar-container">
              <div
                className="roast-bar-fill"
                style={{
                  width: `${rating.percentage}%`,
                  background: `linear-gradient(90deg, #00cccc, ${getCowardColor(rating.percentage)})`
                }}
              ></div>
              <div className="roast-bar-labels">
                <span>Honorable</span>
                <span>COBARDE</span>
              </div>
            </div>
          </div>

          {/* Roast message */}
          <div className="roast-message-box">
            <h3>🔥 Roast a {result.playerName}:</h3>
            <p className="roast-message-text">{rating.roastMessage}</p>
          </div>

          {/* Combos */}
          {rating.comboBonus && rating.comboBonus.length > 0 && (
            <div className="roast-combos">
              <h3>🚨 COMBOS DE COBARDÍA DETECTADOS</h3>
              <div className="roast-combo-list">
                {rating.comboBonus.map((combo, idx) => (
                  <div key={idx} className="roast-combo-item">
                    <span className="roast-combo-icon">⚠️</span>
                    <span>{combo}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cards grid */}
          <div className="roast-cards-section">
            <h3>📊 Su Mazo Actual (el vergonzoso)</h3>
            <div className="roast-cards-grid">
              {rating.cards.map((card) => (
                <div
                  key={card.id}
                  className="roast-card-item"
                  style={{ borderColor: getCardCowardColor(card.cowardScore) }}
                >
                  <div
                    className="roast-score-badge"
                    style={{ background: getCardCowardColor(card.cowardScore) }}
                  >
                    {card.cowardScore}/10
                  </div>
                  <img src={card.imageUrl} alt={card.name} className="roast-card-img" />
                  <div className="roast-card-info">
                    <h4>{card.name}</h4>
                    <p className="roast-card-roast">{card.roast}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendation */}
          <div className="roast-recommendation">
            <p>{rating.recommendation}</p>
          </div>

          {/* Share button */}
          <button className="roast-share-btn" onClick={handleShare}>
            📋 Copiar Roast para Compartir
          </button>
        </div>
      </div>
    );
  }

  // INPUT FORM
  return (
    <div className="roast-friend">
      <div className="roast-header">
        <h1>🎯 ROASTEA A TU AMIGO</h1>
        <p className="roast-subtitle">Pon el player tag de tu amigo y descubre qué tan cobarde es su mazo actual</p>
      </div>

      <div className="roast-input-section">
        <div className="roast-input-container">
          <div className="roast-input-wrapper">
            <span className="roast-input-prefix">#</span>
            <input
              type="text"
              placeholder="XXXXXXXX (sin el #)"
              value={playerTag}
              onChange={(e) => setPlayerTag(e.target.value.toUpperCase())}
              onKeyPress={handleKeyPress}
              className="roast-input"
              maxLength={15}
            />
          </div>
          <button
            className="roast-submit-btn"
            onClick={handleRoast}
            disabled={loading || !playerTag.trim()}
          >
            {loading ? '🔍 Buscando rata...' : '🐀 ROASTEAR'}
          </button>
        </div>

        {error && <div className="roast-error">{error}</div>}

        <div className="roast-help">
          <h3>¿Dónde encuentro el Player Tag?</h3>
          <p>Abre Clash Royale → Tu perfil (arriba a la izquierda) → El código debajo de tu nombre (ej: #2YG8PJCR)</p>
        </div>
      </div>

      <div className="roast-features">
        <div className="roast-feature-card">
          <span className="feature-icon">🔍</span>
          <h4>Busca a cualquiera</h4>
          <p>Solo necesitas su player tag. No necesita aceptar nada.</p>
        </div>
        <div className="roast-feature-card">
          <span className="feature-icon">🐀</span>
          <h4>Mazo actual en vivo</h4>
          <p>Analiza el mazo que tiene equipado AHORA MISMO. Sin escapatoria.</p>
        </div>
        <div className="roast-feature-card">
          <span className="feature-icon">📋</span>
          <h4>Comparte el roast</h4>
          <p>Copia el resultado y mándalo al grupo. Humillación pública garantizada.</p>
        </div>
      </div>
    </div>
  );
}

export default RoastFriend;
