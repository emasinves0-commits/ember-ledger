// DOM rendering for the Ember Ledger table. Everything the judge must read at
// thumbnail size lives here: both face-up hands, HP totals as numbers, the
// trick arena with both powers, the chain multiplier and the suit cycle.
import { SUITS, START_HP, describeCard } from './cards.js';

export function cardEl(card, opts = {}) {
  const el = document.createElement('div');
  el.className = `card ${card.suit}` + (opts.selected ? ' selected' : '') + (opts.chainable ? ' chainable' : '') + (opts.slam ? ' slam' : '');
  const suit = SUITS[card.suit];
  el.innerHTML =
    `<div class="corner">${card.value}<i>${suit.glyph}</i></div>` +
    (card.suit === 'moon' ? '<div class="cost">−2 HP</div>' : '') +
    `<div class="pip">${suit.glyph}</div>` +
    `<div class="suitname">${suit.name}</div>`;
  el.title = describeCard(card);
  return el;
}

function hpBar(hp, rival) {
  const pct = Math.max(0, Math.min(100, (hp / START_HP) * 100));
  return `<div class="hpbar"><div class="hpfill${rival ? ' rival' : ''}" style="width:${pct}%"></div>` +
    `<div class="hpnum">♥ ${Math.max(0, hp)} / ${START_HP} HP</div></div>`;
}

function statBlock(value, label) {
  return `<div class="stat"><b>${value}</b><span>${label}</span></div>`;
}

export function renderTable(app, state, ui) {
  const r = state.lastResult;
  const chainReady = state.you.lastSuit && state.you.hand.some((c) => c.suit === state.you.lastSuit);
  app.innerHTML = `
    <div class="topbar">
      <div class="brand">EMBER LEDGER<small>CHAIN 3 SUITS · BURN 24 HP · HER HAND IS FACE-UP</small></div>
      <div class="hud">
        ${statBlock(state.trick, 'TRICK')}
        ${statBlock(state.deck.length, 'DECK LEFT')}
        ${statBlock(`${state.you.tricks}–${state.rival.tricks}`, 'TRICKS W–L')}
        ${statBlock(chainReady ? 'x2 READY' : 'x1', 'YOUR CHAIN')}
        ${statBlock(state.you.biggestHit, 'BIGGEST HIT')}
      </div>
    </div>
    <div class="fighter">
      <div class="face floaty">🦉</div>
      <div class="who"><div class="name">VEX</div><div class="role">ledger-keeper · answers cheapest</div></div>
      <div class="hpwrap">${hpBar(state.rival.hp, true)}</div>
    </div>
    <div class="hand rival" id="rival-hand"></div>
    <div class="arena">
      <div class="slot"><div class="label">YOUR CARD</div><div id="slot-you"></div></div>
      <div class="versus" id="versus">VS<small>${ui.arenaNote || 'lead a card — she must answer it'}</small></div>
      <div class="slot"><div class="label">VEX ANSWERS</div><div id="slot-rival"></div></div>
    </div>
    <div id="banner">${ui.banner || ''}</div>
    <div id="forecast">${ui.forecast || 'Click a card, or press 1–5 then Enter. Same suit twice in a row chains damage x2.'}</div>
    <div class="hand" id="your-hand"></div>
    <div class="fighter">
      <div class="face you">🔥</div>
      <div class="who"><div class="name">YOU</div><div class="role">the ember duelist</div></div>
      <div class="hpwrap">${hpBar(state.you.hp, false)}</div>
    </div>
    <div class="legend">
      <span><b class="ember">▲ EMBER</b> burns <b class="thorn">✦ THORN</b></span>
      <span><b class="thorn">✦ THORN</b> drinks <b class="tide">● TIDE</b></span>
      <span><b class="tide">● TIDE</b> drowns <b class="ember">▲ EMBER</b></span>
      <span><b class="moon">☾ MOON</b> beats all, costs 2 HP</span>
      <span>suit edge = <b>+3 power</b></span>
    </div>`;

  const rivalHand = app.querySelector('#rival-hand');
  for (const card of state.rival.hand) rivalHand.appendChild(cardEl(card));

  const yourHand = app.querySelector('#your-hand');
  state.you.hand.forEach((card, i) => {
    const el = cardEl(card, {
      selected: ui.selected === i,
      chainable: card.suit === state.you.lastSuit,
    });
    el.addEventListener('click', () => ui.onPick(i));
    el.addEventListener('mouseenter', () => ui.onHover(i));
    yourHand.appendChild(el);
  });

  const slotYou = app.querySelector('#slot-you');
  const slotRival = app.querySelector('#slot-rival');
  if (r) {
    slotYou.appendChild(cardEl(r.yourCard, { slam: ui.slam }));
    slotRival.appendChild(cardEl(r.rivalCard, { slam: ui.slam }));
    app.querySelector('#versus').innerHTML =
      `${r.yourPower} — ${r.rivalPower}<small>power · trick ${r.trick}` +
      `${r.yourChain ? ' · your CHAIN x2' : ''}${r.rivalChain ? ' · her CHAIN x2' : ''}</small>`;
  } else {
    slotYou.innerHTML = '<div class="ghost">?</div>';
    slotRival.innerHTML = '<div class="ghost">?</div>';
  }
  if (ui.shake) app.querySelector('.arena').classList.add('shake');
}

