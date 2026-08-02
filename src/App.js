import React, { useState } from 'react';
import Navbar from './components/layout/Navbar';
import Cards from './pages/Cards/Cards';
import DeckGenerator from './pages/DeckGenerator/DeckGenerator';
import DeckBuilder from './pages/DeckBuilder/DeckBuilder';
import CowardMeter from './pages/CowardMeter/CowardMeter';
import RoastFriend from './pages/RoastFriend/RoastFriend';
import CowardGenerator from './pages/CowardGenerator/CowardGenerator';
import Duel from './pages/Duel/Duel';
import PlayerProfile from './pages/PlayerProfile/PlayerProfile';
import History from './pages/History/History';
import './styles/global.css';

function App() {
  const [currentView, setCurrentView] = useState('coward-meter');

  const renderPage = () => {
    switch (currentView) {
      case 'cards':
        return <Cards />;
      case 'deck-generator':
        return <DeckGenerator />;
      case 'deck-builder':
        return <DeckBuilder />;
      case 'coward-meter':
        return <CowardMeter />;
      case 'roast-friend':
        return <RoastFriend />;
      case 'coward-generator':
        return <CowardGenerator />;
      case 'duel':
        return <Duel />;
      case 'player-profile':
        return <PlayerProfile />;
      case 'history':
        return <History />;
      default:
        return <CowardMeter />;
    }
  };

  return (
    <div className="app">
      <Navbar currentView={currentView} onViewChange={setCurrentView} />
      <main>{renderPage()}</main>
    </div>
  );
}

export default App;
