// The four suits of the Ember Ledger deck: colour, shape and the cycle that beats what.
// Ember burns Thorn, Thorn drinks Tide, Tide drowns Ember. Moon beats every suit
// but playing one costs its owner 2 HP, so it is a priced trump, never a free one.
export const SUITS = {
  ember: { name: 'EMBER', glyph: '▲', beats: 'thorn', color: '#c0392b' },
  thorn: { name: 'THORN', glyph: '✦', beats: 'tide', color: '#1e8449' },
  tide: { name: 'TIDE', glyph: '●', beats: 'ember', color: '#2471a3' },
  moon: { name: 'MOON', glyph: '☾', beats: 'all', color: '#6c3483' },
};

export const MOON_COST = 2;
export const SUIT_BONUS = 3;
export const START_HP = 24;
export const HAND_SIZE = 5;

// A small seeded generator so screenshot scenes and replays are reproducible.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// 40 cards: every suit carries values 1..10, so a low card with the right suit
// (value + 3) can still fell a careless high card.
export function buildDeck(rng) {
  const deck = [];
  for (const suit of Object.keys(SUITS)) {
    for (let value = 1; value <= 10; value++) deck.push({ suit, value });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function suitBonus(attackerSuit, defenderSuit) {
  if (attackerSuit === defenderSuit) return 0;
  if (attackerSuit === 'moon') return SUIT_BONUS;
  if (defenderSuit === 'moon') return 0;
  return SUITS[attackerSuit].beats === defenderSuit ? SUIT_BONUS : 0;
}

export function cardPower(card, againstSuit) {
  return card.value + suitBonus(card.suit, againstSuit);
}

export function describeCard(card) {
  return `${SUITS[card.suit].glyph}${card.value} ${SUITS[card.suit].name}`;
}
