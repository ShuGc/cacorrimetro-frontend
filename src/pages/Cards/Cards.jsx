import React, { useState, useEffect } from 'react';
import { getAllCards } from '../../services/api';
import elixirImage from '../../assets/elixir.png';
import './Cards.css';

function CardBrick({ card }) {
  const rarityColors = {
    common: '#b0b0b0',
    rare: '#ff9500',
    epic: '#9b59b6',
    legendary: '#f1c40f',
    champion: '#e74c3c'
  };

  return (
    <div className="card-brick" style={{ borderColor: rarityColors[card.rarity?.toLowerCase()] || '#ddd' }}>
      <div className="card-image-container">
        <img src={card.imageUrl} alt={card.name} className="card-image" />
        {card.maxEvolutionLevel > 0 && <div className="evolution-indicator">⚡ EVO</div>}
      </div>
      <div className="card-elixir-display">
        <img src={elixirImage} alt="Elixir" className="elixir-icon-small" />
        <span className="elixir-cost-text">{card.elixirCost}</span>
      </div>
      <h3 className="card-name">{card.name}</h3>
    </div>
  );
}

function Cards() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterRarity, setFilterRarity] = useState('all');
  const [sortBy, setSortBy] = useState('name');

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    try {
      setLoading(true);
      const data = await getAllCards();
      setCards(data);
      setError(null);
    } catch (err) {
      setError('Error al cargar las cartas: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredCards = cards.filter(card => {
    if (filterRarity === 'all') return true;
    return card.rarity?.toLowerCase() === filterRarity;
  });

  const sortedCards = [...filteredCards].sort((a, b) => {
    switch (sortBy) {
      case 'name': return a.name.localeCompare(b.name);
      case 'elixir': return a.elixirCost - b.elixirCost;
      case 'rarity':
        const rarityOrder = { common: 1, rare: 2, epic: 3, legendary: 4, champion: 5 };
        return (rarityOrder[a.rarity?.toLowerCase()] || 0) - (rarityOrder[b.rarity?.toLowerCase()] || 0);
      default: return 0;
    }
  });

  const rarityCount = cards.reduce((acc, card) => {
    const rarity = card.rarity?.toLowerCase() || 'unknown';
    acc[rarity] = (acc[rarity] || 0) + 1;
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Cargando cartas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>❌ Error</h2>
        <p>{error}</p>
        <button onClick={fetchCards} className="retry-button">Reintentar</button>
      </div>
    );
  }

  return (
    <div className="cards-page">
      <header className="app-header">
        <h1>⚔️ Clash Royale Cards</h1>
        <p className="subtitle">Explorador de {cards.length} cartas</p>
      </header>

      <div className="filters-container">
        <div className="filter-group">
          <label>Filtrar por rareza:</label>
          <div className="filter-buttons">
            <button className={filterRarity === 'all' ? 'active' : ''} onClick={() => setFilterRarity('all')}>
              Todas ({cards.length})
            </button>
            <button className={filterRarity === 'common' ? 'active common-btn' : 'common-btn'} onClick={() => setFilterRarity('common')}>
              Común ({rarityCount.common || 0})
            </button>
            <button className={filterRarity === 'rare' ? 'active rare-btn' : 'rare-btn'} onClick={() => setFilterRarity('rare')}>
              Rara ({rarityCount.rare || 0})
            </button>
            <button className={filterRarity === 'epic' ? 'active epic-btn' : 'epic-btn'} onClick={() => setFilterRarity('epic')}>
              Épica ({rarityCount.epic || 0})
            </button>
            <button className={filterRarity === 'legendary' ? 'active legendary-btn' : 'legendary-btn'} onClick={() => setFilterRarity('legendary')}>
              Legendaria ({rarityCount.legendary || 0})
            </button>
            {rarityCount.champion > 0 && (
              <button className={filterRarity === 'champion' ? 'active champion-btn' : 'champion-btn'} onClick={() => setFilterRarity('champion')}>
                Campeón ({rarityCount.champion})
              </button>
            )}
          </div>
        </div>
        <div className="filter-group">
          <label>Ordenar por:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="name">Nombre</option>
            <option value="elixir">Costo de elixir</option>
            <option value="rarity">Rareza</option>
          </select>
        </div>
      </div>

      <div className="cards-grid">
        {sortedCards.map((card) => <CardBrick key={card.id} card={card} />)}
      </div>

      {sortedCards.length === 0 && <div className="no-results"><p>No se encontraron cartas con estos filtros</p></div>}
    </div>
  );
}

export default Cards;
