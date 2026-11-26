// Galactic Conquest — rules engine. Risiko italiano (Editrice Giochi) rules, sci-fi skin.
// Map graph = the standard 42-territory board; names and art are original.

export const CONTINENTS = {
  NA: { name: 'Federazione Boreale', bonus: 5, hue: '#4fc3f7' },
  SA: { name: 'Cintura di Keplero', bonus: 2, hue: '#ffb74d' },
  EU: { name: 'Nucleo Solare', bonus: 5, hue: '#b39ddb' },
  AF: { name: 'Deserti di Thar', bonus: 3, hue: '#e57373' },
  AS: { name: 'Impero di Andromeda', bonus: 7, hue: '#81c784' },
  OC: { name: 'Arcipelago di Oort', bonus: 2, hue: '#f06292' },
};

const KINDS = ['fante', 'cavaliere', 'cannone'];
export const TERRS = `alaska|Polaris Prime|NA|60|80
nwt|Nebula Artica|NA|170|70
greenland|Glaciem|NA|330|45
alberta|Stazione Alba|NA|150|135
ontario|Hub di Orione|NA|240|140
quebec|Porto Vega|NA|325|130
wus|Nova Ovest|NA|160|205
eus|Nova Est|NA|260|215
cam|Istmo Quasar|NA|195|280
venezuela|Venator|SA|265|330
peru|Pyrrha|SA|240|405
brazil|Brasyl IX|SA|335|390
argentina|Argentum|SA|275|490
iceland|Faro di Thule|EU|430|90
gb|Albion Orbitale|EU|420|165
scandinavia|Skandia|EU|510|80
neurope|Nordheim|EU|510|160
weurope|Anello di Gallia|EU|440|240
seurope|Meridia|EU|535|230
ukraine|Ukron|EU|600|130
nafrica|Dune di Sahar|AF|470|320
egypt|Kemet|AF|560|300
eafrica|Zanzar|AF|615|375
congo|Abisso Kongo|AF|540|405
safrica|Kapstad|AF|560|485
madagascar|Luna Madra|AF|655|470
ural|Uralis|AS|690|105
siberia|Vuoto Sibir|AS|765|70
yakutsk|Criovolt|AS|855|50
kamchatka|Porta Kamchat|AS|945|85
irkutsk|Forgia Irkut|AS|840|130
mongolia|Steppa Khan|AS|850|195
japan|Array Nippon|AS|945|210
afghanistan|Cresta Afgan|AS|680|195
china|Zhong Prime|AS|785|245
mideast|Nexus Levante|AS|630|270
india|Reattore Indus|AS|715|310
siam|Deriva Siam|AS|800|330
indonesia|Cintura Indra|OC|820|405
newguinea|Molo Papua|OC|915|385
waustralia|Westral|OC|850|485
eaustralia|Eastral|OC|945|470`
  .split('\n').map((l, i) => {
    const [id, name, c, x, y] = l.split('|');
    return { id, name, c, x: +x, y: +y, kind: KINDS[i % 3] };
  });
export const BY_ID = Object.fromEntries(TERRS.map(t => [t.id, t]));
const IDS = TERRS.map(t => t.id);

export const EDGES = `alaska-nwt alaska-alberta alaska-kamchatka nwt-alberta nwt-ontario nwt-greenland
greenland-ontario greenland-quebec greenland-iceland alberta-ontario alberta-wus ontario-wus ontario-eus
ontario-quebec quebec-eus wus-eus wus-cam eus-cam cam-venezuela venezuela-peru venezuela-brazil peru-brazil
peru-argentina brazil-argentina brazil-nafrica iceland-gb iceland-scandinavia gb-scandinavia gb-neurope
gb-weurope scandinavia-neurope scandinavia-ukraine neurope-ukraine neurope-seurope neurope-weurope
weurope-seurope weurope-nafrica seurope-ukraine seurope-mideast seurope-egypt seurope-nafrica ukraine-mideast
ukraine-afghanistan ukraine-ural nafrica-egypt nafrica-eafrica nafrica-congo egypt-mideast egypt-eafrica
eafrica-congo eafrica-safrica eafrica-madagascar eafrica-mideast congo-safrica safrica-madagascar ural-siberia
ural-china ural-afghanistan siberia-yakutsk siberia-irkutsk siberia-mongolia siberia-china yakutsk-kamchatka
yakutsk-irkutsk kamchatka-irkutsk kamchatka-mongolia kamchatka-japan irkutsk-mongolia mongolia-china
mongolia-japan afghanistan-china afghanistan-india afghanistan-mideast china-siam china-india mideast-india
india-siam siam-indonesia indonesia-newguinea indonesia-waustralia newguinea-waustralia newguinea-eaustralia
waustralia-eaustralia`.split(/\s+/).map(e => e.split('-'));
export const ADJ = Object.fromEntries(IDS.map(id => [id, []]));
for (const [a, b] of EDGES) { ADJ[a].push(b); ADJ[b].push(a); }

