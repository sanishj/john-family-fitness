// Seeds the LOCAL emulator (never the real database) with the family list
// and a sean-dev record in the OLD completions format, so the history
// conversion can be tested. Run while `npm run emulators` is up:
//   node tests/seed-emulator.mjs
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';

const env = await initializeTestEnvironment({
  projectId: 'sean-mb-dev-program',
  firestore: { host: '127.0.0.1', port: 8080 },
});

const FAMILY = {
  'sanishj@gmail.com':        { memberId: 'sanish', role: 'admin' },
  'onlyseanjohn@gmail.com':   { memberId: 'sean',   role: 'member' },
  'john.anitta@gmail.com':    { memberId: 'anitta', role: 'member' },
  'justshanejohn@gmail.com':  { memberId: 'shane',  role: 'member' },
  'theonlysamjohn@gmail.com': { memberId: 'sam',    role: 'member' },
};

// Every shape the real record has held over time:
//  - bare `true` (earliest version, no timestamp)
//  - approx:true with a stale UTC-shifted date (must self-heal)
//  - real timestamps, including one that is a different calendar day in UTC
const completions = {
  '2026-W44-day1': true,
  '2026-W44-day2': { done: true, at: '2026-10-28T05:00:00.000Z', approx: true },
  '2026-W46-day3': { done: true, at: '2026-11-13T23:30:00.000Z' },
  '2026-W47-day4': { done: true, at: '2026-11-22T02:00:00.000Z' },
  '2026-W48-day1': { done: true, at: '2026-11-24T22:15:00.000Z' },
};

await env.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore();
  for (const [email, rec] of Object.entries(FAMILY)) await db.doc(`allowedUsers/${email}`).set(rec);
  await db.doc('trackerData/sean-dev').set({
    completions, phase: '2', vj: { vj1: '24.5', vj4: '25.5' }, startDate: '2026-10-26',
  });
});
console.log('Seeded emulator: allowedUsers (5) + trackerData/sean-dev (old format, 5 check-ins)');
process.exit(0);
