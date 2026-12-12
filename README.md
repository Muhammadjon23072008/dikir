# Zayniddinjon uchun matematika

A maths trainer for primary school children (grades 1–4) in Uzbek. It is a PWA: it installs from Safari to the iPhone Home Screen, works offline, and needs no account or server.

Made as a present for my nephew Zayniddin. The guide in the app is Dikir, a jerboa: a small hopping animal of the Uzbek deserts. His name comes from *dikir-dikir*, "hop-hop".

## Features

- **Lesson map** for each grade: 34 topics, 102 skills, in learning order.
- **Endless tasks**: every task is generated, with believable wrong answers and a step-by-step explanation after a mistake.
- **Four practice modes**: *Siz uchun* (adaptive mix), *Challenge* (60 seconds), *Kunlik* (one set per day), *Xatolar ustida ishlash* (weak spots).
- **Rewards**: points, crowns for finished topics, a day streak that burns out after a missed day, weekly goals.
- **Parent screen** behind a PIN: what was solved, how long it took, where the mistakes are, and a backup code for moving progress to another phone.

## Stack

React, TypeScript and Vite. No UI library, no state library. Pictures are SVG, sounds are synthesised with Web Audio, and the service worker is about 35 lines of plain JavaScript.

## Run

```bash
npm install
npm run dev       # development server
npm test          # unit tests
npm run build     # type check and production build in dist/
npm run preview   # serve dist/, with the service worker
```

## Structure

```
src/
  core/        logic without UI: state, streak, rewards, weekly goals, session planning
  generators/  task generators, one file per area of maths
  data/        curriculum.ts: lessons and skills of every grade
  components/  mascot, icons, task pictures, shared controls
  screens/     one file per screen
  styles/
scripts/       Vite plugin that builds the service worker
tests/
```

### Design decisions

- **Logic is pure.** `recordAnswer` and `finishSession` take a state and a date and return a new state, so streaks and week changes are tested without mocking the clock.
- **Randomness is injected.** Generators receive an `Rng`. Tests use a seeded one, and the daily set uses the date as its seed.
- **Tasks are checked in bulk.** Every skill generates 3,000 tasks in the tests. They check that options are unique, that the marked answer is right, and that each calculation in the explanation is true.
- **The PIN is a door, not a safe.** All data stays on the phone, so it only keeps the child out of the parent screen.

### Add a topic

1. Write a generator in `src/generators/` that returns a `TaskDraft`, with the right answer first.
2. Add it to a lesson in `src/data/curriculum.ts` with a new `id`. Ids are keys of saved progress, so never rename them.

The tests pick up the new skill automatically.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes to GitHub Pages. In the repository settings, set **Pages → Source** to **GitHub Actions** once.

## Limits

- Progress lives in `localStorage` of one device. Deleting the app deletes it, so copy the backup code from the parent screen first.
- On iOS, Safari and the Home Screen app keep separate storage, so start using it from the Home Screen icon.
- There are no push notifications. The bell shows messages inside the app.