export const FACTIONS = [
  { name: 'Legione Cremisi', color: '#e53935' },
  { name: 'Flotta Cobalto', color: '#1e88e5' },
  { name: 'Sindacato Solare', color: '#fdd835' },
  { name: 'Collettivo Smeraldo', color: '#43a047' },
  { name: 'Ordine del Vuoto', color: '#37474f' },
  { name: 'Dominio Ametista', color: '#8e24aa' },
];
const INITIAL = { 3: 35, 4: 30, 5: 25, 6: 20 };

export const OBJECTIVES = [
  { type: 'terr', n: 24, min: 1 },
  { type: 'terr', n: 18, min: 2 },
  { type: 'cont', list: ['NA', 'AF'] },
  { type: 'cont', list: ['NA', 'OC'] },
  { type: 'cont', list: ['AS', 'SA'] },
  { type: 'cont', list: ['AS', 'AF'] },
  { type: 'cont', list: ['EU', 'SA'], extra: 1 },
  { type: 'cont', list: ['EU', 'OC'], extra: 1 },
  ...FACTIONS.map((_, color) => ({ type: 'kill', color })),
];

export function shuffle(a, rng = Math.random) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const log = (s, msg) => s.log.push(msg);
const name = (s, i) => s.players[i].name;
export const owned = (s, pi) => IDS.filter(id => s.owner[id] === pi);
export const ownsContinent = (s, pi, c) => TERRS.every(t => t.c !== c || s.owner[t.id] === pi);

// seats: [{name?, ai?, faction}] — 3 to 6 players
export function newGame(seats, rng = Math.random) {
  const n = seats.length;
  if (n < 3 || n > 6) throw new Error('Servono da 3 a 6 giocatori');
  const s = {
    players: seats.map((p, i) => {
      const color = p.faction ?? i;
      return { name: p.name || FACTIONS[color].name, color, ai: !!p.ai, cards: [], alive: true, killedBy: null, reserve: INITIAL[n] };
    }),
    owner: {}, armies: {}, cur: 0, phase: 'setup', placed: 0, toPlace: 0,
    conquered: false, pending: null, winner: null, log: [], turn: 0,
  };
  shuffle(IDS.slice(), rng).forEach((id, i) => { s.owner[id] = i % n; s.armies[id] = 1; s.players[i % n].reserve--; });
  s.deck = shuffle([...TERRS.map(t => ({ t: t.id, kind: t.kind })), { t: null, kind: 'jolly' }, { t: null, kind: 'jolly' }], rng);
  s.discard = [];
  const objs = shuffle(OBJECTIVES.slice(), rng);
  s.players.forEach((p, i) => { p.objective = objs[i]; });
  log(s, 'Schieramento iniziale: 3 armate a testa per giro.');
  return s;
}

export function reinforcements(s, pi) {
  let n = Math.floor(owned(s, pi).length / 3);
  for (const c in CONTINENTS) if (ownsContinent(s, pi, c)) n += CONTINENTS[c].bonus;
  return n;
}

function startTurn(s) {
  s.phase = 'reinforce'; s.conquered = false; s.turn++;
  s.toPlace = reinforcements(s, s.cur);
  log(s, `— Turno di ${name(s, s.cur)}: ${s.toPlace} armate di rinforzo.`);
}

function nextSetup(s) {
  s.placed = 0;
  const n = s.players.length;
  for (let k = 1; k <= n; k++) {
    const i = (s.cur + k) % n;
    if (s.players[i].reserve > 0) { s.cur = i; return; }
  }
  s.cur = 0; startTurn(s);
}

export function place(s, id, count = 1) {
  if (s.owner[id] !== s.cur) return false;
  if (s.phase === 'setup') {
    const p = s.players[s.cur];
    count = Math.min(count, p.reserve, 3 - s.placed);
    if (count <= 0) return false;
    s.armies[id] += count; p.reserve -= count; s.placed += count;
    if (s.placed >= 3 || p.reserve === 0) nextSetup(s);
    return true;
  }
  if (s.phase === 'reinforce') {
    count = Math.min(count, s.toPlace);
    if (count <= 0) return false;
    s.armies[id] += count; s.toPlace -= count;
    checkWin(s);
    return true;
  }
  return false;
}

