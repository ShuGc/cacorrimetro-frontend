import React, { useState, useEffect } from 'react';
import { getAllCards, getCowardRating } from '../../services/api';
import { addToHistory } from '../../services/history';
import elixirImage from '../../assets/elixir.png';
import './CowardMeter.css';

function CowardMeter() {
  const [allCards, setAllCards] = useState([]);
  const [selectedCards, setSelectedCards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRarity, setFilterRarity] = useState('all');

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    try {
      setLoading(true);
      const data = await getAllCards();
      setAllCards(data);
    } catch (err) {
      setError('Error al cargar las cartas');
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = (card) => {
    if (selectedCards.find(c => c.id === card.id)) {
      setSelectedCards(selectedCards.filter(c => c.id !== card.id));
    } else if (selectedCards.length < 8) {
      setSelectedCards([...selectedCards, card]);
    }
  };

  const handleAnalyze = async () => {
    if (selectedCards.length !== 8) {
      alert('Selecciona exactamente 8 cartas, cobarde.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getCowardRating(selectedCards.map(c => parseInt(c.id)));
      setResult(data);
      // Save to history
      addToHistory({
        type: 'cacorrimetro',
        percentage: data.percentage,
        title: data.title,
        emoji: data.emoji,
        cards: data.cards.map(c => c.name),
      });
    } catch (err) {
      setError('Error al analizar: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedCards([]);
    setResult(null);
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

  const rarityColors = {
    common: '#71797E',
    rare: '#FF9500',
    epic: '#A349A4',
    legendary: '#FFD700',
    champion: '#FF4757'
  };

  const handleShare = () => {
    if (!result) return;
    const text = `🐀 CACORRÍMETRO - Resultado\n\n` +
      `${result.emoji} ${result.percentage}% COBARDE\n` +
      `Título: ${result.title}\n\n` +
      `"${result.roastMessage}"\n\n` +
      `Mazo: ${result.cards.map(c => c.name).join(', ')}\n\n` +
      (result.comboBonus.length > 0 ? `⚠️ Combos detectados:\n${result.comboBonus.join('\n')}\n\n` : '') +
      `${result.recommendation}\n\n` +
      `#Cacorrímetro #ClashRoyale`;

    navigator.clipboard.writeText(text).then(() => {
      const btn = document.querySelector('.coward-share-btn');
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

  const filteredCards = allCards.filter(card => {
    const matchesSearch = card.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRarity = filterRarity === 'all' || card.rarity?.toLowerCase() === filterRarity;
    return matchesSearch && matchesRarity;
  });

  // RESULTADO
  if (result) {
    return (
      <div className="coward-result">
        <button className="coward-back-btn" onClick={handleReset}>
          ← Analizar Otro Mazo
        </button>

        <div className="coward-result-container">
          {/* Hero section con el porcentaje gigante */}
          <div className="coward-hero" style={{ borderColor: getCowardColor(result.percentage) }}>
            <div className="coward-emoji">{result.emoji}</div>
            <div className="coward-percentage" style={{ color: getCowardColor(result.percentage) }}>
              {result.percentage}%
            </div>
            <div className="coward-title" style={{ color: getCowardColor(result.percentage) }}>
              {result.title}
            </div>
            <div className="coward-bar-container">
              <div 
                className="coward-bar-fill" 
                style={{ 
                  width: `${result.percentage}%`,
                  background: `linear-gradient(90deg, #00cccc, ${getCowardColor(result.percentage)})`
                }}
              ></div>
              <div className="coward-bar-labels">
                <span>Honorable</span>
                <span>COBARDE</span>
              </div>
            </div>
          </div>

          {/* Roast principal */}
          <div className="coward-roast-box">
            <p className="coward-roast-text">{result.roastMessage}</p>
          </div>

          {/* Combos detectados */}
          {result.comboBonus && result.comboBonus.length > 0 && (
            <div className="coward-combos">
              <h3>🚨 COMBOS DE COBARDÍA DETECTADOS</h3>
              <div className="combo-list">
                {result.comboBonus.map((combo, idx) => (
                  <div key={idx} className="combo-item">
                    <span className="combo-icon">⚠️</span>
                    <span className="combo-text">{combo}</span>
                  </div>
                ))}
              </div>
              <div className="combo-total">
                +{result.comboPoints} puntos extra de cobardía por combos
              </div>
            </div>
          )}

          {/* Cartas con su puntaje individual */}
          <div className="coward-cards-section">
            <h3>📊 Análisis por Carta</h3>
            <div className="coward-cards-grid">
              {result.cards.map((card) => (
                <div 
                  key={card.id} 
                  className="coward-card-item"
                  style={{ borderColor: getCardCowardColor(card.cowardScore) }}
                >
                  <div 
                    className="coward-score-badge"
                    style={{ background: getCardCowardColor(card.cowardScore) }}
                  >
                    {card.cowardScore}/10
                  </div>
                  <img src={card.imageUrl} alt={card.name} className="coward-card-img" />
                  <div className="coward-card-info">
                    <h4>{card.name}</h4>
                    <p className="coward-card-roast">{card.roast}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Card roasts destacados */}
          {result.cardRoasts && result.cardRoasts.length > 0 && (
            <div className="coward-highlights">
              <h3>🔥 Las Más Cobardes de tu Mazo</h3>
              <ul>
                {result.cardRoasts.map((roast, idx) => (
                  <li key={idx}>{roast}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Recomendación */}
          <div className="coward-recommendation">
            <p>{result.recommendation}</p>
          </div>

          {/* Score breakdown */}
          <div className="coward-breakdown">
            <div className="breakdown-item">
              <span className="breakdown-label">Puntaje base (cartas)</span>
              <span className="breakdown-value">{result.totalScore - result.comboPoints}</span>
            </div>
            <div className="breakdown-item">
              <span className="breakdown-label">Bonus combos</span>
              <span className="breakdown-value highlight">+{result.comboPoints}</span>
            </div>
            <div className="breakdown-item total">
              <span className="breakdown-label">TOTAL COBARDÍA</span>
              <span className="breakdown-value">{result.totalScore}</span>
            </div>
          </div>

          {/* Compartir */}
          <button className="coward-share-btn" onClick={handleShare}>
            📋 Copiar Resultado para Compartir
          </button>
        </div>
      </div>
    );
  }

  // SELECTOR DE CARTAS
  return (
    <div className="coward-meter">
      <div className="coward-header">
        <h1>🐀 CACORRÍMETRO</h1>
        <p className="coward-subtitle">¿Qué tan cobarde es tu mazo? Selecciona 8 cartas y descúbrelo.</p>
        <p className="coward-warning">⚠️ Los resultados pueden herir sentimientos de jugadores de midladder ⚠️</p>
      </div>

      <div className="coward-workspace">
        {/* Panel de selección */}
        <div className="coward-selected-panel">
          <div className="coward-panel-header">
            <h2>Tu Mazo Sospechoso ({selectedCards.length}/8)</h2>
          </div>

          <div className="coward-slots">
            {[...Array(8)].map((_, index) => {
              const card = selectedCards[index];
              return (
                <div 
                  key={index}
                  className={`coward-slot ${card ? 'filled' : 'empty'}`}
                  onClick={() => card && handleCardClick(card)}
                  style={{ borderColor: card ? rarityColors[card.rarity?.toLowerCase()] : '#333' }}
                >
                  {card ? (
                    <>
                      <img src={card.imageUrl} alt={card.name} />
                      <div className="coward-slot-elixir">
                        <img src={elixirImage} alt="Elixir" />
                        <span>{card.elixirCost}</span>
                      </div>
                      <span className="coward-slot-name">{card.name}</span>
                      <div className="coward-slot-remove">✕</div>
                    </>
                  ) : (
                    <span className="coward-slot-number">?</span>
                  )}
                </div>
              );
            })}
          </div>

          <button 
            className="coward-analyze-btn"
            onClick={handleAnalyze}
            disabled={selectedCards.length !== 8 || loading}
          >
            {loading ? '🔍 Analizando cobardía...' : '🐀 ¿QUÉ TAN COBARDE SOY?'}
          </button>

          {selectedCards.length > 0 && (
            <button className="coward-reset-btn" onClick={handleReset}>
              🗑️ Limpiar
            </button>
          )}

          {error && <div className="coward-error">{error}</div>}
        </div>

        {/* Biblioteca de cartas */}
        <div className="coward-library">
          <div className="coward-library-filters">
            <input 
              type="text"
              placeholder="🔍 Buscar carta..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="coward-search"
            />
            <div className="coward-rarity-filters">
              {['all', 'common', 'rare', 'epic', 'legendary', 'champion'].map(rarity => (
                <button
                  key={rarity}
                  className={`coward-rarity-btn ${filterRarity === rarity ? 'active' : ''}`}
                  onClick={() => setFilterRarity(rarity)}
                  style={{
                    borderColor: rarity === 'all' ? '#ff4444' : rarityColors[rarity],
                    background: filterRarity === rarity 
                      ? (rarity === 'all' ? '#ff4444' : rarityColors[rarity]) 
                      : 'transparent'
                  }}
                >
                  {rarity === 'all' ? 'Todas' : rarity}
                </button>
              ))}
            </div>
          </div>

          <div className="coward-cards-library">
            {filteredCards.map(card => {
              const isSelected = selectedCards.find(c => c.id === card.id);
              return (
                <div
                  key={card.id}
                  className={`coward-lib-card ${isSelected ? 'selected' : ''} ${selectedCards.length >= 8 && !isSelected ? 'disabled' : ''}`}
                  onClick={() => handleCardClick(card)}
                  style={{ borderColor: rarityColors[card.rarity?.toLowerCase()] }}
                >
                  {isSelected && <div className="coward-check">✓</div>}
                  <img src={card.imageUrl} alt={card.name} />
                  <div className="coward-lib-elixir">
                    <img src={elixirImage} alt="Elixir" />
                    <span>{card.elixirCost}</span>
                  </div>
                  <span className="coward-lib-name">{card.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CowardMeter;
