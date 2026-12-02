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

  // ---- Leaderboard summary ----------------------------------------------
  // Score for one week = credit / sum of targets, capped at 120%.
  // Credit = each goal's count up to its target, plus half a session for
  // every extra (sessions beyond a target, and anything outside the goals
  // like freestyle or fun). So hitting your own goal = 100%, and extra
  // effort can add up to 20% more but can't run away with it.
  var PCT_CAP = 120;
  function weekPct(weekSessions, goals){
    var targetSum = 0, credit = 0, used = 0;
    goals.forEach(function(g){
      var n = weekSessions.filter(function(s){ return s.kind === g.kind; }).length;
      targetSum += g.target;
      credit += Math.min(n, g.target);
      used += Math.min(n, g.target);
    });
    credit += 0.5 * (weekSessions.length - used);
    if (!targetSum) return 0;
    return Math.min(PCT_CAP, Math.round(100 * credit / targetSum));
  }
  function addWeeks(d, n){ var x = new Date(d); x.setDate(x.getDate() + 7 * n); return x; }
  // Month a week belongs to = the month of its Thursday (ISO convention).
  function weekMonthKey(d){
    var x = new Date(d); var dow = x.getDay() || 7; x.setDate(x.getDate() + 4 - dow);
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0');
  }
  var SESSION_BADGES = [[100, '\u{1F4AF}', '100 sessions'], [50, '\u{1F947}', '50 sessions'], [25, '\u{1F948}', '25 sessions'], [10, '\u{1F949}', '10 sessions'], [1, '\u{1F389}', 'First workout']];

  function computeSummary(sessions, goals, extra){
    var now = new Date();
    var byWeek = {};
    sessions.forEach(function(s){ var k = isoWeekKey(new Date(s.at)); (byWeek[k] = byWeek[k] || []).push(s); });
    var pctFor = function(d){ return weekPct(byWeek[isoWeekKey(d)] || [], goals); };

    // Consecutive weeks at 100%+ ending with last week, and the best run ever.
    var streak = 0;
    for (var i = 1; i < 260 && pctFor(addWeeks(now, -i)) >= 100; i++) streak++;
    var earliest = sessions.reduce(function(m, s){ return (!m || s.at < m) ? s.at : m; }, null);
    var best = 0, run = 0;
    if (earliest) {
      var nowKey = isoWeekKey(now);
      for (var d = new Date(earliest); isoWeekKey(d) <= nowKey; d = addWeeks(d, 1)) {
        run = pctFor(d) >= 100 ? run + 1 : 0;
        best = Math.max(best, run);
      }
    }

    // Average weekly % per month, completed weeks only (this month and last).
    var months = {};
    for (var w = 1; w <= 10; w++) {
      var wd = addWeeks(now, -w), mk = weekMonthKey(wd);
      if (earliest && isoWeekKey(wd) < isoWeekKey(new Date(earliest))) break;
      (months[mk] = months[mk] || []).push(pctFor(wd));
    }
    var thisMonth = weekMonthKey(now), lastMonth = weekMonthKey(addWeeks(now, -5));
    var monthAvg = {};
    [thisMonth, lastMonth].forEach(function(k){
      var arr = months[k];
      if (arr && arr.length) monthAvg[k] = Math.round(arr.reduce(function(a, b){ return a + b; }, 0) / arr.length);
    });

    var badges = [];
    var sb = SESSION_BADGES.filter(function(b){ return sessions.length >= b[0]; })[0];
    if (sb) badges.push({ icon: sb[1], label: sb[2] });
    if (best >= 8) badges.push({ icon: '⚡', label: '8-week streak' });
    else if (best >= 4) badges.push({ icon: '\u{1F525}', label: '4-week streak' });
    (extra && extra.badges || []).forEach(function(b){ badges.push(b); });

    return {
      weekKey: isoWeekKey(now),
      weekPct: pctFor(now),
      streakThroughLastWeek: streak,
      bestStreak: best,
      total: sessions.length,
      monthAvg: monthAvg,
      badges: badges,
      updatedAt: now.toISOString()
    };
  }

  // Each person writes only their own summary (enforced by firestore.rules).
  function publishSummary(memberId, summary){
    return db.collection('leaderboard').doc(docIdFor(memberId)).set(summary)
      .catch(function(err){ console.warn('Leaderboard update failed', err.code || err); });
  }

  // Mon–Sun circles for the current week, each showing the icon of the last
  // thing logged that day (iconFor(session)); today gets a ring.
  function weekStripHtml(sessions, iconFor){
    var now = new Date();
    var monday = new Date(now); monday.setHours(0, 0, 0, 0);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    var byDay = {};
    sessions.slice().sort(function(a, b){ return new Date(a.at) - new Date(b.at); })
      .forEach(function(s){ byDay[localDateKey(new Date(s.at))] = iconFor(s); });
    var html = '';
    for (var i = 0; i < 7; i++) {
      var d = new Date(monday); d.setDate(monday.getDate() + i);
      var icon = byDay[localDateKey(d)];
      var isToday = localDateKey(d) === localDateKey(now);
      var label = d.toLocaleDateString(undefined, { weekday: 'short' });
      html += '<li class="wk-day' + (icon ? ' done' : '') + (isToday ? ' today' : '') + (d > now && !isToday ? ' future' : '') + '"' +
        ' aria-label="' + escapeHtml(d.toLocaleDateString(undefined, { weekday: 'long' }) + (icon ? ': done' : '')) + '">' +
        '<span class="wk-dot" aria-hidden="true">' + (icon || '') + '</span><span class="wk-name" aria-hidden="true">' + escapeHtml(label.slice(0, 2)) + '</span></li>';
    }
    return '<ol class="week-strip">' + html + '</ol>';
  }

  window.Core = {
    weekStripHtml: weekStripHtml,
    weekPct: weekPct, computeSummary: computeSummary, publishSummary: publishSummary, weekMonthKey: weekMonthKey, addWeeks: addWeeks,
    auth: auth, db: db, provider: provider,
    IS_LOCAL: IS_LOCAL, USE_EMULATOR: USE_EMULATOR,
    docIdFor: docIdFor, lookupMember: lookupMember,
    isoWeekKey: isoWeekKey, localDateKey: localDateKey, newId: newId,
    toLocalInput: toLocalInput, escapeHtml: escapeHtml,
    BACKDATE_MAX_DAYS: BACKDATE_MAX_DAYS, earliestBackdate: earliestBackdate, backdateProblem: backdateProblem,
    showToast: showToast
  };
})();