// Risiko tris: 3 cannoni 4, 3 fanti 6, 3 cavalieri 8, uno per tipo 10, jolly + 2 uguali 12.
export function setValue(cards) {
  if (cards.length !== 3) return 0;
  const j = cards.filter(c => c.kind === 'jolly').length;
  const k = cards.filter(c => c.kind !== 'jolly').map(c => c.kind);
  if (j === 1) return k[0] === k[1] ? 12 : 0;
  if (j > 1) return 0;
  if (k[0] === k[1] && k[1] === k[2]) return { cannone: 4, fante: 6, cavaliere: 8 }[k[0]];
  return new Set(k).size === 3 ? 10 : 0;
}

export function bestSet(hand) {
  let best = null, bv = 0;
  for (let a = 0; a < hand.length; a++) for (let b = a + 1; b < hand.length; b++) for (let c = b + 1; c < hand.length; c++) {
    const v = setValue([hand[a], hand[b], hand[c]]);
    if (v > bv) { bv = v; best = [a, b, c]; }
  }
  return best;
}

export function trade(s, idx) {
  if (s.phase !== 'reinforce' || new Set(idx).size !== 3) return 0;
  const p = s.players[s.cur];
  const cards = idx.map(i => p.cards[i]);
  if (cards.some(c => !c)) return 0;
  let v = setValue(cards);
  if (!v) return 0;
  v += 2 * cards.filter(c => c.t && s.owner[c.t] === s.cur).length; // +2 per territorio raffigurato posseduto
  p.cards = p.cards.filter((_, i) => !idx.includes(i));
  s.discard.push(...cards);
  s.toPlace += v;
  log(s, `${p.name} gioca un tris: +${v} armate.`);
  return v;
}

export function beginAttack(s) {
  if (s.phase === 'reinforce' && s.toPlace === 0) s.phase = 'attack';
}

const roll = (k, rng) => Array.from({ length: k }, () => 1 + Math.floor(rng() * 6)).sort((x, y) => y - x);

// Attacker up to 3 dice (keeps 1 army home), defender up to 3 dice; ties go to the defender.
export function attack(s, from, to, dice = 3, rng = Math.random) {
  if (s.phase !== 'attack' || s.owner[from] !== s.cur || s.owner[to] === s.cur || !ADJ[from].includes(to) || s.armies[from] < 2) return null;
  const a = Math.max(1, Math.min(dice, 3, s.armies[from] - 1)), d = Math.min(3, s.armies[to]);
  const ad = roll(a, rng), dd = roll(d, rng);
  let al = 0, dl = 0;
  for (let i = 0; i < Math.min(a, d); i++) ad[i] > dd[i] ? dl++ : al++;
  s.armies[from] -= al; s.armies[to] -= dl;
  const def = s.owner[to];
  const r = { from, to, ad, dd, al, dl, conquered: false };
  log(s, `${BY_ID[from].name} → ${BY_ID[to].name}: [${ad}] vs [${dd}], perdite ${al}/${dl}.`);
  if (s.armies[to] === 0) {
    r.conquered = true; s.conquered = true; s.owner[to] = s.cur;
    // must move at least as many armies as dice rolled; the rest is optional
    const min = Math.min(a, s.armies[from] - 1);
    s.armies[to] = min; s.armies[from] -= min;
    log(s, `${name(s, s.cur)} conquista ${BY_ID[to].name}.`);
    if (!owned(s, def).length) {
      const dp = s.players[def];
      dp.alive = false; dp.killedBy = s.cur;
      s.players[s.cur].cards.push(...dp.cards); dp.cards = [];
      log(s, `☠ ${dp.name} è stato eliminato da ${name(s, s.cur)}.`);
    }
    if (s.armies[from] > 1) { s.phase = 'move'; s.pending = { from, to }; }
    checkWin(s);
  }
  return r;
}

export function moveAfterConquest(s, n) {
  if (s.phase !== 'move') return false;
  const { from, to } = s.pending;
  n = Math.max(0, Math.min(n, s.armies[from] - 1));
  s.armies[from] -= n; s.armies[to] += n;
  s.phase = 'attack'; s.pending = null;
  checkWin(s);
  return true;
}

export function endAttack(s) { if (s.phase === 'attack') s.phase = 'fortify'; }

// Spostamento strategico: one move between two adjacent own territories, then the turn ends.
export function fortify(s, from, to, n, rng = Math.random) {
  if (s.phase !== 'fortify' || s.owner[from] !== s.cur || s.owner[to] !== s.cur || !ADJ[from].includes(to)) return false;
  if (n < 1 || n > s.armies[from] - 1) return false;
  s.armies[from] -= n; s.armies[to] += n;
  checkWin(s);
  if (s.phase !== 'over') endTurn(s, rng);
  return true;
}

