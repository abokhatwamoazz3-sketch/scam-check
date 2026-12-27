# Contributing to Scam Check

Thanks for helping. The goal: **explain the warning signs of a scam in words anyone understands**, without ever calling a message safe.

You can help without writing much code:

- **Report a miss or a false alarm.** Use the issue templates. Remove names, phone numbers, account numbers and working links first (write `example.com` instead).
- **Add a warning sign.** Most of the value is in [src/engine/rules.ts](src/engine/rules.ts). A new sign is one entry: an id, a short title, a kind one-sentence `why`, a weight and some patterns.
- **Add sample messages** to [tests/samples.ts](tests/samples.ts): scams that should be caught, and normal messages that must not be flagged. Made-up text only.

## Rules for warning signs

1. Patterns run on lower-case text. Use `\b` word boundaries so "ups" does not match "cups".
2. The `why` text is for a worried person. Say what it is and what real companies do instead. No blame.
3. Weight 5 only for signs that almost never appear in honest messages (someone asking for your code, remote-access apps).
4. Every new sign needs at least one scam sample that triggers it and one normal message that must not.
5. The engine stays pure: no network, storage or device calls in `src/engine/`. A test enforces this.

## Running things

```bash
npm install
npm test           # fast, runs on any computer
npm run typecheck
npm start          # open in Expo Go on your phone
```

Node 22.18 or newer runs the TypeScript tests directly.

## Pull requests

Keep each pull request to one change, run `npm test` and `npm run typecheck`, and describe what message it now handles better.
