// Shared setup and helpers for every family member's page.
// Loaded before app.js (Sean's page) and member.js (everyone else).
(function(){

  // Firebase web config: a public project identifier, not a secret.
  // Real access control lives in firestore.rules.
  var firebaseConfig = {
    apiKey: "AIzaSyDMLB_9mw3Pbz3afvW89o4hiwAsTc2-lTE",
    authDomain: "sean-mb-dev-program.firebaseapp.com",
    projectId: "sean-mb-dev-program",
    storageBucket: "sean-mb-dev-program.firebasestorage.app",
    messagingSenderId: "371232304001",
    appId: "1:371232304001:web:45a98b273253b929b4d680"
  };

  // Local testing (localhost) uses "<member>-dev" records so test clicks
  // never touch real history. ?emulator=1 on localhost talks to the local
  // Firebase emulator instead (fake accounts, fake data).
  var IS_LOCAL = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  var USE_EMULATOR = IS_LOCAL && /[?&]emulator=1\b/.test(location.search);

  firebase.initializeApp(firebaseConfig);
  var auth = firebase.auth();
  var db = firebase.firestore();
  var provider = new firebase.auth.GoogleAuthProvider();

  if (USE_EMULATOR) {
    auth.useEmulator('http://127.0.0.1:9099');
    db.useEmulator('127.0.0.1', 8080);
  } else {
    // Keep working (and queue writes) through flaky gym wifi/cell signal —
    // this is the main fix for "sometimes marking complete doesn't stick."
    // (Skipped for the emulator so fake data never lands in the real cache.)
    db.enablePersistence().catch(function(err){
      console.warn('Offline persistence not enabled:', err.code);
    });
  }

  if (IS_LOCAL) {
    var badge = document.createElement('div');
    badge.className = 'test-badge';
    badge.textContent = USE_EMULATOR ? 'EMULATOR (-dev records)' : 'TEST DATA (-dev records)';
    document.body.appendChild(badge);
  }

  function docIdFor(memberId){ return IS_LOCAL ? memberId + '-dev' : memberId; }

  // Who is this? allowedUsers/{email} = { memberId, role }. Cached per
  // signed-in user so both page controllers share one lookup.
  var lookupCache = { uid: null, promise: null };
  function lookupMember(user){
    if (lookupCache.uid !== user.uid) {
      lookupCache.uid = user.uid;
      lookupCache.promise = db.collection('allowedUsers').doc(user.email).get()
        .then(function(snap){ return snap.exists ? snap.data() : null; })
        .catch(function(err){ console.warn('allowedUsers lookup failed', err.code); return null; });
    }
    return lookupCache.promise;
  }

  function isoWeekKey(d){
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    var yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
    var weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return d.getUTCFullYear() + '-W' + String(weekNo).padStart(2,'0');
  }
  function localDateKey(d){ return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function newId(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function toLocalInput(d){
    var p = function(n){ return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function escapeHtml(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }

  var BACKDATE_MAX_DAYS = 7;
  function earliestBackdate(){
    var d = new Date(); d.setDate(d.getDate() - BACKDATE_MAX_DAYS); d.setHours(0, 0, 0, 0); return d;
  }
  // Returns an error message, or null if `when` is an allowed workout time.
  function backdateProblem(when){
    if (!when || isNaN(when.getTime())) return 'Pick a date and time first.';
    if (when.getTime() > Date.now() + 60000) return "That's in the future — pick when you actually did it.";
    if (when < earliestBackdate()) return 'You can log up to ' + BACKDATE_MAX_DAYS + ' days back.';
    return null;
  }

  var toastTimer = null;
  function showToast(msg){
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ el.classList.remove('show'); }, 2400);
  }

  window.Core = {
    auth: auth, db: db, provider: provider,
    IS_LOCAL: IS_LOCAL, USE_EMULATOR: USE_EMULATOR,
    docIdFor: docIdFor, lookupMember: lookupMember,
    isoWeekKey: isoWeekKey, localDateKey: localDateKey, newId: newId,
    toLocalInput: toLocalInput, escapeHtml: escapeHtml,
    BACKDATE_MAX_DAYS: BACKDATE_MAX_DAYS, earliestBackdate: earliestBackdate, backdateProblem: backdateProblem,
    showToast: showToast
  };
})();
