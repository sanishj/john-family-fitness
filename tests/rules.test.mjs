// Security-rule tests. Run with: npm run test:rules
// Uses the local Firestore emulator only; never touches the real database.
import { readFileSync } from 'node:fs';
import { test, before, after } from 'node:test';
import {
  initializeTestEnvironment, assertSucceeds, assertFails,
} from '@firebase/rules-unit-testing';

const FAMILY = {
  'sanishj@gmail.com':        { memberId: 'sanish', role: 'admin' },
  'onlyseanjohn@gmail.com':   { memberId: 'sean',   role: 'member' },
  'john.anitta@gmail.com':    { memberId: 'anitta', role: 'member' },
  'justshanejohn@gmail.com':  { memberId: 'shane',  role: 'member' },
  'theonlysamjohn@gmail.com': { memberId: 'sam',    role: 'member' },
};

let env;
const as = (email, verified = true) =>
  env.authenticatedContext(email, { email, email_verified: verified }).firestore();
const doc = (db, path) => db.doc(path);

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-family-rules',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') },
  });
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    for (const [email, rec] of Object.entries(FAMILY)) await db.doc(`allowedUsers/${email}`).set(rec);
    for (const id of ['sean', 'sanish', 'anitta', 'shane', 'sam']) {
      await db.doc(`trackerData/${id}`).set({ sessions: [] });
      await db.doc(`leaderboard/${id}`).set({ weekPct: 0 });
    }
  });
});
after(async () => { await env.cleanup(); });

// --- Today's behavior must keep working (live app before the family update) ---
test('Sean reads and writes his own record', async () => {
  await assertSucceeds(doc(as('onlyseanjohn@gmail.com'), 'trackerData/sean').get());
  await assertSucceeds(doc(as('onlyseanjohn@gmail.com'), 'trackerData/sean').set({ phase: '1' }, { merge: true }));
});
test('Sean can use his sean-dev test record', async () => {
  await assertSucceeds(doc(as('onlyseanjohn@gmail.com'), 'trackerData/sean-dev').set({ phase: '1' }));
});
test('Sanish (admin) reads Sean but cannot write Sean', async () => {
  await assertSucceeds(doc(as('sanishj@gmail.com'), 'trackerData/sean').get());
  await assertFails(doc(as('sanishj@gmail.com'), 'trackerData/sean').set({ phase: '3' }));
});

// --- Family rules ---
test('each member writes only their own record', async () => {
  await assertSucceeds(doc(as('john.anitta@gmail.com'), 'trackerData/anitta').set({ sessions: [] }));
  await assertFails(doc(as('john.anitta@gmail.com'), 'trackerData/shane').set({ sessions: [] }));
  await assertFails(doc(as('theonlysamjohn@gmail.com'), 'trackerData/sean').set({ sessions: [] }));
});
test('members cannot read each other\'s private records', async () => {
  await assertFails(doc(as('john.anitta@gmail.com'), 'trackerData/shane').get());
  await assertFails(doc(as('theonlysamjohn@gmail.com'), 'trackerData/sean').get());
  await assertFails(doc(as('onlyseanjohn@gmail.com'), 'trackerData/sanish').get());
});
test('admin reads every member\'s record', async () => {
  for (const id of ['sean', 'anitta', 'shane', 'sam']) {
    await assertSucceeds(doc(as('sanishj@gmail.com'), `trackerData/${id}`).get());
  }
});
test('whole family reads the leaderboard; each writes only their own', async () => {
  await assertSucceeds(doc(as('theonlysamjohn@gmail.com'), 'leaderboard/shane').get());
  await assertSucceeds(doc(as('theonlysamjohn@gmail.com'), 'leaderboard/sam').set({ weekPct: 50 }));
  await assertFails(doc(as('theonlysamjohn@gmail.com'), 'leaderboard/sean').set({ weekPct: 120 }));
  await assertFails(doc(as('sanishj@gmail.com'), 'leaderboard/sam').set({ weekPct: 0 }));
});
test('allowedUsers: read only your own, nobody writes', async () => {
  await assertSucceeds(doc(as('john.anitta@gmail.com'), 'allowedUsers/john.anitta@gmail.com').get());
  await assertFails(doc(as('john.anitta@gmail.com'), 'allowedUsers/sanishj@gmail.com').get());
  await assertFails(doc(as('sanishj@gmail.com'), 'allowedUsers/sanishj@gmail.com').set({ memberId: 'sanish', role: 'admin' }));
  await assertFails(doc(as('onlyseanjohn@gmail.com'), 'allowedUsers/onlyseanjohn@gmail.com').set({ memberId: 'sean', role: 'admin' }));
});
test('strangers and signed-out visitors get nothing', async () => {
  const stranger = as('stranger@gmail.com');
  await assertFails(doc(stranger, 'trackerData/sean').get());
  await assertFails(doc(stranger, 'leaderboard/sean').get());
  await assertFails(doc(stranger, 'trackerData/stranger').set({ x: 1 }));
  await assertFails(env.unauthenticatedContext().firestore().doc('trackerData/sean').get());
  await assertFails(env.unauthenticatedContext().firestore().doc('leaderboard/sean').get());
});
test('an unverified email is refused even if it matches a family member', async () => {
  await assertFails(doc(as('onlyseanjohn@gmail.com', false), 'trackerData/sean').get());
});
