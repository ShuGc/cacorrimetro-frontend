import React, { useState, useEffect } from 'react';
import { getAllCards, createCustomDeck } from '../../services/api';
import elixirImage from '../../assets/elixir.png';
import './DeckBuilder.css';

function DeckBuilder() {
  const [allCards, setAllCards] = useState([]);
  const [selectedCards, setSelectedCards] = useState([]);
  const [deckName, setDeckName] = useState('Mi Mazo Personalizado');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ratedDeck, setRatedDeck] = useState(null);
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

  const handleSubmit = async () => {
    if (selectedCards.length !== 8) {
      alert('Debes seleccionar exactamente 8 cartas');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await createCustomDeck(selectedCards.map(c => parseInt(c.id)), deckName);
      setRatedDeck(data);
    } catch (err) {
      setError('Error al crear el mazo: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedCards([]);
    setRatedDeck(null);
    setDeckName('Mi Mazo Personalizado');
  };

  const getRatingColor = (rating) => {
    if (rating >= 9) return '#10b981';
    if (rating >= 8) return '#3b82f6';
    if (rating >= 7) return '#8b5cf6';
    if (rating >= 6) return '#f59e0b';
    if (rating >= 5) return '#f97316';
    return '#ef4444';
  };

  const rarityColors = {
    common: '#71797E',
    rare: '#FF9500',
    epic: '#A349A4',
    legendary: '#FFD700',
    champion: '#FF4757'
  };

  // Filtrar cartas
  const filteredCards = allCards.filter(card => {
    const matchesSearch = card.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRarity = filterRarity === 'all' || card.rarity?.toLowerCase() === filterRarity;
    return matchesSearch && matchesRarity;
  });

  if (ratedDeck) {
    return (
      <div className="deck-builder-result">
        <button className="back-button" onClick={handleReset}>
          ← Crear Otro Mazo
        </button>

        <div className="result-container">
          <div className="rating-hero" style={{ borderColor: getRatingColor(ratedDeck.rating.overallRating) }}>
            <div className="rating-score" style={{ color: getRatingColor(ratedDeck.rating.overallRating) }}>
              {ratedDeck.rating.overallRating}
              <span className="rating-max">/10</span>
            </div>
            <div className="rating-label">Valoración General</div>
            <div className="rating-recommendation">{ratedDeck.rating.recommendation}</div>
          </div>

          <div className="deck-info-section">
            <h2>{ratedDeck.name}</h2>
            <div className="elixir-display">
              <img src={elixirImage} alt="Elixir" className="elixir-icon" />
              <div className="elixir-info">
                <span className="elixir-value">{ratedDeck.averageElixirCost}</span>
                <span className="elixir-label">Promedio</span>
              </div>
            </div>
          </div>

          <div className="rating-metrics">
            {[
              { name: 'Elixir', value: ratedDeck.rating.elixirScore, icon: '⚡' },
              { name: 'Balance', value: ratedDeck.rating.rarityBalance, icon: '💎' },
              { name: 'Versatilidad', value: ratedDeck.rating.versatility, icon: '🎯' },
              { name: 'Composición', value: ratedDeck.rating.composition, icon: '🎴' }
            ].map((metric, idx) => (
              <div key={idx} className="metric-card">
                <div className="metric-header">
                  <span className="metric-icon">{metric.icon}</span>
                  <span className="metric-name">{metric.name}</span>
                </div>
                <div className="metric-bar">
                  <div 
                    className="metric-fill" 
                    style={{ 
                      width: `${(metric.value / 10) * 100}%`,
                      background: getRatingColor(metric.value)
                    }}
                  ></div>
                </div>
                <span className="metric-value">{metric.value}/10</span>
              </div>
            ))}
          </div>

          <div className="analysis-section">
            <div className="strengths-box">
              <h3>💪 Fortalezas</h3>
              <ul>
                {ratedDeck.rating.strengths.map((strength, idx) => (
                  <li key={idx}>{strength}</li>
                ))}
              </ul>
            </div>

            <div className="weaknesses-box">
              <h3>⚠️ Debilidades</h3>
              <ul>
                {ratedDeck.rating.weaknesses.map((weakness, idx) => (
                  <li key={idx}>{weakness}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="deck-cards-grid">
            {ratedDeck.cards.map((card, index) => (
              <div 
                key={card.id} 
                className="deck-card-result"
                style={{ borderColor: rarityColors[card.rarity?.toLowerCase()] }}
              >
                <div className="card-number">{index + 1}</div>
                <div className="card-elixir-badge">
                  <img src={elixirImage} alt="Elixir" />
                  <span>{card.elixirCost}</span>
                </div>
                <img src={card.imageUrl} alt={card.name} className="card-image-result" />
                <h4>{card.name}</h4>
                <span 
                  className="rarity-tag"
                  style={{ background: rarityColors[card.rarity?.toLowerCase()] }}
                >
                  {card.rarity}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="deck-builder">
      <div className="builder-header">
        <h1>🎨 Constructor de Mazos</h1>
        <p>Selecciona 8 cartas para crear tu mazo personalizado</p>
      </div>

      <div className="deck-workspace">
        <div className="selected-cards-panel">
          <div className="panel-header">
            <h2>Tu Mazo ({selectedCards.length}/8)</h2>
            <input 
              type="text"
              value={deckName}
              onChange={(e) => setDeckName(e.target.value)}
              placeholder="Nombre del mazo"
              className="deck-name-input"
            />
          </div>

          <div className="selected-cards-grid">
            {[...Array(8)].map((_, index) => {
              const card = selectedCards[index];
              return (
                <div 
                  key={index} 
                  className={`card-slot ${card ? 'filled' : 'empty'}`}
                  onClick={() => card && handleCardClick(card)}
                  style={{ borderColor: card ? rarityColors[card.rarity?.toLowerCase()] : '#334155' }}
                >
                  {card ? (
                    <>
                      <img src={card.imageUrl} alt={card.name} />
                      <div className="card-elixir-mini">
                        <img src={elixirImage} alt="Elixir" />
                        <span>{card.elixirCost}</span>
                      </div>
                      <span className="card-name-mini">{card.name}</span>
                    </>
                  ) : (
                    <span className="slot-number">{index + 1}</span>
                  )}
                </div>
              );
            })}
          </div>

          <button 
            className="submit-deck-btn"
            onClick={handleSubmit}
            disabled={selectedCards.length !== 8 || loading}
          >
            {loading ? '⚡ Analizando...' : '✨ Analizar Mazo'}
          </button>

          {selectedCards.length > 0 && (
            <button className="reset-btn" onClick={handleReset}>
              🔄 Reiniciar
            </button>
          )}
        </div>

        <div className="cards-library">
          <div className="library-filters">
            <input 
              type="text"
              placeholder="🔍 Buscar carta..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />

            <div className="rarity-filters">
              {['all', 'common', 'rare', 'epic', 'legendary', 'champion'].map(rarity => (
                <button
                  key={rarity}
                  className={`rarity-filter ${filterRarity === rarity ? 'active' : ''}`}
                  onClick={() => setFilterRarity(rarity)}
                  style={{
                    borderColor: rarity === 'all' ? '#667eea' : rarityColors[rarity],
                    background: filterRarity === rarity 
                      ? (rarity === 'all' ? '#667eea' : rarityColors[rarity]) 
                      : 'transparent'
                  }}
                >
                  {rarity === 'all' ? 'Todas' : rarity}
                </button>
              ))}
            </div>
          </div>

          <div className="cards-grid-library">
            {filteredCards.map(card => {
              const isSelected = selectedCards.find(c => c.id === card.id);
              return (
                <div
                  key={card.id}
                  className={`card-library ${isSelected ? 'selected' : ''} ${selectedCards.length >= 8 && !isSelected ? 'disabled' : ''}`}
                  onClick={() => handleCardClick(card)}
                  style={{ borderColor: rarityColors[card.rarity?.toLowerCase()] }}
                >
                  {isSelected && <div className="check-mark">✓</div>}
                  <img src={card.imageUrl} alt={card.name} />
                  <div className="card-elixir-lib">
                    <img src={elixirImage} alt="Elixir" />
                    <span>{card.elixirCost}</span>
                  </div>
                  <span className="card-name-lib">{card.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}
    </div>
  );
}

export default DeckBuilder;
