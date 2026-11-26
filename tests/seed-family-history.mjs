// Seeds the LOCAL emulator only with a few weeks of made-up history for each
// family member, so the leaderboard (streaks, %, champion) can be checked.
// Run after `npm run seed`:  node tests/seed-family-history.mjs
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';

const env = await initializeTestEnvironment({
  projectId: 'sean-mb-dev-program',
  firestore: { host: '127.0.0.1', port: 8080 },
});

const now = new Date();
// A date in the week `weeksAgo` weeks back, on weekday offset `day` (0 = Monday).
function at(weeksAgo, day, hour = 18){
  const d = new Date(now);
  const dow = (d.getDay() + 6) % 7;            // 0 = Monday
  d.setDate(d.getDate() - dow - 7 * weeksAgo + day);
  d.setHours(hour, 0, 0, 0);
  return (d > now ? new Date(now.getTime() - 3600e3) : d).toISOString();
}
let n = 0;
const S = (kind, w, day, extra = {}) => ({ id: 'seed' + (n++), kind, at: at(w, day), loggedAt: at(w, day), ...extra });

const history = {
  // 3 workouts/week for the last 4 weeks (streak 4) + 1 walk; 1 so far this week
  sanish: [0, 1, 2, 3, 4].flatMap(w => w === 0 ? [S('plan', 0, 0, { slot: 'A', location: 'home' })]
    : [S('plan', w, 0, { slot: 'A', location: 'home' }), S('plan', w, 2, { slot: 'B', location: 'gym' }), S('plan', w, 4, { slot: 'C', location: 'home' }), S('freestyle', w, 5, { activity: 'freestyle', type: 'Walk', minutes: 30 })]),
  // goal met 2 weeks running, already 3/3 this week
  anitta: [0, 1, 2].flatMap(w => [S('plan', w, 0, { slot: 'A', location: 'gym' }), S('plan', w, 1, { slot: 'B', location: 'gym' }), S('plan', w, 2, { slot: 'C', location: 'gym' })]),
  // practices but rarely the gym
  shane: [0, 1, 2].flatMap(w => [S('practice', w, 1, { activity: 'practice' }), S('practice', w, 3, { activity: 'practice' })].concat(w === 1 ? [S('plan', w, 4, { slot: 'A', location: 'gym' })] : [])),
  // lots of practice + 2 gym, plus wall sets
  sam: [0, 1, 2].flatMap(w => [S('plan', w, 0, { slot: 'A', location: 'gym' }), S('plan', w, 2, { slot: 'B', location: 'gym' })].concat([0, 1, 3, 4].map(d => S('practice', w, d, { activity: 'practice' })), [S('freestyle', w, 5, { activity: 'freestyle', type: 'Setting drills' })])),
};

await env.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore();
  for (const [id, sessions] of Object.entries(history)) {
    await db.doc(`trackerData/${id}-dev`).set({ sessions, phase: '1', startDate: sessions.map(s => s.at).sort()[0].slice(0, 10) });
  }
});
console.log('Seeded family history:', Object.entries(history).map(([k, v]) => `${k} ${v.length}`).join(', '));
process.exit(0);
