// Match state and trick resolution for Ember Ledger.
// A trick: you lead a card, the rival answers from a face-up hand, higher power
// deals the difference + 1. Repeating your previous suit chains the hit for x2,
// so every hand asks: spend the counter now, or save the suit to chain next?
import { buildDeck, cardPower, HAND_SIZE, MOON_COST, START_HP } from './cards.js';

export function newMatch(rng) {
  const deck = buildDeck(rng);
  const state = {
    deck,
    you: { hp: START_HP, hand: [], lastSuit: null, tricks: 0, biggestHit: 0, chains: 0 },
    rival: { hp: START_HP, hand: [], lastSuit: null, tricks: 0, biggestHit: 0, chains: 0 },
    trick: 1,
    phase: 'title',
    lastResult: null,
    log: [],
  };
  drawUp(state, state.you);
  drawUp(state, state.rival);
  return state;
}

export function drawUp(state, side) {
  while (side.hand.length < HAND_SIZE && state.deck.length > 0) {
    side.hand.push(state.deck.pop());
  }
}

// Pure outcome of one pairing, shared by the resolver, the rival brain and the
// forecast line, so what the HUD promises is exactly what the table pays.
export function trickOutcome(yourCard, rivalCard, yourLastSuit, rivalLastSuit) {
  const yourPower = cardPower(yourCard, rivalCard.suit);
  const rivalPower = cardPower(rivalCard, yourCard.suit);
  const yourChain = yourCard.suit === yourLastSuit;
  const rivalChain = rivalCard.suit === rivalLastSuit;
  let damageToRival = 0;
  let damageToYou = 0;
  let winner = 'clash';
  if (yourPower > rivalPower) {
    winner = 'you';
    damageToRival = (yourPower - rivalPower + 1) * (yourChain ? 2 : 1);
  } else if (rivalPower > yourPower) {
    winner = 'rival';
    damageToYou = (rivalPower - yourPower + 1) * (rivalChain ? 2 : 1);
  } else {
    damageToRival = 2;
    damageToYou = 2;
  }
  if (yourCard.suit === 'moon') damageToYou += MOON_COST;
  if (rivalCard.suit === 'moon') damageToRival += MOON_COST;
  return { yourPower, rivalPower, yourChain, rivalChain, damageToRival, damageToYou, winner };
}

export function playTrick(state, yourIndex, rivalIndex) {
  const yourCard = state.you.hand.splice(yourIndex, 1)[0];
  const rivalCard = state.rival.hand.splice(rivalIndex, 1)[0];
  const outcome = trickOutcome(yourCard, rivalCard, state.you.lastSuit, state.rival.lastSuit);
  state.rival.hp -= outcome.damageToRival;
  state.you.hp -= outcome.damageToYou;
  if (outcome.winner === 'you') state.you.tricks++;
  if (outcome.winner === 'rival') state.rival.tricks++;
  if (outcome.yourChain && outcome.winner === 'you') state.you.chains++;
  if (outcome.rivalChain && outcome.winner === 'rival') state.rival.chains++;
  state.you.biggestHit = Math.max(state.you.biggestHit, outcome.damageToRival);
  state.rival.biggestHit = Math.max(state.rival.biggestHit, outcome.damageToYou);
  state.you.lastSuit = yourCard.suit;
  state.rival.lastSuit = rivalCard.suit;
  state.lastResult = { yourCard, rivalCard, ...outcome, trick: state.trick };
  state.log.push(state.lastResult);
  state.trick++;
  drawUp(state, state.you);
  drawUp(state, state.rival);
  if (matchOver(state)) state.phase = state.you.hp > state.rival.hp ? 'won' : 'lost';
  return state.lastResult;
}

export function matchOver(state) {
  if (state.you.hp <= 0 || state.rival.hp <= 0) return true;
  return state.deck.length === 0 && (state.you.hand.length === 0 || state.rival.hand.length === 0);
}

// What a candidate card does against the rival's whole face-up hand: the priced
// decision the forecast line shows before you commit.
export function forecast(state, yourCard) {
  let wins = 0;
  let best = -Infinity;
  let worst = Infinity;
  for (const rivalCard of state.rival.hand) {
    const o = trickOutcome(yourCard, rivalCard, state.you.lastSuit, state.rival.lastSuit);
    if (o.winner === 'you') wins++;
    const swing = o.damageToRival - o.damageToYou;
    best = Math.max(best, swing);
    worst = Math.min(worst, swing);
  }
  return { wins, of: state.rival.hand.length, best, worst };
}
