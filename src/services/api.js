import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

// === CARDS ===
export const getAllCards = () => api.get('/cards').then(res => res.data);

// === DECKS ===
export const generateRandomDeck = () => api.get('/decks/random').then(res => res.data);

export const generateBalancedDeck = () => api.get('/decks/balanced').then(res => res.data);

export const createCustomDeck = (cardIds, deckName) =>
  api.post('/decks/custom', { cardIds, deckName }).then(res => res.data);

// === COWARD RATING ===
export const getCowardRating = (cardIds) =>
  api.post('/decks/coward-rating', { cardIds, deckName: 'Coward Check' }).then(res => res.data);

export const generateMostCowardDeck = () => api.get('/decks/most-coward').then(res => res.data);

// === ROAST ===
export const roastPlayer = (playerTag) => {
  const cleanTag = playerTag.replace('#', '');
  return api.get(`/roast/player/${cleanTag}`).then(res => res.data);
};

export const roastBattleLog = (playerTag) => {
  const cleanTag = playerTag.replace('#', '');
  return api.get(`/roast/player/${cleanTag}/battles`).then(res => res.data);
};

// === DUEL ===
export const duelPlayers = (tag1, tag2) => {
  const clean1 = tag1.replace('#', '');
  const clean2 = tag2.replace('#', '');
  return api.get(`/roast/duel/${clean1}/${clean2}`).then(res => res.data);
};

export default api;
