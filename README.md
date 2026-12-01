# Morsel

A mobile app for parents starting solids. Say or type what your baby ate, and Morsel keeps a dated record of the top 9 allergens (milk, egg, peanut, tree nuts, soy, wheat, fish, shellfish, sesame), flags gaps against your allergist's plan, and builds a one-page summary to share before appointments.

<p>
  <img src="docs/screenshots/log.png" width="32%" alt="Log screen">
  <img src="docs/screenshots/tracker.png" width="32%" alt="Tracker screen">
  <img src="docs/screenshots/chat.png" width="32%" alt="Ask Morsel chat screen">
  <img src="docs/screenshots/allergen-peanut.png" width="32%" alt="Peanut detail screen">
  <img src="docs/screenshots/report.png" width="32%" alt="Allergist report screen">
  <img src="docs/screenshots/onboarding.png" width="32%" alt="First-run screen">
</p>

<sub>Screenshots use the built-in example data (a 7-month-old named Juniper).</sub>

## Features

- **Log in one sentence.** "Half a teaspoon of peanut butter in oatmeal, no reaction" becomes an entry with the allergen, amount and reaction filled in. Fix any field before saving. Use the keyboard's microphone to dictate.
- **Serious-reaction warning.** Describing swelling, breathing trouble or repeated vomiting shows an emergency banner with a call button. The number is set in Settings (911 by default).
- **14-day tracker.** Each allergen gets a day-by-day strip and a status: not yet, introduced, regular, reaction noted, or due.
- **Allergist plan.** Set how many times a week each allergen should be given. The Log screen lists the ones that are overdue.
- **Ask Morsel (UI preview).** A chat tab with suggested questions, message bubbles and a typing indicator. It isn't connected to an AI model yet: placeholder replies in `src/lib/mockChat.ts` answer simple questions from the local log ("When did we last have egg?", "What is due this week?"), and messages that describe serious symptoms get the emergency banner.
- **Allergist report.** First and latest dates, counts and every logged reaction, shared as a PDF or plain text.
- **Private by default.** All data lives in an on-device SQLite database. No account and no server. Export to CSV or delete everything from Settings.

Morsel records what you enter. It does not diagnose allergies, determine what caused a reaction, or replace advice from a pediatrician or allergist.

## Run it

```bash
npm install
npx expo start
```

Then press `i` for the iOS simulator or `a` for Android, or scan the QR code with [Expo Go](https://expo.dev/go) on your phone. On first launch, tap **Explore with example data** to see the app with two weeks of entries.

Before committing, run:

```bash
npx tsc --noEmit
npx expo lint
```

## Project layout

```
src/app/              screens (Expo Router)
  (tabs)/index.tsx    Log: entry box, due list, recent entries
  (tabs)/tracker.tsx  14-day grid for all nine allergens
  (tabs)/chat.tsx     Ask Morsel chat (UI only)
  (tabs)/report.tsx   allergist summary, share as PDF or text
  (tabs)/settings.tsx child details, emergency number, export, delete
  allergen/[key].tsx  one allergen: stats, plan, history
  onboarding.tsx      first run
src/lib/
  allergens.ts        the top 9 and the words that identify them
  parse.ts            sentence → allergens, amount, reaction
  db.ts               SQLite schema, queries, example data
  stats.ts            per-allergen 14-day stats and status
  report.ts           report HTML, report text, CSV export
  mockChat.ts         placeholder chat replies; swap for a real model call
  store.tsx           React context over the database
src/ui/               theme colors and shared components
```

## Stack

Expo SDK 58, React Native, TypeScript, Expo Router (native tabs), expo-sqlite, expo-print and expo-sharing. It runs in Expo Go, so no native build is needed during development. Use `npx eas-cli build` for TestFlight and Play Store builds.

## Not built yet

- A real model behind Ask Morsel. Replace `mockReply` in `src/lib/mockChat.ts` with a call to your backend, which should hold the API key.
- An in-app record button with on-device speech recognition. This needs a development build.
- A custom app icon and splash image. The project still uses Expo's defaults.
- Reminder notifications for allergens that are due.
- Multiple children, and shared caregiver accounts with sync.
