# Scam Check

Paste a text, email or link and see the warning signs of a scam, in plain words. For Android and iPhone.

- **It explains, not just warns.** Each warning sign says what it is and why it matters, and quotes the words in the message that caused it: "Asks for a code, PIN or password: banks never ask you to send them a code."
- **It checks links without opening them.** Look-alike addresses (`paypa1-secure.com`), real brand names on someone else's site (`netflix.account-billing-help.top`), short links, number addresses and other tricks.
- **It says what to do next,** in order: don't tap, check in the company's own app, call your bank if you already shared a code.
- **Nothing leaves your phone.** The check runs on the phone. The app has no account, no tracking and no server.
- **It never says "safe".** When it finds nothing, it says so and reminds you that scammers change their wording.

What it looks for today: requests for codes, passwords or card details; payment by gift card, crypto or wire; apps that let a stranger control your phone; pressure and deadlines; "your account is locked"; police and court threats; prizes you never entered; parcel fees; "Hi Mum, new number"; money requests; easy-money task jobs; guaranteed profits; moving the chat to WhatsApp or Telegram; requests for secrecy; overpayment refunds; look-alike letters from other alphabets; and odd links.

> Status: version 0.1. The checking logic is covered by automated tests, and the app builds for Android and iOS. It has not had many runs on real phones yet. If it misses a scam or warns about a normal message, please [tell us](../../issues/new/choose) (remove names and numbers first).

## Try it on your phone

The quickest way, with nothing to build:

1. Install **Expo Go** from Google Play or the App Store.
2. On a computer with [Node.js](https://nodejs.org) 22.18 or newer:
   ```bash
   git clone https://github.com/abokhatwamoazz3-sketch/scam-check.git
   cd scam-check
   npm install
   npm start
   ```
3. Scan the QR code that appears: with the Expo Go app on Android, or with the Camera app on iPhone. Phone and computer must be on the same Wi-Fi.

To try it in a web browser instead: `npm run web`.

## Install it as a real app

Builds run on Expo's build service, so you don't need Android Studio or a Mac:

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile preview --platform android   # an .apk you can install directly
npx eas-cli@latest build --profile production --platform ios     # needs an Apple Developer account
```

An Expo account is free. Putting the app on an iPhone outside Expo Go needs a paid Apple Developer account, and publishing on Google Play needs a one-time Google Play developer fee.

## How it works

```
App.tsx                 app entry
src/engine/analyze.ts   turns a message into a level, warning signs and advice
src/engine/rules.ts     the warning signs: patterns plus a plain-words explanation
src/engine/links.ts     finds links and explains what is odd about each one
src/engine/text.ts      text clean-up, quotes, look-alike letters
src/ui/                 the screen, result view, button and design tokens
tests/                  sample scams, sample normal messages, and the tests
```

The engine is plain TypeScript with no access to the network, storage or the phone, and a test checks that it stays that way. Each warning sign has a weight from 1 (a small hint) to 5 (almost always a scam on its own). The weights add up to a level:

| Level | When | Headline |
|---|---|---|
| high | any sign of weight 5, or a total of 6 or more | This looks like a scam |
| medium | total 4 or 5 | Be careful: several warning signs |
| low | total 1 to 3 | A small warning sign |
| none | nothing found | No common warning signs found |

## Run the tests

```bash
npm test          # the checking logic, against sample scams and normal messages
npm run typecheck # TypeScript for the app and the tests
npm run bundle    # build the Android and iOS JavaScript bundles
```

The tests use Node's built-in test runner, so they need nothing beyond `npm install`.

## Limits

- It reads words and links. It cannot tell who really sent a message, and it does not look links up online.
- English only for now. Other languages are a [good first issue](docs/GOOD_FIRST_ISSUES.md).
- A clever scam with none of these signs gets "No common warning signs found". That is why it never says "safe".

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The easiest help is adding a warning sign or a sample message.

## License

MIT. See [LICENSE](LICENSE).
