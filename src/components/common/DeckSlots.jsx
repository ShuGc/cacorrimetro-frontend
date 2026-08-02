import React from 'react';
import elixirImage from '../../assets/elixir.png';
import './DeckSlots.css';

const RARITY_COLORS = {
  common: '#71797E',
  rare: '#FF9500',
  epic: '#A349A4',
  legendary: '#FFD700',
  champion: '#FF4757'
};

function DeckSlots({ selectedCards, onCardRemove, maxCards = 8 }) {
  return (
    <div className="deck-slots">
      {[...Array(maxCards)].map((_, index) => {
        const card = selectedCards[index];
        return (
          <div
            key={index}
            className={`deck-slot ${card ? 'filled' : 'empty'}`}
            onClick={() => card && onCardRemove(card)}
            style={{ borderColor: card ? RARITY_COLORS[card.rarity?.toLowerCase()] : '#333' }}
          >
            {card ? (
              <>
                <img src={card.imageUrl} alt={card.name} />
                <div className="deck-slot-elixir">
                  <img src={elixirImage} alt="Elixir" />
                  <span>{card.elixirCost}</span>
                </div>
                <span className="deck-slot-name">{card.name}</span>
                <div className="deck-slot-remove">✕</div>
              </>
            ) : (
              <span className="deck-slot-number">?</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default DeckSlots;
