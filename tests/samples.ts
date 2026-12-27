/**
 * Made-up messages written in the style of real scams and real everyday
 * messages. No real phone numbers, names or working links.
 * Each sample says the lowest (scams) or highest (normal messages) level allowed.
 */
import type { Level } from '../src/engine/analyze.ts';

export interface Sample {
  name: string;
  text: string;
  /** Scams: the level must be at least this. Normal messages: at most this. */
  level: Level;
  /** Sign ids that must be found. */
  expect?: string[];
}

export const SCAMS: Sample[] = [
  {
    name: 'fake bank OTP request',
    text: 'Hello, this is your bank security team. We stopped a suspicious transaction. To cancel it, please reply with the 6 digit code we just sent you.',
    level: 'high',
    expect: ['asks-for-code', 'account-threat'],
  },
  {
    name: 'WhatsApp code theft from "friend"',
    text: "Hey sorry, I sent you a code by mistake, can you send it back to me? It's urgent",
    level: 'high',
    expect: ['asks-for-code', 'urgency'],
  },
  {
    name: 'parcel redelivery fee',
    text: 'USPS: Your package could not be delivered due to an incomplete address. Pay the $1.99 redelivery fee within 24 hours: https://usps-redelivery-track.xyz/pay',
    level: 'high',
    expect: ['parcel-fee', 'urgency', 'fake-site'],
  },
  {
    name: 'PayPal look-alike link',
    text: 'Dear customer, your PayPal account has been limited and will be suspended. Verify your account now at http://paypa1-secure.com/login',
    level: 'high',
    expect: ['account-threat', 'fake-site', 'generic-greeting'],
  },
  {
    name: 'brand in someone else\'s domain',
    text: 'Netflix: we could not process your payment. Update your payment details today to avoid losing access: netflix.account-billing-help.top',
    level: 'high',
    expect: ['card-details', 'fake-site'],
  },
  {
    name: 'Hi Mum new number',
    text: "Hi Mum, I dropped my phone in the toilet, this is my new number. Can you help me pay a bill today? I'll pay you back tomorrow x",
    level: 'medium',
    expect: ['family-new-number', 'money-request'],
  },
  {
    name: 'gift card boss scam',
    text: 'Are you at your desk? I need you to buy 5 Google Play gift cards of $100 for a client right away. Scratch the back and send me a photo of the codes. Keep this between us for now.',
    level: 'high',
    expect: ['odd-payment', 'secrecy', 'urgency'],
  },
  {
    name: 'prize you never entered',
    text: 'Congratulations! You have been selected as the winner of our lucky draw. Claim your prize of 5,000 dollars by paying a small handling fee.',
    level: 'high',
    expect: ['prize'],
  },
  {
    name: 'task job scam',
    text: 'Hi, I am a recruiter from an online agency. Part time job: like and subscribe to YouTube videos and earn $300 per day. Contact our HR team on Telegram @hr_jobs_desk',
    level: 'high',
    expect: ['easy-money-job', 'move-to-chat-app'],
  },
  {
    name: 'crypto investment promise',
    text: 'Join my trading mentor group. Guaranteed profit of 30% weekly, risk-free investment. Deposit in USDT to start.',
    level: 'high',
    expect: ['too-good-investment', 'odd-payment'],
  },
  {
    name: 'tech support remote access',
    text: 'Microsoft Alert: your computer is infected. Call our support line and install AnyDesk so our technician can fix it immediately.',
    level: 'high',
    expect: ['remote-access', 'urgency'],
  },
  {
    name: 'police threat',
    text: 'This is the tax office. A warrant for your arrest has been issued for unpaid taxes. Pay now in bitcoin to avoid criminal charges.',
    level: 'high',
    expect: ['legal-threat', 'odd-payment'],
  },
  {
    name: 'overpayment refund',
    text: 'We refunded you too much by mistake ($450 instead of $45). Please send back the difference by wire transfer today.',
    level: 'high',
    expect: ['refund-overpay', 'odd-payment'],
  },
  {
    name: 'short link with account threat',
    text: 'Your account was locked after unusual sign-in activity. Unlock it here: bit.ly/3xYzAbc',
    level: 'medium',
    expect: ['account-threat', 'hidden-link'],
  },
  {
    name: 'look-alike Cyrillic letters',
    text: 'Your Аpple ID was used to sign in on a new device. If this wasn\'t you, confirm your identity: http://apple-id-verify.click',
    level: 'high',
    expect: ['look-alike-letters', 'fake-site'],
  },
  {
    name: 'number address link',
    text: 'Your bank card has been blocked. Reactivate it at http://185.23.44.10/secure',
    level: 'medium',
    expect: ['account-threat', 'hidden-link'],
  },
  {
    name: 'install an apk',
    text: 'To receive your refund, download this app: refund-center.apk and enter your card number.',
    level: 'high',
    expect: ['remote-access', 'card-details'],
  },
];

export const NORMAL: Sample[] = [
  {
    name: 'real one-time code notice',
    text: 'Your verification code is 482913. It expires in 10 minutes. Never share this code with anyone, including our staff.',
    level: 'low',
  },
  {
    name: 'real delivery update with official link',
    text: 'Your Amazon order has shipped and will arrive Thursday. Track it at https://www.amazon.com/gp/your-orders',
    level: 'none',
  },
  {
    name: 'friend making plans',
    text: "Running 10 min late, save me a seat. Want to grab pizza after the movie?",
    level: 'none',
  },
  {
    name: 'doctor appointment reminder',
    text: 'Reminder: your appointment at the clinic is tomorrow at 9:30. Reply C to confirm or call us to change it.',
    level: 'none',
  },
  {
    name: 'school newsletter',
    text: 'The school trip is on Friday. Please bring a packed lunch and a water bottle. Photos will be on the school website.',
    level: 'none',
  },
  {
    name: 'colleague sharing a doc',
    text: 'Here is the draft for Monday: https://docs.google.com/document/d/abc123/edit let me know what you think',
    level: 'none',
  },
  {
    name: 'family asking about dinner',
    text: 'Hi mum, are we still having dinner at grandma\'s on Sunday? I can bring dessert.',
    level: 'low',
  },
  {
    name: 'bank statement ready',
    text: 'Your monthly statement is ready. Log in to the app to view it. We will never ask for your PIN or password by message.',
    level: 'none',
  },
  {
    name: 'email address is not a link',
    text: 'Send the photos to me at sara.example@gmail.com when you can, thanks!',
    level: 'none',
  },
];

NORMAL.push(
  { name: 'friend will send a wifi code', text: "I'll send you the code for the wifi later, it's on the router.", level: 'none' },
  { name: 'sign-up code to enter in the app', text: 'Enter the code we sent to finish signing up in the app.', level: 'none' },
  { name: 'shop opening hours', text: 'We are open today until 9pm. Call us if you need anything.', level: 'none' },
  { name: 'invoice by bank transfer', text: 'Thanks for your order. The invoice is attached; you can pay by bank transfer within 30 days.', level: 'low' },
);

export const ORDER: Level[] = ['none', 'low', 'medium', 'high'];
