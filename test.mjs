// node test.mjs
import assert from 'node:assert/strict';
import * as R from './rules.js';

// board = standard 42 territories / 83 borders / 6 continents (9,4,7,6,12,4)
assert.equal(R.TERRS.length, 42);
assert.equal(R.EDGES.length, 83);
for (const [a, b] of R.EDGES) assert.ok(R.BY_ID[a] && R.BY_ID[b], `${a}-${b}`);
const size = c => R.TERRS.filter(t => t.c === c).length;
assert.deepEqual(['NA', 'SA', 'EU', 'AF', 'AS', 'OC'].map(size), [9, 4, 7, 6, 12, 4]);

// card sets
const C = (...k) => k.map(kind => ({ kind }));
assert.equal(R.setValue(C('cannone', 'cannone', 'cannone')), 4);
assert.equal(R.setValue(C('fante', 'fante', 'fante')), 6);
assert.equal(R.setValue(C('cavaliere', 'cavaliere', 'cavaliere')), 8);
assert.equal(R.setValue(C('fante', 'cavaliere', 'cannone')), 10);
assert.equal(R.setValue(C('jolly', 'fante', 'fante')), 12);
assert.equal(R.setValue(C('jolly', 'fante', 'cannone')), 0);
assert.equal(R.setValue(C('fante', 'fante', 'cannone')), 0);

// seeded rng
const rngOf = seed => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

// combat: ties go to the defender, defender rolls 3
const s = R.newGame([{}, {}, {}], rngOf(1));
assert.equal(s.players[0].reserve, 35 - 14);
s.phase = 'attack'; s.cur = 0;
s.owner.alaska = 0; s.armies.alaska = 10; s.owner.kamchatka = 1; s.armies.kamchatka = 5;
const six = () => 5 / 6; // every die = 6
const r = R.attack(s, 'alaska', 'kamchatka', 3, six);
assert.deepEqual([r.ad.length, r.dd.length, r.al, r.dl], [3, 3, 3, 0]);

// reinforcements: floor(territories/3) + continent bonus
const t = R.newGame([{}, {}, {}], rngOf(2));
for (const x of R.TERRS) t.owner[x.id] = x.c === 'OC' || x.id === 'alaska' ? 0 : 1;
assert.equal(R.reinforcements(t, 0), 1 + 2);

// full AI-only games finish with a winner and a consistent board
for (const seed of [1, 2, 3, 4, 5]) {
  const rng = rngOf(seed);
  const g = R.newGame(Array.from({ length: 3 + (seed % 4) }, () => ({ ai: 1 })), rng);
  for (let i = 0; i < 20000 && g.phase !== 'over'; i++) {
    R.aiTurn(g, rng);
    for (const x of R.TERRS) assert.ok(g.armies[x.id] >= 1, `${x.id} empty`);
  }
  assert.equal(g.phase, 'over', `seed ${seed} stalled`);
  assert.ok(R.objectiveMet(g, g.winner) || g.players.filter(p => p.alive).length === 1);
}
console.log('ok');