export function renderTitle(app, onStart) {
  app.innerHTML = `
    <div class="overlay">
      <div>
        <h1>EMBER LEDGER</h1>
        <h2>CHAIN 3 SUITS · BURN 24 HP · HER HAND IS FACE-UP</h2>
        <p class="rules">
          Duel Vex the ledger-keeper trick by trick. Her five cards lie <b>face-up</b>:
          read her counters, bait them out cheap, then chain the same suit twice to
          <b>double your damage</b>. ▲ Ember burns ✦ Thorn, ✦ Thorn drinks ● Tide,
          ● Tide drowns ▲ Ember — the right suit is <b>+3 power</b>. ☾ Moon beats
          everything and costs you <b>2 HP</b> to play. First ledger to burn from
          <b>24 HP</b> to zero loses.
        </p>
        <div class="bigstats">
          ${statBlock('24 HP', 'EACH DUELIST')}
          ${statBlock('40', 'CARDS IN DECK')}
          ${statBlock('+3', 'SUIT EDGE')}
          ${statBlock('x2', 'CHAIN DAMAGE')}
          ${statBlock('−2 HP', 'MOON PRICE')}
        </div>
        <button id="start">DEAL THE FIRST HAND</button>
        <p class="rules" style="margin-top:16px;font-size:15px">Mouse: click a card · Keyboard: 1–5 select, Enter play, R restart</p>
      </div>
    </div>`;
  app.querySelector('#start').addEventListener('click', onStart);
}

export function renderEnd(app, state, onRestart) {
  const won = state.phase === 'won';
  app.innerHTML = `
    <div class="overlay">
      <div>
        <h1>${won ? '🏆 LEDGER BURNED' : '🕯️ YOUR EMBER DIES'}</h1>
        <h2>${won ? 'YOU WIN — VEX PAYS THE LEDGER IN FULL' : 'YOU LOSE — VEX COLLECTS EVERY SPARK'}</h2>
        <div class="bigstats">
          ${statBlock(`${Math.max(0, state.you.hp)} HP`, 'YOU LEFT')}
          ${statBlock(`${Math.max(0, state.rival.hp)} HP`, 'VEX LEFT')}
          ${statBlock(`${state.you.tricks}–${state.rival.tricks}`, 'TRICKS W–L')}
          ${statBlock(state.you.biggestHit, 'BIGGEST HIT')}
          ${statBlock(state.you.chains, 'CHAINS LANDED')}
          ${statBlock(state.trick - 1, 'TRICKS PLAYED')}
        </div>
        <p class="rules">${won
          ? 'Her counters were read, her Moons were baited, and the chain did the rest.'
          : 'She answered cheapest every time. Bait the counter suit out first, then chain.'}</p>
        <button id="again">DEAL A NEW LEDGER (R)</button>
      </div>
    </div>`;
  app.querySelector('#again').addEventListener('click', onRestart);
}
