import React, { useState } from 'react';
import { generateRandomDeck, generateBalancedDeck } from '../../services/api';
import elixirImage from '../../assets/elixir.png';
import './DeckGenerator.css';

function DeckGenerator() {
  const [deck, setDeck] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [deckType, setDeckType] = useState('balanced');

  const generateDeck = async (type) => {
    try {
      setLoading(true);
      setError(null);
      setDeckType(type);
      
      const data = type === 'random' ? await generateRandomDeck() : await generateBalancedDeck();
      
      setDeck(data);
    } catch (err) {
      setError('Error al generar el mazo: ' + err.message);
      console.error('Error generating deck:', err);
    } finally {
      setLoading(false);
    }
  };

  const copyDeckToClipboard = () => {
    if (!deck) return;
    
    const deckText = `${deck.name}
Rating: ${deck.rating.overallRating}/10
Average Elixir: ${deck.averageElixirCost}

Cards:
${deck.cards.map(card => `- ${card.name} (${card.elixirCost} elixir)`).join('\n')}

${deck.rating.recommendation}`;
    
    navigator.clipboard.writeText(deckText);
    
    // Mostrar feedback visual
    const btn = document.querySelector('.copy-btn');
    const originalText = btn.textContent;
    btn.textContent = '✓ Copiado!';
    btn.style.background = '#10b981';
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
    }, 2000);
  };

  const getRatingColor = (rating) => {
    if (rating >= 9) return '#10b981'; // Verde
    if (rating >= 8) return '#3b82f6'; // Azul
    if (rating >= 7) return '#8b5cf6'; // Púrpura
    if (rating >= 6) return '#f59e0b'; // Amarillo
    if (rating >= 5) return '#f97316'; // Naranja
    return '#ef4444'; // Rojo
  };

  const rarityColors = {
    common: '#71797E',
    rare: '#FF9500',
    epic: '#A349A4',
    legendary: '#FFD700',
    champion: '#FF4757'
  };

  return (
    <div className="deck-generator-dark">
      <div className="generator-header-dark">
        <div className="header-content">
          <h1>🎲 Generador de Mazos</h1>
          <p>Crea estrategias únicas para dominar la arena</p>
        </div>
      </div>

      <div className="generator-controls-dark">
        <button 
          className="generate-btn-dark random"
          onClick={() => generateDeck('random')}
          disabled={loading}
        >
          <span className="btn-icon">🎲</span>
          <div className="btn-text">
            <span className="btn-title">Mazo Aleatorio</span>
            <span className="btn-subtitle">8 cartas al azar</span>
          </div>
        </button>
        
        <button 
          className="generate-btn-dark balanced"
          onClick={() => generateDeck('balanced')}
          disabled={loading}
        >
          <span className="btn-icon">⚖️</span>
          <div className="btn-text">
            <span className="btn-title">Mazo Balanceado</span>
            <span className="btn-subtitle">Optimizado para competitivo</span>
          </div>
        </button>
      </div>

      {loading && (
        <div className="loading-dark">
          <div className="loading-spinner-dark"></div>
          <p>Generando mazo perfecto...</p>
        </div>
      )}

      {error && (
        <div className="error-dark">
          <span>❌</span>
          <p>{error}</p>
        </div>
      )}

      {deck && !loading && (
        <div className="deck-display-dark">
          {/* Rating Principal */}
          <div className="rating-hero" style={{ borderColor: getRatingColor(deck.rating.overallRating) }}>
            <div className="rating-score" style={{ color: getRatingColor(deck.rating.overallRating) }}>
              {deck.rating.overallRating}
              <span className="rating-max">/10</span>
            </div>
            <div className="rating-label">Valoración General</div>
            <div className="rating-recommendation">{deck.rating.recommendation}</div>
          </div>

          {/* Header con info del mazo */}
          <div className="deck-header-dark">
            <div className="deck-title-area">
              <h2>{deck.name}</h2>
              <span className="deck-id-dark">#{deck.id.substring(0, 8)}</span>
            </div>
            
            <div className="elixir-display">
              <img src={elixirImage} alt="Elixir" className="elixir-icon" />
              <div className="elixir-info">
                <span className="elixir-value">{deck.averageElixirCost}</span>
                <span className="elixir-label">Promedio</span>
              </div>
            </div>

            <button className="copy-btn-dark" onClick={copyDeckToClipboard}>
              <span>📋</span>
              Copiar Mazo
            </button>
          </div>

          {/* Métricas del rating */}
          <div className="rating-metrics">
            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-icon">⚡</span>
                <span className="metric-name">Elixir</span>
              </div>
              <div className="metric-bar">
                <div 
                  className="metric-fill" 
                  style={{ 
                    width: `${(deck.rating.elixirScore / 10) * 100}%`,
                    background: getRatingColor(deck.rating.elixirScore)
                  }}
                ></div>
              </div>
              <span className="metric-value">{deck.rating.elixirScore}/10</span>
            </div>

            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-icon">💎</span>
                <span className="metric-name">Balance</span>
              </div>
              <div className="metric-bar">
                <div 
                  className="metric-fill" 
                  style={{ 
                    width: `${(deck.rating.rarityBalance / 10) * 100}%`,
                    background: getRatingColor(deck.rating.rarityBalance)
                  }}
                ></div>
              </div>
              <span className="metric-value">{deck.rating.rarityBalance}/10</span>
            </div>

            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-icon">🎯</span>
                <span className="metric-name">Versatilidad</span>
              </div>
              <div className="metric-bar">
                <div 
                  className="metric-fill" 
                  style={{ 
                    width: `${(deck.rating.versatility / 10) * 100}%`,
                    background: getRatingColor(deck.rating.versatility)
                  }}
                ></div>
              </div>
              <span className="metric-value">{deck.rating.versatility}/10</span>
            </div>

            <div className="metric-card">
              <div className="metric-header">
                <span className="metric-icon">🔗</span>
                <span className="metric-name">Sinergia</span>
              </div>
              <div className="metric-bar">
                <div 
                  className="metric-fill" 
                  style={{ 
                    width: `${(deck.rating.synergy / 10) * 100}%`,
                    background: getRatingColor(deck.rating.synergy)
                  }}
                ></div>
              </div>
              <span className="metric-value">{deck.rating.synergy}/10</span>
            </div>
          </div>

          {/* Fortalezas y Debilidades */}
          <div className="analysis-section">
            <div className="strengths-box">
              <h3>💪 Fortalezas</h3>
              <ul>
                {deck.rating.strengths.map((strength, idx) => (
                  <li key={idx}>{strength}</li>
                ))}
              </ul>
            </div>

            <div className="weaknesses-box">
              <h3>⚠️ Debilidades</h3>
              <ul>
                {deck.rating.weaknesses.map((weakness, idx) => (
                  <li key={idx}>{weakness}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Grid de cartas */}
          <div className="deck-cards-dark">
            {deck.cards.map((card, index) => (
              <div 
                key={card.id} 
                className="deck-card-dark"
                style={{ 
                  borderColor: rarityColors[card.rarity?.toLowerCase()],
                  animationDelay: `${index * 0.08}s`
                }}
              >
                <div className="card-number">{index + 1}</div>
                
                <div className="card-elixir-dark">
                  <img src={elixirImage} alt="Elixir" />
                  <span>{card.elixirCost}</span>
                </div>
                
                <div className="card-image-wrapper">
                  <img 
                    src={card.imageUrl} 
                    alt={card.name}
                    className="card-image-dark"
                  />
                  {card.maxEvolutionLevel > 0 && (
                    <div className="evo-badge">EVO</div>
                  )}
                </div>
                
                <div className="card-details">
                  <h3>{card.name}</h3>
                  <span 
                    className="rarity-tag"
                    style={{ 
                      background: rarityColors[card.rarity?.toLowerCase()],
                      boxShadow: `0 0 10px ${rarityColors[card.rarity?.toLowerCase()]}40`
                    }}
                  >
                    {card.rarity}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="deck-actions">
            <button 
              className="action-btn regenerate"
              onClick={() => generateDeck(deckType)}
            >
              🔄 Generar Otro {deckType === 'random' ? 'Aleatorio' : 'Balanceado'}
            </button>
            <button 
              className="action-btn switch"
              onClick={() => generateDeck(deckType === 'random' ? 'balanced' : 'random')}
            >
              🔀 Cambiar a {deckType === 'random' ? 'Balanceado' : 'Aleatorio'}
            </button>
          </div>
        </div>
      )}

      {!deck && !loading && (
        <div className="empty-state-dark">
          <div className="empty-icon-dark">🎴</div>
          <h2>Comienza tu estrategia</h2>
          <p>Selecciona un tipo de mazo para empezar</p>
          <div className="empty-features-dark">
            <div className="feature-dark">
              <span>🎲</span>
              <h4>Aleatorio</h4>
              <p>Perfecto para experimentar y descubrir combos inesperados</p>
            </div>
            <div className="feature-dark">
              <span>⚖️</span>
              <h4>Balanceado</h4>
              <p>Optimizado con variedad de costos para juego competitivo</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DeckGenerator;
