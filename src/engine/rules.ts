/**
 * The warning signs. Each rule is a list of patterns matched against the
 * normalized (lower-case) message, plus a plain-words explanation.
 *
 * To add a sign: add an entry here and a test message in tests/samples.ts.
 * Keep `why` short and kind; the reader may be worried or embarrassed.
 */

export interface Rule {
  id: string;
  title: string;
  why: string;
  weight: number;
  patterns: RegExp[];
  /** Words just before a match that cancel it, e.g. "never share your code". */
  unless?: RegExp;
}

const NEGATION = /\b(never|don't|do not|dont|not|no one|nobody|won't|will not)\b[^.!?\n]{0,30}$/;

export const RULES: Rule[] = [
  {
    id: 'asks-for-code',
    title: 'Asks for a code, PIN or password',
    why: 'Banks, shops and apps never ask you to send them a code or password. Anyone who has it can get into your account or approve a payment.',
    weight: 5,
    patterns: [
      // "send me the code", "text us your PIN"
      /\b(send|share|tell|give|forward|text|read( out)?|say)\b (it |them )?(to )?(me|us)\b[^.!?\n]{0,30}\b(code|otp|one[- ]time (pass(word|code)?|pin)|pin|password|passcode|verification (code|number)|security code|cvv|cvc)\b/,
      // "share the code with us", "forward the code to me", "send the code back"
      /\b(send|share|tell|give|forward|text|read( out)?)\b[^.!?\n]{0,30}\b(code|otp|one[- ]time (pass(word|code)?|pin)|pin|password|passcode|verification (code|number)|security code|cvv|cvc)\b[^.!?\n]{0,15}\b(to (me|us|our)|back|with (me|us|our))\b/,
      /\b(reply|respond|answer) with\b[^.!?\n]{0,30}\b(code|otp|one[- ]time (pass(word|code)?|pin)|pin|password|passcode|verification (code|number)|security code|cvv|cvc)\b/,
      /\b(provide|confirm|enter|type|verify)\b[^.!?\n]{0,10}\b(your|the)\b[^.!?\n]{0,15}\b(otp|pin|password|passcode|cvv|cvc|security code|one[- ]time (pass(word|code)?|pin))\b/,
      /\bwhat('s| is) the (code|otp|pin)\b/,
      /\b(code|otp)\b[^.!?\n]{0,30}\b(i|we) (just )?sent\b[^.!?\n]{0,30}\b(send|forward|share|give|tell)\b/,
      /\b(sent|texted)\b[^.!?\n]{0,20}\b(code|otp)\b[^.!?\n]{0,30}\b(by mistake|by accident|wrong number)\b/,
    ],
    unless: NEGATION,
  },
  {
    id: 'card-details',
    title: 'Asks for card or bank details',
    why: 'A message should never ask you to type your full card number, its security code or your bank login. Real companies already have what they need.',
    weight: 4,
    patterns: [
      /\b(card number|card details|cvv|expiry date|expiration date|bank (login|details|account number)|online banking (login|password)|iban)\b/,
      /\b(update|confirm|verify|re-?enter)\b[^.!?\n]{0,30}\b(payment (method|details|information|info)|billing (details|information|info))\b/,
    ],
    unless: NEGATION,
  },
  {
    id: 'odd-payment',
    title: 'Wants payment in a way that cannot be undone',
    why: 'Gift cards, crypto, wire transfers and money-transfer shops are hard to trace and impossible to get back. Scammers ask for them for exactly that reason.',
    weight: 4,
    patterns: [
      /\bgift ?cards?\b/,
      /\b(itunes|google play|steam|amazon|apple) cards?\b/,
      /\b(bitcoin|btc|usdt|crypto(currency)?|ethereum|eth wallet|tether)\b/,
      /\b(wire transfer|western union|moneygram)\b/,
      /\b(scratch (off )?the (back|card)|send (me |us )?(a )?(photo|picture|pic) of the (card|code|back))\b/,
    ],
  },
  {
    id: 'remote-access',
    title: 'Asks you to install an app or let them control your phone',
    why: 'Apps like AnyDesk or TeamViewer let a stranger see and use your phone or computer, including your banking apps. Never install one because a message or caller told you to.',
    weight: 5,
    patterns: [
      /\b(anydesk|teamviewer|rustdesk|quick ?support|screen ?share|remote access|ultraviewer)\b/,
      /\b(download|install)\b[^.!?\n]{0,30}\b(this|our|the) (app|apk|application|file)\b/,
      /\.apk\b/,
    ],
  },
  {
    id: 'urgency',
    title: 'Rushes you',
    why: 'Pressure like "within 24 hours" or "final notice" is meant to stop you from thinking or checking. Real problems can wait the few minutes it takes to check.',
    weight: 2,
    patterns: [
      /\b(urgent(ly)?|immediately|right away|act now|asap|final (notice|warning|reminder)|last (chance|warning|notice)|expires? (today|soon|tonight)|within (24|48|12|2|1) ?(hours?|hrs?|h|minutes?|mins?)|in the next (24|48|12|2|1) ?(hours?|minutes?))\b/,
      /\b(today only|only today|before it'?s too late|limited time)\b/,
    ],
  },
  {
    id: 'account-threat',
    title: 'Says your account will be locked or closed',
    why: 'Saying your account is "suspended" or "locked" is the most common way to make people tap a fake link. Check by opening the real app yourself, not the link.',
    weight: 3,
    patterns: [
      /\b(account|card|access|service|number|sim)\b[^.!?\n]{0,30}\b(has been|have been|was|will be|is (being|now)?|is temporarily)\b[^.!?\n]{0,15}\b(suspend(ed)?|lock(ed)?|block(ed)?|disabled?|deactivated?|terminated?|closed|restricted|frozen|on hold)\b/,
      /\b(unusual|suspicious) (activity|sign-?in|login|transaction)\b/,
      /\b(verify|confirm|validate|reactivate|restore|unlock) (your )?(identity|account|details|information)\b/,
    ],
  },
  {
    id: 'legal-threat',
    title: 'Threatens police, court or arrest',
    why: 'Police, courts and tax offices do not threaten people by text or WhatsApp, and they never ask to be paid by gift card or crypto.',
    weight: 3,
    patterns: [
      /\b(arrest(ed)?|warrant|lawsuit|legal action|court (case|order)|police (case|report)|prosecut(ed|ion)|criminal charges?|penalt(y|ies) of)\b/,
    ],
  },
  {
    id: 'prize',
    title: 'Says you won something you did not enter',
    why: 'You cannot win a contest you did not enter. "Claim your prize" messages end with a fee to pay or details to hand over.',
    weight: 3,
    patterns: [
      /\b(you('ve| have)? (won|been selected|been chosen)|congratulations?[^.!?\n]{0,40}\b(won|winner|selected|prize|reward))\b/,
      /\b(claim (your|the) (prize|reward|gift|money|refund|bonus)|lucky (winner|draw)|lottery|jackpot|free (iphone|gift|money))\b/,
      /\b(inheritance|beneficiary|unclaimed (funds|money)|compensation fund)\b/,
    ],
  },
  {
    id: 'parcel-fee',
    title: 'Parcel held until you pay a small fee',
    why: 'Fake delivery messages ask for a tiny fee to "release" or "redeliver" a parcel. The real goal is your card details. Track parcels in the courier\'s own app.',
    weight: 3,
    patterns: [
      /\b(parcel|package|shipment|delivery|order)\b[^.!?\n]{0,60}\b(held|on hold|pending|could not be delivered|unable to deliver|failed|returned|suspended)\b/,
      /\b(customs|redelivery|delivery|shipping|release|small|handling) (fee|charge|payment)\b/,
      /\b(address (is )?(incomplete|incorrect|invalid)|update (your )?(delivery )?address)\b/,
    ],
  },
  {
    id: 'family-new-number',
    title: '"New number" from a family member or friend',
    why: 'A "Hi Mum, I lost my phone, this is my new number" message followed by a money request is a very common scam. Call the old number or ask a question only they would know.',
    weight: 3,
    patterns: [
      /\b(this is my new number|my new number|new phone number|changed my number|lost my phone|phone (is )?broken|broke my phone|dropped my phone)\b/,
      /\b(hi|hello|hey) (mum|mom|mommy|mummy|dad|daddy|grandma|granny|grandpa)\b/,
    ],
  },
  {
    id: 'money-request',
    title: 'Asks you to send money',
    why: 'A message asking for money, especially to an account you have never paid before, needs checking by phone or in person first.',
    weight: 2,
    patterns: [
      /\b(send|transfer|lend|pay|need)\b[^.!?\n]{0,25}\b(money|cash|funds|the payment|\$ ?\d|£ ?\d|€ ?\d|\d+ ?(usd|eur|gbp|egp|sar|aed|dollars|pounds|euros))\b/,
      /\b(can you|could you) (help me )?(pay|send|transfer)\b/,
      /\b(new (bank )?account|different account|this account instead)\b/,
    ],
  },
  {
    id: 'easy-money-job',
    title: 'Easy money for simple online tasks',
    why: 'Jobs that pay a lot for liking videos, rating products or "simple tasks" are task scams. They pay a little at first, then ask you to "deposit" to unlock bigger earnings.',
    weight: 4,
    patterns: [
      /\b(earn|make|get paid|salary|income)\b[^.!?\n]{0,30}(\$|£|€|usd|egp|sar)? ?\d{2,}[^.!?\n]{0,20}\b(per|a|each|every) (day|hour|task)\b/,
      /\b(work from home|part[- ]time job|simple tasks?|like (and|&) (follow|subscribe)|rate (products|hotels|apps)|optimi[sz]e (products|apps))\b[^.!?\n]{0,60}\b(earn|pay|paid|income|commission|\$|£|€)/,
      /\b(recruiter|hr (manager|team)|hiring)\b[^.!?\n]{0,60}\b(whatsapp|telegram)\b/,
    ],
  },
  {
    id: 'too-good-investment',
    title: 'Promises guaranteed or huge profits',
    why: 'No real investment is guaranteed. Promises to double your money or pay high daily returns are the classic sign of an investment scam.',
    weight: 3,
    patterns: [
      /\b(guaranteed (profit|return|income)|risk[- ]free (investment|profit|returns?)|double your (money|investment)|\d{2,}% (profit|return|roi)|(daily|weekly) (profit|returns?) of)\b/,
      /\b(trading (platform|signals|expert|mentor)|crypto (expert|mentor|signals)|forex (expert|signals|mentor))\b/,
    ],
  },
  {
    id: 'move-to-chat-app',
    title: 'Wants to move the talk to WhatsApp or Telegram',
    why: 'Moving you to a private chat app takes you away from the platform\'s scam protection. Real companies do not ask you to contact a personal number.',
    weight: 2,
    patterns: [
      /\b(contact|message|text|add|reach|write to|chat with)\b[^.!?\n]{0,25}\b(on|via|through|in) (whatsapp|telegram|signal)\b/,
      /\b(telegram|whatsapp)\b[^.!?\n]{0,15}(@\w+|\+?\d[\d ]{7,})/,
      /\bt\.me\//,
      /\bwa\.me\//,
    ],
  },
  {
    id: 'secrecy',
    title: 'Asks you to keep it secret',
    why: 'Scammers ask you not to tell family or the bank, because anyone you tell would warn you.',
    weight: 3,
    patterns: [
      /\b(don't|do not|dont) (tell|inform|share this with|mention this to) (anyone|anybody|your (family|bank|wife|husband|kids|children))\b/,
      /\b(keep (this|it) (a )?(secret|confidential|between us))\b/,
    ],
  },
  {
    id: 'refund-overpay',
    title: 'Says you were paid too much and must send it back',
    why: 'A fake "you were refunded too much, please send back the difference" message is a known trick. Check your real balance in your bank app first; the extra money is usually not there.',
    weight: 4,
    patterns: [
      /\b(overpaid|over-?payment|refunded (you )?too much|sent (you )?too much|send back the (difference|extra|rest))\b/,
    ],
  },
  {
    id: 'generic-greeting',
    title: 'Does not use your name',
    why: 'Greetings like "Dear customer" mean the sender may not know who you are. On its own this is a small sign.',
    weight: 1,
    patterns: [/\bdear (customer|user|client|member|sir\/madam|sir or madam|account holder|valued customer|friend)\b/],
  },
];
