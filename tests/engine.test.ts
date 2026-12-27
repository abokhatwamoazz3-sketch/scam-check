import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze } from '../src/engine/analyze.ts';
import { NORMAL, ORDER, SCAMS } from './samples.ts';

const rank = (l: string) => ORDER.indexOf(l as (typeof ORDER)[number]);

for (const s of SCAMS) {
  test(`scam is flagged: ${s.name}`, () => {
    const r = analyze(s.text);
    const ids = r.signs.map((x) => x.id);
    assert.ok(rank(r.level) >= rank(s.level), `expected at least ${s.level}, got ${r.level} (${ids.join(', ')})`);
    for (const id of s.expect ?? []) assert.ok(ids.includes(id), `missing sign "${id}"; found ${ids.join(', ')}`);
  });
}

for (const s of NORMAL) {
  test(`normal message is not flagged: ${s.name}`, () => {
    const r = analyze(s.text);
    const ids = r.signs.map((x) => `${x.id} (${x.evidence})`);
    assert.ok(rank(r.level) <= rank(s.level), `expected at most ${s.level}, got ${r.level}: ${ids.join('; ')}`);
  });
}

test('empty text gives no signs and still gives advice', () => {
  const r = analyze('   ');
  assert.equal(r.level, 'none');
  assert.equal(r.signs.length, 0);
  assert.ok(r.advice.length >= 1);
});

test('"no warning signs" never claims the message is safe', () => {
  const r = analyze('See you at 6');
  assert.ok(!/\bsafe\b/i.test(r.headline));
  assert.ok(r.advice.some((a) => a.includes('No check is perfect')));
});

test('signs come strongest first and carry the words that triggered them', () => {
  const r = analyze(SCAMS[0].text);
  for (let i = 1; i < r.signs.length; i++) assert.ok(r.signs[i - 1].weight >= r.signs[i].weight);
  const code = r.signs.find((s) => s.id === 'asks-for-code');
  assert.match(code?.evidence ?? '', /code/i);
});

test('a "never share your code" warning does not count as asking for a code', () => {
  const r = analyze('Do not share this code with anyone. Your code is 1234.');
  assert.ok(!r.signs.some((s) => s.id === 'asks-for-code'));
});

test('very long pastes are cut and still analysed quickly', () => {
  const big = 'hello there '.repeat(50000) + ' send me the code';
  const t = Date.now();
  const r = analyze(big);
  assert.ok(Date.now() - t < 2000);
  assert.equal(r.level, 'none'); // the request sits past the cut-off
});

test('the engine has no way to reach the network or storage', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const dir = new URL('../src/engine/', import.meta.url);
  for (const f of readdirSync(dir)) {
    const src = readFileSync(new URL(f, dir), 'utf8');
    assert.ok(!/\b(fetch|XMLHttpRequest|WebSocket|AsyncStorage|require\(|import\(['"]expo)/.test(src), `${f} must stay pure`);
  }
});

test('quotes from the message start and end on whole words', async () => {
  const { snippet } = await import('../src/engine/text.ts');
  const s = 'Dear customer, your PayPal account has been limited. Verify your account within 24 hours at http://x.top';
  const q = snippet(s, s.indexOf('Verify'), 6);
  assert.match(q, /^…(\S+ )*\S+ Verify/);
  const words = s.split(' ');
  for (const w of q.replace(/…/g, '').trim().split(' ')) assert.ok(words.includes(w), `"${w}" is cut`);
});
