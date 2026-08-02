import React from 'react';
import './Navbar.css';

const NAV_ITEMS = [
  { id: 'coward-meter', label: '🐀 Cacorrímetro' },
  { id: 'roast-friend', label: '🎯 Roastear' },
  { id: 'duel', label: '⚔️ Duelo' },
  { id: 'coward-generator', label: '💀 Mazo Cobarde' },
  { id: 'player-profile', label: '👤 Perfil' },
  { id: 'deck-generator', label: '🎲 Generador' },
  { id: 'deck-builder', label: '🎨 Constructor' },
  { id: 'cards', label: '🃏 Cartas' },
  { id: 'history', label: '📜 Historial' },
];

function Navbar({ currentView, onViewChange }) {
  return (
    <nav className="main-nav">
      <div className="nav-container">
        <h1 className="nav-logo">🐀 Cacorrímetro</h1>
        <div className="nav-links">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`nav-link ${currentView === item.id ? 'active' : ''}`}
              onClick={() => onViewChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
