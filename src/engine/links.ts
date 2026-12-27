/**
 * Finds links in a message and explains what is odd about each one.
 * Nothing here opens a link or looks anything up online.
 */
import type { LinkReport } from './types.ts';

/** Brands that scammers often pretend to be, with the sites they really use. */
export const BRANDS: Record<string, string[]> = {
  paypal: ['paypal.com', 'paypal.me'],
  amazon: ['amazon.com', 'amazon.co.uk', 'amazon.de', 'amazon.fr', 'amazon.it', 'amazon.es', 'amazon.ca', 'amazon.in', 'amazon.eg', 'amazon.sa', 'amazon.ae', 'amazon.com.au', 'amazon.co.jp', 'amazon.com.br', 'amazon.com.mx', 'amazon.nl', 'amazon.se', 'amazon.pl', 'amazon.com.tr', 'amzn.to', 'amzn.eu', 'a.co'],
  apple: ['apple.com', 'icloud.com', 'apple.co'],
  netflix: ['netflix.com'],
  microsoft: ['microsoft.com', 'live.com', 'office.com', 'outlook.com', 'microsoftonline.com', 'aka.ms'],
  google: ['google.com', 'gmail.com', 'youtube.com', 'goo.gle', 'g.co'],
  facebook: ['facebook.com', 'fb.com', 'fb.me', 'meta.com'],
  instagram: ['instagram.com'],
  whatsapp: ['whatsapp.com', 'wa.me'],
  dhl: ['dhl.com', 'dhl.de', 'dhl.co.uk'],
  fedex: ['fedex.com'],
  ups: ['ups.com'],
  usps: ['usps.com'],
  royalmail: ['royalmail.com'],
  aramex: ['aramex.com'],
  binance: ['binance.com'],
  coinbase: ['coinbase.com'],
  steam: ['steampowered.com', 'steamcommunity.com'],
  spotify: ['spotify.com'],
  ebay: ['ebay.com', 'ebay.co.uk', 'ebay.de'],
  visa: ['visa.com'],
  mastercard: ['mastercard.com'],
};

/** Words in a message that name a brand (some brands have spaced names). */
export const BRAND_WORDS: Record<string, RegExp> = {
  paypal: /\bpaypal\b/,
  amazon: /\bamazon\b/,
  apple: /\b(apple id|apple pay|apple account|apple support|icloud)\b/,
  netflix: /\bnetflix\b/,
  microsoft: /\b(microsoft|outlook|office 365|hotmail)\b/,
  google: /\b(google|gmail)\b/,
  facebook: /\bfacebook\b/,
  instagram: /\binstagram\b/,
  whatsapp: /\bwhatsapp\b/,
  dhl: /\bdhl\b/,
  fedex: /\bfedex\b/,
  ups: /\bups (parcel|package|delivery|shipment|driver|account)\b/,
  usps: /\busps\b/,
  royalmail: /\broyal ?mail\b/,
  aramex: /\baramex\b/,
  binance: /\bbinance\b/,
  coinbase: /\bcoinbase\b/,
  steam: /\bsteam (account|wallet|support|guard|gift)\b/,
  spotify: /\bspotify\b/,
  ebay: /\bebay\b/,
};

export const SHORTENERS = new Set([
  'bit.ly', 'bitly.com', 'tinyurl.com', 'goo.gl', 'ow.ly', 'is.gd', 'v.gd', 'buff.ly',
  'cutt.ly', 'rb.gy', 'shorturl.at', 't.ly', 'tiny.cc', 'rebrand.ly', 's.id', 'lnkd.in',
  't.co', 'shorturl.asia', 'qrco.de', 'bl.ink', 'short.io', 'tiny.one',
]);

/** Endings that cost almost nothing to register and are used a lot for scam sites. */
export const RISKY_ENDINGS = new Set([
  'xyz', 'top', 'click', 'zip', 'mov', 'loan', 'work', 'rest', 'cfd', 'sbs', 'icu',
  'buzz', 'gq', 'tk', 'ml', 'cf', 'ga', 'cyou', 'monster', 'quest', 'bond', 'lol',
  'support', 'win', 'bid', 'country', 'kim', 'cam', 'shop', 'online', 'site', 'info', 'live',
]);

/** Two-part endings where the owner's name is the third part from the right. */
const TWO_PART_ENDINGS = new Set([
  'co.uk', 'org.uk', 'gov.uk', 'ac.uk', 'me.uk', 'com.au', 'net.au', 'org.au', 'co.nz',
  'co.jp', 'co.in', 'co.za', 'com.br', 'com.mx', 'com.ar', 'com.tr', 'com.eg', 'gov.eg',
  'edu.eg', 'com.sa', 'gov.sa', 'com.ng', 'co.ke', 'com.pk', 'com.my', 'com.sg', 'com.ph',
  'co.id', 'com.cn', 'com.hk', 'co.kr', 'com.vn', 'com.co',
]);

/** Common endings, used to spot links written without "http" or "www". */
const KNOWN_ENDINGS =
  'com|net|org|info|biz|io|co|me|app|dev|xyz|top|click|zip|mov|loan|work|rest|cfd|sbs|icu|buzz|gq|tk|ml|cf|ga|cyou|monster|quest|bond|lol|support|win|bid|shop|online|site|live|store|link|ly|gl|gd|at|to|eu|uk|us|de|fr|es|it|nl|eg|sa|ae|in|au|ca|ru|cn|br|mx|tr|pk|ng|ke|za';

const URL_RE = new RegExp(
  String.raw`(?:https?:\/\/|www\.)[^\s<>"']+` +
    String.raw`|\b(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:` + KNOWN_ENDINGS + String.raw`)\b(?:\/[^\s<>"']*)?`,
  'gi',
);

