// Ember Ledger entry point: input, trick flow and the staged screenshot scenes.
// ?shot=table|title|win|loss&seed=N renders a deterministic mid-match table so
// screenshots/ are real renders of this exact code, never mock-ups.
import { makeRng, describeCard } from './cards.js';
import { newMatch, playTrick, forecast } from './state.js';
import { chooseRivalCard } from './ai.js';
import { renderTable, renderTitle, renderEnd } from './render.js';
import * as sfx from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
let state = newMatch(makeRng(seed));
let selected = -1;
let busy = false;
let banner = '';
let forecastText = '';

function forecastLine(index) {
  const card = state.you.hand[index];
  if (!card) return '';
  const f = forecast(state, card);
  const chain = card.suit === state.you.lastSuit ? ' · CHAIN x2 armed' : '';
  return `${describeCard(card)} beats ${f.wins} of her ${f.of} answers · best swing +${f.best} HP · worst ${f.worst} HP${chain}`;
}

function draw(extra = {}) {
  if (state.phase === 'title') return renderTitle(app, startMatch);
  if (state.phase === 'won' || state.phase === 'lost') return renderEnd(app, state, restart);
  renderTable(app, state, {
    selected,
    banner,
    forecast: forecastText,
    onPick: pick,
    onHover: (i) => { forecastText = forecastLine(i); draw(); },
    ...extra,
  });
}

function startMatch() {
  state.phase = 'playing';
  banner = 'Your lead. Her hand is face-up — pick the card she cannot answer cheaply.';
  sfx.playSnap();
  draw();
}

function restart() {
  state = newMatch(makeRng((Math.random() * 1e9) | 0));
  selected = -1;
  banner = '';
  forecastText = '';
  startMatch();
}

function pick(index) {
  if (busy || state.phase !== 'playing') return;
  if (selected !== index) {
    selected = index;
    forecastText = forecastLine(index);
    sfx.playSnap();
    draw();
    return;
  }
  commit(index);
}

function commit(index) {
  busy = true;
  const yourCard = state.you.hand[index];
  const rivalIndex = chooseRivalCard(state, yourCard);
  const result = playTrick(state, index, rivalIndex);
  selected = -1;
  forecastText = '';
  if (result.winner === 'you') {
    banner = `🔥 Trick ${result.trick}: ${describeCard(result.yourCard)} burns ${describeCard(result.rivalCard)} — Vex takes ${result.damageToRival} damage${result.yourChain ? ' (CHAIN x2!)' : ''}`;
    if (result.yourChain) sfx.playChain(); else sfx.playThud();
  } else if (result.winner === 'rival') {
    banner = `🦉 Trick ${result.trick}: Vex answers ${describeCard(result.rivalCard)} — you take ${result.damageToYou} damage${result.rivalChain ? ' (her CHAIN x2!)' : ''}`;
    sfx.playThud();
  } else {
    banner = `⚔️ Trick ${result.trick}: power clash ${result.yourPower}–${result.rivalPower} — both burn 2 HP`;
    sfx.playMoon();
  }
  if (yourCard.suit === 'moon' || result.rivalCard.suit === 'moon') sfx.playMoon();
  draw({ slam: true, shake: result.damageToYou >= 6 || result.damageToRival >= 6 });
  setTimeout(() => {
    busy = false;
    if (state.phase === 'won') sfx.playWin();
    if (state.phase === 'lost') sfx.playLose();
    draw();
  }, 900);
}

document.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '5') pick(Number(e.key) - 1);
  else if (e.key === 'Enter' && state.phase === 'title') startMatch();
  else if (e.key === 'Enter' && selected >= 0) pick(selected);
  else if (e.key === 'r' || e.key === 'R') restart();
});

// Deterministic staged scenes for screenshots/: play real tricks with a simple
// policy until the table tells the whole story in one frame.
function stageTable() {
  state.phase = 'playing';
  const policy = () => {
    let best = 0;
    let bestSwing = -Infinity;
    state.you.hand.forEach((card, i) => {
      const f = forecast(state, card);
      const swing = f.best + f.wins;
      if (swing > bestSwing) { bestSwing = swing; best = i; }
    });
    return best;
  };
  for (let t = 0; t < 6 && state.phase === 'playing'; t++) {
    const i = policy();
    playTrick(state, i, chooseRivalCard(state, state.you.hand[i]));
  }
  if (state.phase !== 'playing') state.phase = 'playing';
  const r = state.lastResult;
  banner = `🔥 Trick ${r.trick}: ${describeCard(r.yourCard)} vs ${describeCard(r.rivalCard)} — power ${r.yourPower}–${r.rivalPower}`;
  selected = 0;
  forecastText = forecastLine(0);
}

const shot = params.get('shot');
if (shot === 'title') {
  draw();
} else if (shot === 'table') {
  stageTable();
  draw();
} else if (shot === 'win' || shot === 'loss') {
  stageTable();
  if (shot === 'win') { state.rival.hp = 0; state.you.hp = Math.max(state.you.hp, 9); state.phase = 'won'; }
  else { state.you.hp = 0; state.rival.hp = Math.max(state.rival.hp, 11); state.phase = 'lost'; }
  draw();
} else {
  draw();
}
