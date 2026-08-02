import React, { useState, useEffect } from 'react';
import { getAllCards } from '../../services/api';
import elixirImage from '../../assets/elixir.png';
import './CardSelector.css';

const RARITY_COLORS = {
  common: '#71797E',
  rare: '#FF9500',
  epic: '#A349A4',
  legendary: '#FFD700',
  champion: '#FF4757'
};

function CardSelector({ selectedCards, onCardClick, maxCards = 8 }) {
  const [allCards, setAllCards] = useState([]);
  const [loading, setLoading] = useState(false);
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
      console.error('Error fetching cards:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCards = allCards.filter(card => {
    const matchesSearch = card.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRarity = filterRarity === 'all' || card.rarity?.toLowerCase() === filterRarity;
    return matchesSearch && matchesRarity;
  });

  if (loading) {
    return <div className="card-selector-loading">Cargando cartas...</div>;
  }

  return (
    <div className="card-selector">
      <div className="card-selector-filters">
        <input
          type="text"
          placeholder="🔍 Buscar carta..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="card-selector-search"
        />
        <div className="card-selector-rarity-filters">
          {['all', 'common', 'rare', 'epic', 'legendary', 'champion'].map(rarity => (
            <button
              key={rarity}
              className={`card-selector-rarity-btn ${filterRarity === rarity ? 'active' : ''}`}
              onClick={() => setFilterRarity(rarity)}
              style={{
                borderColor: rarity === 'all' ? '#ff4444' : RARITY_COLORS[rarity],
                background: filterRarity === rarity
                  ? (rarity === 'all' ? '#ff4444' : RARITY_COLORS[rarity])
                  : 'transparent'
              }}
            >
              {rarity === 'all' ? 'Todas' : rarity}
            </button>
          ))}
        </div>
      </div>

      <div className="card-selector-grid">
        {filteredCards.map(card => {
          const isSelected = selectedCards.find(c => c.id === card.id);
          return (
            <div
              key={card.id}
              className={`card-selector-item ${isSelected ? 'selected' : ''} ${selectedCards.length >= maxCards && !isSelected ? 'disabled' : ''}`}
              onClick={() => onCardClick(card)}
              style={{ borderColor: RARITY_COLORS[card.rarity?.toLowerCase()] }}
            >
              {isSelected && <div className="card-selector-check">✓</div>}
              <img src={card.imageUrl} alt={card.name} />
              <div className="card-selector-elixir">
                <img src={elixirImage} alt="Elixir" />
                <span>{card.elixirCost}</span>
              </div>
              <span className="card-selector-name">{card.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CardSelector;
