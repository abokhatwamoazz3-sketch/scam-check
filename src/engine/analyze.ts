/**
 * Scam Check engine: turns a message into a level, the warning signs and
 * advice. Pure functions only: no network, no storage, no device access,
 * so the whole thing is tested on any computer.
 */
import { BRAND_WORDS, extractLinks, impersonatedBrand, inspectLink, isOfficial, nice, siteOf } from './links.ts';
import { RULES } from './rules.ts';
import { mixedScriptWords, normalize, snippet } from './text.ts';
import type { Level, LinkReport, Result, Sign } from './types.ts';

export type { Level, LinkReport, Result, Sign } from './types.ts';

/** Messages longer than this are cut, to keep the phone fast on huge pastes. */
export const MAX_LENGTH = 20000;

export function analyze(input: string): Result {
  const original = input.slice(0, MAX_LENGTH);
  const text = normalize(original);
  const signs: Sign[] = [];

  for (const rule of RULES) {
    const hit = firstMatch(text, rule.patterns, rule.unless);
    if (hit) {
      signs.push({
        id: rule.id,
        title: rule.title,
        why: rule.why,
        weight: rule.weight,
        evidence: snippet(original, hit.index, hit.length),
      });
    }
  }

  const mixed = mixedScriptWords(original);
  if (mixed.length > 0) {
    signs.push({
      id: 'look-alike-letters',
      title: 'Uses look-alike letters',
      why: 'Some words mix normal letters with letters from other alphabets that look the same. Scammers do this to fake a brand name or slip past spam filters.',
      weight: 3,
      evidence: mixed.slice(0, 3).join(', '),
    });
  }

  const links = extractLinks(original).map(inspectLink);
  signs.push(...linkSigns(text, links));

  signs.sort((a, b) => b.weight - a.weight);
  const score = signs.reduce((sum, s) => sum + s.weight, 0);
  const level = levelFor(score, signs);
  return { level, score, signs, links, headline: HEADLINES[level], advice: adviceFor(level, signs) };
}

function firstMatch(text: string, patterns: RegExp[], unless?: RegExp): { index: number; length: number } | null {
  for (const p of patterns) {
    const re = new RegExp(p.source, p.flags.includes('g') ? p.flags : p.flags + 'g');
    for (const m of text.matchAll(re)) {
      const index = m.index ?? 0;
      if (unless && unless.test(text.slice(Math.max(0, index - 40), index))) continue;
      return { index, length: m[0].length };
    }
  }
  return null;
}

/** Turns odd links into signs. Several odd links count once per kind. */
function linkSigns(text: string, links: LinkReport[]): Sign[] {
  const out: Sign[] = [];
  const odd = links.filter((l) => l.notes.length > 0);

  const fake = links.map((l) => ({ l, f: impersonatedBrand(l.host) })).find((x) => x.f);
  if (fake?.f) {
    out.push({
      id: 'fake-site',
      title: `Link pretends to be ${nice(fake.f.brand)}`,
      why: `The link looks like ${nice(fake.f.brand)}, but it goes to ${fake.l.site}, which is not ${nice(fake.f.brand)}'s website. This is how fake login pages work.`,
      evidence: fake.l.raw,
      weight: 4,
    });
  } else {
    // The message names a brand but links somewhere else.
    for (const [brand, re] of Object.entries(BRAND_WORDS)) {
      if (!re.test(text)) continue;
      const elsewhere = links.find((l) => !isOfficial(brand, siteOf(l.host)));
      const official = links.some((l) => isOfficial(brand, siteOf(l.host)));
      if (elsewhere && !official) {
        out.push({
          id: 'brand-link-mismatch',
          title: `Says it is ${nice(brand)}, but the link is not`,
          why: `The message talks about ${nice(brand)}, but its link goes to ${elsewhere.site}. Open the ${nice(brand)} app or type their address yourself instead.`,
          evidence: elsewhere.raw,
          weight: 3,
        });
        break;
      }
    }
  }

  const hidden = odd.find((l) => l.notes.some((n) => n.includes('short link') || n.includes('number address') || n.includes('"@"') || n.includes('punycode')));
  if (hidden) {
    out.push({
      id: 'hidden-link',
      title: 'Link hides where it goes',
      why: 'Short links, number addresses and similar tricks hide the real website. Legitimate companies usually show their own name.',
      evidence: hidden.raw,
      weight: 2,
    });
  }

  const cheap = odd.find((l) => l.notes.some((n) => n.includes('cheap to register')));
  if (cheap && !fake) {
    out.push({
      id: 'risky-site-ending',
      title: 'Link to a site with a risky ending',
      why: `The link ends in ".${cheap.host.split('.').pop()}". Many scam sites use these cheap endings. It is not proof, but check before tapping.`,
      evidence: cheap.raw,
      weight: 2,
    });
  }
  return out;
}

export function levelFor(score: number, signs: Sign[]): Level {
  const strong = signs.some((s) => s.weight >= 5);
  if (strong || score >= 6) return 'high';
  if (score >= 4) return 'medium';
  if (score >= 1) return 'low';
  return 'none';
}

export const HEADLINES: Record<Level, string> = {
  high: 'This looks like a scam',
  medium: 'Be careful: several warning signs',
  low: 'A small warning sign',
  none: 'No common warning signs found',
};

function adviceFor(level: Level, signs: Sign[]): string[] {
  const has = (id: string) => signs.some((s) => s.id === id);
  const out: string[] = [];
  if (level === 'high' || level === 'medium') {
    out.push('Do not tap the links, reply, or call numbers in this message.');
  }
  if (has('asks-for-code') || has('card-details')) {
    out.push('Never share codes, passwords or card details. If you already did, call your bank on the number on your card now and change your password.');
  }
  if (has('remote-access')) {
    out.push('Do not install any app they name. If you already did, uninstall it and call your bank from another phone.');
  }
  if (has('odd-payment') || has('money-request') || has('refund-overpay')) {
    out.push('Do not send money, gift cards or crypto until you have checked by calling the person or company on a number you already know.');
  }
  if (has('family-new-number')) {
    out.push('Call your family member on their old number, or ask a question only they would know.');
  }
  if (has('fake-site') || has('brand-link-mismatch') || has('account-threat') || has('parcel-fee')) {
    out.push('To check, open the company\'s own app or type their website address yourself.');
  }
  if (level === 'high' || level === 'medium') {
    out.push('Block the sender and report the message as spam or junk.');
  }
  if (level === 'low') {
    out.push('It is probably fine, but check the sign above before you act on it.');
  }
  out.push('No check is perfect. Scammers change their wording, so if a message asks for money or codes, check with the person or company first.');
  return out;
}
