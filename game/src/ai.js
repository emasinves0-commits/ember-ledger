// Vex, the rival ledger-keeper. Her hand is face-up, so her choices must be
// readable: she answers the card you led with the cheapest card that wins the
// trick, dumps her lowest card when she cannot win, and only spends a Moon
// when it kills or when she is far behind. You can bait her counters out.
import { trickOutcome } from './state.js';

export function chooseRivalCard(state, yourCard) {
  const scored = state.rival.hand.map((card, index) => {
    const o = trickOutcome(yourCard, card, state.you.lastSuit, state.rival.lastSuit);
    return { card, index, outcome: o, swing: o.damageToYou - o.damageToRival };
  });

  const lethal = scored.filter((s) => s.outcome.damageToYou >= state.you.hp);
  if (lethal.length > 0) return cheapest(lethal).index;

  const winning = scored.filter((s) => s.outcome.winner === 'rival' && s.card.suit !== 'moon');
  if (winning.length > 0) {
    // Prefer a chained win (x2), otherwise the cheapest winning card, keeping
    // her high cards and Moons for the tricks that matter.
    const chained = winning.filter((s) => s.outcome.rivalChain);
    return cheapest(chained.length > 0 ? chained : winning).index;
  }

  const desperate = state.rival.hp <= 8 || state.rival.hp + 10 <= state.you.hp;
  const moonWin = scored.filter((s) => s.outcome.winner === 'rival' && s.card.suit === 'moon');
  if (desperate && moonWin.length > 0) return cheapest(moonWin).index;

  // Cannot win: shed the card whose loss costs the least HP and keeps a chain
  // suit alive for next trick.
  const shed = scored
    .filter((s) => s.card.suit !== 'moon')
    .sort((a, b) => (b.swing - a.swing) || (a.card.value - b.card.value));
  if (shed.length > 0) return shed[0].index;
  return cheapest(scored).index;
}

function cheapest(list) {
  return [...list].sort((a, b) => a.card.value - b.card.value)[0];
}
