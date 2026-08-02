import React, { useState } from 'react';
import { generateMostCowardDeck } from '../../services/api';
import './CowardGenerator.css';

function CowardGenerator() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await generateMostCowardDeck();
      setResult(data);
    } catch (err) {
      setError('Error al generar el mazo cobarde: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getCowardColor = (score) => {
    if (score >= 9) return '#ff0000';
    if (score >= 7) return '#ff6600';
    if (score >= 5) return '#ffcc00';
    if (score >= 3) return '#66cc66';
    return '#00cccc';
  };

  const handleShare = () => {
    if (!result) return;
    const text = `🐀 MAZO MÁS COBARDE POSIBLE\n\n` +
      `${result.emoji} ${result.percentage}% COBARDÍA\n` +
      `"${result.title}"\n\n` +
      `Cartas: ${result.cards.map(c => c.name).join(', ')}\n\n` +
      `${result.roastMessage}\n\n` +
      (result.comboBonus.length > 0 ? `Combos: ${result.comboBonus.length} detectados\n` : '') +
      `#Cacorrímetro #ClashRoyale`;
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="coward-gen">
      <div className="coward-gen-header">
        <h1>💀 GENERADOR DE MAZO COBARDE</h1>
        <p>Genera automáticamente el mazo más cobarde, tóxico y odiado posible</p>
      </div>

      {!result && !loading && (
        <div className="coward-gen-cta">
          <div className="cta-icon">🐀</div>
          <h2>¿Listo para ver la peor creación de la humanidad?</h2>
          <p>Este algoritmo selecciona las 8 cartas más odiadas por la comunidad y maximiza los combos de cobardía.</p>
          <button className="generate-coward-btn" onClick={handleGenerate}>
            💀 GENERAR EL MAZO MÁS COBARDE
          </button>
        </div>
      )}

      {loading && (
        <div className="coward-gen-loading">
          <div className="loading-spinner"></div>
          <p>Invocando las fuerzas del midladder...</p>
        </div>
      )}

      {error && <div className="coward-gen-error">{error}</div>}

      {result && (
        <div className="coward-gen-result">
          <div className="coward-gen-hero">
            <div className="gen-emoji">{result.emoji}</div>
            <div className="gen-percentage">{result.percentage}%</div>
            <div className="gen-title">{result.title}</div>
            <p className="gen-roast">{result.roastMessage}</p>
          </div>

          {result.comboBonus.length > 0 && (
            <div className="coward-gen-combos">
              <h3>🚨 COMBOS ACTIVOS</h3>
              {result.comboBonus.map((combo, i) => (
                <div key={i} className="gen-combo-item">⚠️ {combo}</div>
              ))}
            </div>
          )}

          <div className="coward-gen-cards">
            <h3>Las 8 cartas del infierno:</h3>
            <div className="gen-cards-grid">
              {result.cards.map((card) => (
                <div key={card.id} className="gen-card" style={{ borderColor: getCowardColor(card.cowardScore) }}>
                  <div className="gen-card-score" style={{ background: getCowardColor(card.cowardScore) }}>
                    {card.cowardScore}/10
                  </div>
                  <img src={card.imageUrl} alt={card.name} />
                  <h4>{card.name}</h4>
                  <p className="gen-card-roast">{card.roast}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="coward-gen-actions">
            <button className="gen-share-btn" onClick={handleShare}>📋 Compartir este crimen</button>
            <button className="gen-again-btn" onClick={handleGenerate}>🔄 Generar otro</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CowardGenerator;