export function endTurn(s, rng = Math.random) {
  if (s.phase !== 'attack' && s.phase !== 'fortify') return false;
  if (s.conquered) {
    if (!s.deck.length) { s.deck = shuffle(s.discard, rng); s.discard = []; }
    const c = s.deck.pop();
    if (c) s.players[s.cur].cards.push(c);
  }
  const n = s.players.length;
  do s.cur = (s.cur + 1) % n; while (!s.players[s.cur].alive);
  startTurn(s);
  return true;
}

export function objectiveMet(s, pi) {
  const o = s.players[pi].objective;
  const terr = (n, min) => owned(s, pi).filter(id => s.armies[id] >= min).length >= n;
  if (o.type === 'terr') return terr(o.n, o.min);
  if (o.type === 'cont') {
    if (!o.list.every(c => ownsContinent(s, pi, c))) return false;
    const others = Object.keys(CONTINENTS).filter(c => !o.list.includes(c) && ownsContinent(s, pi, c));
    return others.length >= (o.extra || 0);
  }
  const target = s.players.find(p => p.color === o.color);
  if (target && target !== s.players[pi] && (target.alive || target.killedBy === pi)) return !target.alive;
  return terr(24, 1); // target missing, yourself, or killed by someone else
}

export function objectiveText(s, pi) {
  const o = s.players[pi].objective;
  if (o.type === 'terr') return `Conquista ${o.n} territori${o.min > 1 ? ` occupandoli con almeno ${o.min} armate ciascuno` : ''}.`;
  if (o.type === 'cont') return `Conquista ${o.list.map(c => CONTINENTS[c].name).join(' e ')}${o.extra ? ' più un terzo settore a scelta' : ''}.`;
  return `Distruggi le armate del ${FACTIONS[o.color].name}. Se non è in gioco, sei tu, o lo elimina un altro: conquista 24 territori.`;
}

function checkWin(s) {
  if (s.phase === 'over') return;
  const alive = s.players.filter(p => p.alive).length;
  if (alive === 1 || objectiveMet(s, s.cur)) {
    s.winner = s.cur; s.phase = 'over';
    log(s, `★ ${name(s, s.cur)} vince! Obiettivo: ${objectiveText(s, s.cur)}`);
  }
}

// ---- AI ----
// ponytail: greedy heuristic (stack on strongest border, attack with ≥2 advantage); ignores its objective.
// Upgrade path: weight targets by objective continents / kill target.
const enemyNbrs = (s, id) => ADJ[id].filter(n => s.owner[n] !== s.owner[id]);

function aiTarget(s) {
  const mine = owned(s, s.cur);
  const border = mine.filter(id => enemyNbrs(s, id).length);
  return (border.length ? border : mine).reduce((b, id) => (s.armies[id] > s.armies[b] ? id : b));
}

function aiAttackPick(s) {
  let best = null;
  for (const f of owned(s, s.cur)) {
    if (s.armies[f] < 3) continue;
    for (const t of enemyNbrs(s, f)) {
      const d = s.armies[f] - s.armies[t];
      if (d >= 2 && (!best || d > best.d)) best = { f, t, d };
    }
  }
  return best;
}

// One visible AI action per call, so the UI can pace and show it. Returns {type, ...} describing it.
export function aiStep(s, rng = Math.random) {
  const me = s.cur;
  switch (s.phase) {
    case 'setup': { const id = aiTarget(s); place(s, id, 3); return { type: 'place', id }; }
    case 'reinforce': {
      const set = bestSet(s.players[me].cards);
      if (set) return { type: 'trade', v: trade(s, set) };
      if (s.toPlace) { const id = aiTarget(s), n = s.toPlace; place(s, id, n); return { type: 'place', id, n }; }
      beginAttack(s); return { type: 'phase' };
    }
    case 'attack': {
      const b = aiAttackPick(s);
      if (!b) { endAttack(s); return { type: 'phase' }; }
      return { type: 'attack', ...attack(s, b.f, b.t, 3, rng) };
    }
    case 'move': {
      const { from, to } = s.pending, spare = s.armies[from] - 1;
      moveAfterConquest(s, enemyNbrs(s, from).length ? Math.floor(spare / 2) : spare);
      return { type: 'move', from, to };
    }
    case 'fortify': {
      for (const f of owned(s, me)) {
        if (s.armies[f] < 2 || enemyNbrs(s, f).length) continue;
        const t = ADJ[f].find(n => s.owner[n] === me && enemyNbrs(s, n).length);
        if (t) { fortify(s, f, t, s.armies[f] - 1, rng); return { type: 'fortify', from: f, to: t }; }
      }
      endTurn(s, rng); return { type: 'end' };
    }
  }
  return { type: 'none' };
}

export function aiTurn(s, rng = Math.random) {
  const me = s.cur, setup = s.phase === 'setup';
  for (let i = 0; i < 5000 && s.cur === me && s.phase !== 'over'; i++) {
    aiStep(s, rng);
    if (setup) return;
  }
}