/** Pulls links out of a message. Trailing punctuation is dropped. */
export function extractLinks(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(URL_RE)) {
    let raw = m[0].replace(/[).,;:!?'"\]]+$/, '');
    // Skip e-mail addresses: the part we matched follows an "@".
    const before = text[(m.index ?? 0) - 1];
    if (before === '@') continue;
    if (!out.includes(raw)) out.push(raw);
  }
  return out;
}

/** Host name of a link, lower case, without user info or port. */
export function hostOf(raw: string): string {
  let s = raw.trim().replace(/^[a-z]+:\/\//i, '');
  s = s.split(/[/?#]/)[0];
  if (s.includes('@')) s = s.slice(s.lastIndexOf('@') + 1);
  s = s.replace(/:\d+$/, '');
  return s.toLowerCase().replace(/\.$/, '');
}

/** The part of a host that says who owns the site: "a.b.paypal.com" -> "paypal.com". */
export function siteOf(host: string): string {
  if (isIp(host)) return host;
  const parts = host.split('.');
  if (parts.length <= 2) return host;
  const lastTwo = parts.slice(-2).join('.');
  if (TWO_PART_ENDINGS.has(lastTwo) && parts.length >= 3) return parts.slice(-3).join('.');
  return lastTwo;
}

export function isIp(host: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[');
}

/** Undo the letter swaps scammers use: "paypa1" -> "paypal", "arnazon" -> "amazon". */
export function unSwap(label: string): string {
  return label
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w')
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/\$/g, 's');
}

/** Number of single-letter edits between two words. */
export function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length][b.length];
}

/** Words scammers glue to a brand name to make a site look official. */
const ACCOUNT_WORDS = /^(secure|security|login|signin|verify|verification|support|help|account|accounts|update|service|services|billing|pay|payment|id|online|center|centre|team|alert|alerts|care|refund|delivery|parcel|track|tracking)+$/;

/** True when `site` is one of the brand's real sites. */
export function isOfficial(brand: string, site: string): boolean {
  return (BRANDS[brand] ?? []).includes(site);
}

/** Which brand, if any, a site is pretending to be. Returns the brand and how. */
export function impersonatedBrand(host: string): { brand: string; how: 'lookalike' | 'borrowed' } | null {
  const site = siteOf(host);
  const owner = site.split('.')[0];
  for (const brand of Object.keys(BRANDS)) {
    if (isOfficial(brand, site)) return null;
  }
  const fixed = unSwap(owner);
  const words = host.split(/[.-]/);
  for (const brand of Object.keys(BRANDS)) {
    // Brand name used inside someone else's site: dhl-parcel.xyz, amazon.verify-id.xyz
    if (words.includes(brand)) return { brand, how: 'borrowed' };
    if (brand.length < 5) continue; // "ups", "dhl": too short to compare letter by letter
    if (fixed !== owner && fixed === brand) return { brand, how: 'lookalike' };
    if (owner.length >= 5 && editDistance(owner, brand) === 1) return { brand, how: 'lookalike' };
    // A misspelled brand as one word of the address: paypa1-secure.com, secure.arnazon-help.net
    if (words.some((w) => w !== brand && w.length >= 5 && (unSwap(w) === brand || editDistance(w, brand) === 1))) {
      return { brand, how: 'lookalike' };
    }
    // Brand glued to an account word: paypalsecure.com, netflixbilling.net
    const rest = owner.startsWith(brand) ? owner.slice(brand.length) : owner.endsWith(brand) ? owner.slice(0, -brand.length) : null;
    if (rest && ACCOUNT_WORDS.test(rest)) return { brand, how: 'borrowed' };
  }
  return null;
}

/** Explains what is odd about one link. */
export function inspectLink(raw: string): LinkReport {
  const host = hostOf(raw);
  const site = siteOf(host);
  const notes: string[] = [];
  const ending = host.split('.').pop() ?? '';

  if (isIp(host)) notes.push('It goes to a bare number address instead of a named website. Real companies use their name.');
  if (SHORTENERS.has(site) || SHORTENERS.has(host)) notes.push('It is a short link, so you cannot see where it really goes.');
  if (host.split('.').some((p) => p.startsWith('xn--'))) notes.push('The address uses special letters that can look like normal ones (punycode).');
  const fake = impersonatedBrand(host);
  if (fake?.how === 'lookalike') notes.push(`The address imitates ${nice(fake.brand)} but is spelled differently: ${site}.`);
  if (fake?.how === 'borrowed') notes.push(`It uses the name ${nice(fake.brand)}, but the site belongs to ${site}, not ${nice(fake.brand)}.`);
  if (RISKY_ENDINGS.has(ending) && !isIp(host)) notes.push(`It ends in ".${ending}", an ending that is cheap to register and common on scam sites.`);
  const afterScheme = raw.replace(/^[a-z]+:\/\//i, '').split(/[/?#]/)[0];
  if (afterScheme.includes('@')) notes.push('It has an "@" in the address, a trick that hides where the link really goes.');
  if (/^http:\/\//i.test(raw)) notes.push('It is not secure (http, not https).');
  if ((host.match(/-/g) ?? []).length >= 3) notes.push('The address has many dashes, which is common for throwaway scam sites.');

  return { raw, host, site, notes };
}

/** Readable brand name for messages. */
export function nice(brand: string): string {
  const names: Record<string, string> = {
    paypal: 'PayPal', dhl: 'DHL', ups: 'UPS', usps: 'USPS', fedex: 'FedEx', royalmail: 'Royal Mail',
    whatsapp: 'WhatsApp', ebay: 'eBay',
  };
  return names[brand] ?? brand.charAt(0).toUpperCase() + brand.slice(1);
}
