import test from 'node:test';
import assert from 'node:assert/strict';
import { editDistance, extractLinks, hostOf, impersonatedBrand, inspectLink, siteOf, unSwap } from '../src/engine/links.ts';

test('finds links with and without http, and drops trailing punctuation', () => {
  assert.deepEqual(extractLinks('Go to https://example.com/a?b=1. Or www.test.org, or bit.ly/abc!'), [
    'https://example.com/a?b=1',
    'www.test.org',
    'bit.ly/abc',
  ]);
});

test('does not treat an e-mail address as a link', () => {
  assert.deepEqual(extractLinks('write to sara.example@gmail.com'), []);
});

test('host and owner of a link', () => {
  assert.equal(hostOf('https://user@evil.xyz:8080/path'), 'evil.xyz');
  assert.equal(siteOf('secure.paypal.com.login.verify.top'), 'verify.top');
  assert.equal(siteOf('www.amazon.co.uk'), 'amazon.co.uk');
  assert.equal(siteOf('mail.google.com'), 'google.com');
});

test('spots look-alike and borrowed brand names', () => {
  assert.deepEqual(impersonatedBrand('paypa1.com'), { brand: 'paypal', how: 'lookalike' });
  assert.deepEqual(impersonatedBrand('arnazon.com'), { brand: 'amazon', how: 'lookalike' });
  assert.deepEqual(impersonatedBrand('netflx.com'), { brand: 'netflix', how: 'lookalike' });
  assert.deepEqual(impersonatedBrand('dhl-parcel.xyz'), { brand: 'dhl', how: 'borrowed' });
  assert.deepEqual(impersonatedBrand('paypalsecure.com'), { brand: 'paypal', how: 'borrowed' });
  assert.deepEqual(impersonatedBrand('www.paypal.com.account-check.net'), { brand: 'paypal', how: 'borrowed' });
});

test('real brand sites are not flagged', () => {
  for (const h of ['www.paypal.com', 'smile.amazon.co.uk', 'support.apple.com', 'mail.google.com', 'www.dhl.com', 'amzn.to']) {
    assert.equal(impersonatedBrand(h), null, h);
  }
});

test('ordinary sites with brand-like words are not flagged', () => {
  for (const h of ['pineapple.com', 'myupsandowns.blog', 'example.com', 'bbc.co.uk']) {
    assert.equal(impersonatedBrand(h), null, h);
  }
});

test('explains odd links in plain words', () => {
  assert.ok(inspectLink('http://185.23.44.10/x').notes.some((n) => n.includes('number address')));
  assert.ok(inspectLink('bit.ly/abc').notes.some((n) => n.includes('short link')));
  assert.ok(inspectLink('https://xn--pple-43d.com').notes.some((n) => n.includes('punycode')));
  assert.ok(inspectLink('https://google.com@evil.xyz/').notes.some((n) => n.includes('"@"')));
  assert.deepEqual(inspectLink('https://www.wikipedia.org/').notes, []);
});

test('letter swaps and edit distance', () => {
  assert.equal(unSwap('paypa1'), 'paypal');
  assert.equal(unSwap('rnicrosoft'), 'microsoft');
  assert.equal(editDistance('netflx', 'netflix'), 1);
  assert.equal(editDistance('google', 'google'), 0);
});
