(function(){

  // =====================================================================
  // 1) PASTE YOUR FIREBASE CONFIG HERE (from Firebase console ->
  //    Project Settings -> Your apps -> Web app). Replace every value.
  // =====================================================================
  var firebaseConfig = {
    apiKey: "AIzaSyDMLB_9mw3Pbz3afvW89o4hiwAsTc2-lTE",
    authDomain: "sean-mb-dev-program.firebaseapp.com",
    projectId: "sean-mb-dev-program",
    storageBucket: "sean-mb-dev-program.firebasestorage.app",
    messagingSenderId: "371232304001",
    appId: "1:371232304001:web:45a98b273253b929b4d680"
  };

  // =====================================================================
  // 2) Sean's account can sign in AND edit (check off days, change phase,
  //    log jump numbers). Anyone listed in VIEWER_EMAILS can sign in and
  //    see live progress, but cannot change anything \u2014 enforced here
  //    AND in the Firestore security rule.
  // =====================================================================
  var OWNER_EMAIL = "onlyseanjohn@gmail.com";
  var VIEWER_EMAILS = ["sanishj@gmail.com"];
  // Local testing (localhost) uses a separate "sean-dev" record so test
  // clicks never touch Sean's real history. The live site always uses "sean".
  var IS_LOCAL = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  var SHARED_DOC_ID = IS_LOCAL ? "sean-dev" : "sean"; // one shared record both of you read from
  if (IS_LOCAL) {
    var badge = document.createElement('div');
    badge.className = 'test-badge';
    badge.textContent = 'TEST DATA (sean-dev)';
    document.body.appendChild(badge);
  }

  firebase.initializeApp(firebaseConfig);
  var auth = firebase.auth();
  var db = firebase.firestore();
  var provider = new firebase.auth.GoogleAuthProvider();

  // Keep working (and queue writes) through flaky gym wifi/cell signal \u2014
  // this is the main fix for "sometimes marking complete doesn't stick."
  db.enablePersistence().catch(function(err){
    console.warn('Offline persistence not enabled:', err.code);
  });

  var state = { completions: {}, phase: "1", vj: {} };
  var currentUser = null;
  var unsubscribeDoc = null;

  function isoWeekKey(d){
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    var yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
    var weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return d.getUTCFullYear() + '-W' + String(weekNo).padStart(2,'0');
  }
  var currentWeek = isoWeekKey(new Date());
  function completionKey(day){ return currentWeek + '-' + day; }
  function labelFor(day){ return { day1:'Day 1', day2:'Day 2', day3:'Day 3', day4:'Day 4' }[day] || day; }
  var DAY_ICONS = { day1: '\u{1F9B5}', day2: '\u{1F4AA}', day3: '\u26A1', day4: '\u{1F504}' };
  function iconFor(day){ return DAY_ICONS[day] || ''; }
  var DAY_ORDER = ['day1','day2','day3','day4'];

  // Which workout should he do next \u2014 based on the actual last one
  // completed (by real timestamp), not the calendar week or weekday.
  function nextUpDay(){
    var latest = null, latestAt = null;
    Object.keys(state.completions).forEach(function(key){
      var rec = state.completions[key];
      var at = (rec === true) ? approxDateForKey(key) : (rec && rec.at);
      if (isDone(rec) && at && (!latestAt || new Date(at) > new Date(latestAt))) {
        latestAt = at;
        latest = key.split('-').pop();
      }
    });
    if (!latest) return 'day1';
    var idx = DAY_ORDER.indexOf(latest);
    return DAY_ORDER[(idx + 1) % DAY_ORDER.length];
  }

  // ---- Legacy data support: earlier versions stored a completed day as
  // plain `true` with no timestamp. These helpers recognize that old
  // format and estimate a date for it, so nothing from before gets lost. ----
  var DAY_OFFSET_FROM_MONDAY = { day1: 1, day2: 3, day3: 4, day4: 5 }; // Tue/Thu/Fri/Sat
  function mondayOfIsoWeek(year, week){
    // Local-time construction (not UTC) so this matches the calendar
    // grid and date keys elsewhere, which are all local-time too.
    var jan4 = new Date(year, 0, 4);
    var jan4Dow = jan4.getDay() || 7;
    return new Date(year, 0, 4 - jan4Dow + 1 + (week - 1) * 7);
  }
  function approxDateForKey(key){
    var parts = key.split('-'); // ["2026","W05","day1"]
    var year = parseInt(parts[0], 10);
    var week = parseInt(parts[1].slice(1), 10);
    var offset = DAY_OFFSET_FROM_MONDAY[parts[2]] || 0;
    var d = mondayOfIsoWeek(year, week);
    d.setDate(d.getDate() + offset);
    d.setHours(12, 0, 0, 0); // anchor at local noon so storing/reading back never crosses a day boundary
    return d.toISOString();
  }
  function normalizeCompletions(raw){
    var out = {};
    Object.keys(raw || {}).forEach(function(key){
      var rec = raw[key];
      if (rec === true) {
        out[key] = { done: true, at: approxDateForKey(key), approx: true };
      } else if (rec && rec.done) {
        // approx-flagged entries have no real captured time, so it's
        // always safe (and necessary, to self-heal past bad values) to
        // recompute them fresh rather than trust whatever was last saved.
        out[key] = rec.approx ? { done: true, at: approxDateForKey(key), approx: true } : rec;
      }
    });
    return out;
  }

  // ---- UI enable/disable ----
  function setInteractive(enabled){
    document.querySelectorAll('.phase-btn').forEach(function(b){ b.disabled = !enabled; });
    document.querySelectorAll('.complete-btn').forEach(function(b){ b.disabled = !enabled; });
    document.querySelectorAll('.vj-cell input').forEach(function(i){ i.disabled = !enabled; });
  }

  function applyPhase(){
    document.querySelectorAll('.phase-btn').forEach(function(btn){
      btn.setAttribute('data-active', btn.getAttribute('data-phase') === state.phase ? 'true' : 'false');
    });
    document.querySelectorAll('.reps').forEach(function(el){
      var isActive = el.getAttribute('data-phase') === state.phase;
      el.classList.toggle('active', isActive);
      el.classList.remove('p1','p2','p3');
      if (isActive) el.classList.add('p' + state.phase);
    });
  }

  function isDone(rec){ return rec === true || !!(rec && rec.done); }

  function refreshButtons(){
    document.querySelectorAll('.complete-btn').forEach(function(btn){
      if (btn.dataset.pending === 'true') return; // leave "Saving..." alone mid-flight
      var day = btn.getAttribute('data-day');
      var done = isDone(state.completions[completionKey(day)]);
      btn.setAttribute('data-done', done ? 'true' : 'false');
      btn.innerHTML = done ? '<span class="check">✓</span>Completed — tap to undo' : '<span class="check">✓</span>Mark ' + labelFor(day) + ' complete';
    });
  }

  function updateStats(){
    var days = ['day1','day2','day3','day4'];
    var doneThisWeek = 0;
    days.forEach(function(d){ if (isDone(state.completions[completionKey(d)])) doneThisWeek++; });
    document.getElementById('statWeek').textContent = doneThisWeek + ' / 4';
    var total = 0;
    Object.keys(state.completions).forEach(function(k){ if (isDone(state.completions[k])) total++; });
    document.getElementById('statTotal').textContent = total;
    var nu = nextUpDay();
    document.getElementById('statNextUp').textContent = iconFor(nu) + ' ' + labelFor(nu);
  }

  function renderActivityLog(){
    var el = document.getElementById('activityLog');
    if (!el) return;
    var entries = [];
    Object.keys(state.completions).forEach(function(key){
      var rec = state.completions[key];
      var at = (rec === true) ? approxDateForKey(key) : (rec && rec.at);
      if (isDone(rec) && at) {
        var day = key.split('-').pop();
        entries.push({ day: day, at: at, approx: (rec === true) || !!(rec && rec.approx) });
      }
    });
    entries.sort(function(a,b){ return new Date(b.at) - new Date(a.at); });
    entries = entries.slice(0, 12);
    if (!entries.length) {
      el.innerHTML = '<p style="color:var(--ink-soft);font-size:0.9rem;">No completed sessions logged yet.</p>';
      return;
    }
    el.innerHTML = entries.map(function(e){
      var d = new Date(e.at);
      var dateStr = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
      var whenStr = e.approx ? dateStr + ' (exact time not recorded)' : dateStr + ' · ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
      return '<div class="log-row"><span class="log-day">' + iconFor(e.day) + ' ' + labelFor(e.day) + '</span><span class="log-when">' + whenStr + '</span></div>';
    }).join('');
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

  function updateVjInputs(){
    ['vj1','vj4','vj8','vj12'].forEach(function(id){
      var el = document.getElementById(id);
      if (el && state.vj[id] !== undefined) el.value = state.vj[id];
    });
    updateVjDelta();
  }
  function updateVjDelta(){
    var base = parseFloat(state.vj.vj1);
    var latestKey = ['vj12','vj8','vj4'].find(function(k){ return state.vj[k] !== undefined && state.vj[k] !== ''; });
    var el = document.getElementById('vjDelta');
    if (!el) return;
    if (isNaN(base) || !latestKey) { el.textContent = ''; return; }
    var latest = parseFloat(state.vj[latestKey]);
    if (isNaN(latest)) { el.textContent = ''; return; }
    var delta = latest - base;
    var sign = delta >= 0 ? '+' : '';
    el.innerHTML = 'Change from Week 1 baseline: <b>' + sign + delta.toFixed(1) + '"</b>';
  }

  // ---- Calendar ----
  var calMonthOffset = 0;
  var DOW_TO_DAY = { 2: 'day1', 4: 'day2', 5: 'day3', 6: 'day4' }; // Tue/Thu/Fri/Sat

  function localDateKey(d){ return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  // Built from actual completion timestamps, not the nominal Tue/Thu/Fri/Sat
  // slots — so a workout done on a swapped day (practice got cancelled, he
  // went to the gym instead) shows up on the real day, not the usual one.
  function buildCompletedDateSet(){
    var set = {};
    Object.keys(state.completions).forEach(function(key){
      var rec = state.completions[key];
      var at = (rec === true) ? approxDateForKey(key) : (rec && rec.at);
      if (isDone(rec) && at) set[localDateKey(new Date(at))] = key.split('-').pop(); // store which day-type
    });
    return set;
  }

  function renderCalendar(){
    var grid = document.getElementById('calGrid');
    var label = document.getElementById('calMonthLabel');
    if (!grid || !label) return;

    var base = new Date();
    var viewDate = new Date(base.getFullYear(), base.getMonth() + calMonthOffset, 1);
    var year = viewDate.getFullYear();
    var month = viewDate.getMonth();
    label.textContent = viewDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

    var firstDow = new Date(year, month, 1).getDay();
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var today = new Date(); today.setHours(0,0,0,0);
    var completedSet = buildCompletedDateSet();

    var html = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(function(d){
      return '<div class="cal-dow">' + d + '</div>';
    }).join('');

    for (var i = 0; i < firstDow; i++) html += '<div class="cal-cell cal-blank"></div>';

    for (var day = 1; day <= daysInMonth; day++) {
      var d = new Date(year, month, day);
      var dow = d.getDay();
      var isToday = d.getTime() === today.getTime();
      var cls = 'cal-cell';
      var content = String(day);

      var completedDay = completedSet[localDateKey(d)];
      if (completedDay) {
        cls += ' cal-gym-done'; content = iconFor(completedDay);
      } else if (dow === 0 || dow === 1 || dow === 3) {
        cls += dow === 0 ? ' cal-rest' : ' cal-practice';
      } else if (DOW_TO_DAY[dow]) {
        if (d.getTime() > today.getTime()) { cls += ' cal-gym-future'; }
        else { cls += ' cal-gym-pending'; }
      }
      if (isToday) cls += ' cal-today';

      html += '<div class="' + cls + '" title="' + d.toDateString() + '">' + content + '</div>';
    }
    grid.innerHTML = html;
  }

  var calPrevBtn = document.getElementById('calPrev');
  var calNextBtn = document.getElementById('calNext');
  if (calPrevBtn) calPrevBtn.addEventListener('click', function(){ calMonthOffset--; renderCalendar(); });
  if (calNextBtn) calNextBtn.addEventListener('click', function(){ calMonthOffset++; renderCalendar(); });

  // ---- Phase suggestion (a nudge, never automatic — missed sessions
  // shouldn't silently push someone into harder plyometrics) ----
  function suggestedPhase(){
    if (!state.startDate) return null;
    var start = new Date(state.startDate + 'T00:00:00');
    var diffDays = Math.floor((new Date() - start) / 86400000);
    var weekNum = Math.floor(diffDays / 7) + 1;
    if (weekNum >= 9) return '3';
    if (weekNum >= 5) return '2';
    return '1';
  }

  function checkPhaseSuggestion(){
    var banner = document.getElementById('phaseSuggestBanner');
    if (!banner) return;
    var suggestion = suggestedPhase();
    var show = suggestion
      && parseInt(suggestion, 10) > parseInt(state.phase, 10)
      && suggestion !== state.dismissedPhaseSuggestion;
    if (show) {
      banner.style.display = 'flex';
      document.getElementById('phaseSuggestText').textContent =
        'Based on your start date, you\u2019re probably ready for Phase ' + suggestion + ' \u2014 but only switch if the sessions have actually been happening.';
      document.getElementById('phaseSuggestSwitch').setAttribute('data-target', suggestion);
      document.getElementById('phaseSuggestDismiss').setAttribute('data-target', suggestion);
    } else {
      banner.style.display = 'none';
    }
  }

  var phaseSwitchBtn = document.getElementById('phaseSuggestSwitch');
  var phaseDismissBtn = document.getElementById('phaseSuggestDismiss');
  if (phaseSwitchBtn) phaseSwitchBtn.addEventListener('click', function(){
    if (currentRole !== 'owner') return;
    state.phase = phaseSwitchBtn.getAttribute('data-target');
    state.dismissedPhaseSuggestion = null;
    applyPhase();
    checkPhaseSuggestion();
    saveState().then(function(){ showToast('Switched to Phase ' + state.phase); })
      .catch(function(){ showToast("Couldn't save — check your connection"); });
  });
  if (phaseDismissBtn) phaseDismissBtn.addEventListener('click', function(){
    if (currentRole !== 'owner') { document.getElementById('phaseSuggestBanner').style.display = 'none'; return; }
    state.dismissedPhaseSuggestion = phaseDismissBtn.getAttribute('data-target');
    checkPhaseSuggestion();
    saveState().catch(function(){});
  });

  function render(){ applyPhase(); refreshButtons(); updateStats(); updateVjInputs(); renderActivityLog(); renderCalendar(); checkPhaseSuggestion(); }

  // ---- Firestore save (owner only — viewers never call this because
  // their controls are disabled, but this guard is a backstop). Returns
  // a real promise so callers can show saving/saved/failed feedback. ----
  function saveState(){
    if (!currentUser || currentRole !== 'owner') return Promise.reject(new Error('not owner'));
    return db.collection('trackerData').doc(SHARED_DOC_ID).set(state, { merge: false });
  }

  // ---- Day accordions (always available, even signed out) ----
  document.querySelectorAll('[data-toggle]').forEach(function(head){
    head.addEventListener('click', function(){
      var key = head.getAttribute('data-toggle');
      var body = document.getElementById('body-' + key);
      var chevron = head.querySelector('.chevron');
      var isOpen = body.classList.toggle('open');
      chevron.classList.toggle('open', isOpen);
    });
  });
  (function(){
    var firstBody = document.getElementById('body-day1');
    var firstHead = document.querySelector('[data-toggle="day1"] .chevron');
    if (firstBody) firstBody.classList.add('open');
    if (firstHead) firstHead.classList.add('open');
  })();

  // ---- Phase buttons ----
  document.querySelectorAll('.phase-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      if (btn.disabled) return;
      state.phase = btn.getAttribute('data-phase');
      applyPhase();
      saveState()
        .then(function(){ showToast('Phase saved'); })
        .catch(function(){ showToast("Couldn't save — check your connection"); });
    });
  });

  // ---- Complete buttons ----
  // Shows Saving... immediately, then a clear Saved/Failed result, so a
  // flaky connection is visible instead of silently not sticking.
  document.querySelectorAll('.complete-btn').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.stopPropagation();
      if (btn.disabled || btn.dataset.pending === 'true') return;

      var day = btn.getAttribute('data-day');
      var key = completionKey(day);
      var wasDone = isDone(state.completions[key]);

      if (wasDone) {
        delete state.completions[key];
      } else {
        state.completions[key] = { done: true, at: new Date().toISOString() };
      }
      updateStats();
      renderActivityLog();

      btn.dataset.pending = 'true';
      btn.disabled = true;
      btn.innerHTML = 'Saving…';

      saveState().then(function(){
        btn.dataset.pending = 'false';
        btn.disabled = (currentRole !== 'owner');
        refreshButtons();
        showToast((wasDone ? labelFor(day) + ' marked incomplete' : labelFor(day) + ' saved'));
      }).catch(function(err){
        console.error('Save failed', err);
        btn.dataset.pending = 'false';
        btn.disabled = (currentRole !== 'owner');
        btn.innerHTML = '<span class="check">⚠</span>Not saved — tap to retry';
        showToast("Couldn't save — check your connection and try again");
      });
    });
  });

  // ---- Vertical jump inputs (debounced so it doesn't save on every keystroke) ----
  var vjSaveTimers = {};
  ['vj1','vj4','vj8','vj12'].forEach(function(id){
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', function(){
      if (el.disabled) return;
      state.vj[id] = el.value;
      updateVjDelta();
      clearTimeout(vjSaveTimers[id]);
      vjSaveTimers[id] = setTimeout(function(){
        saveState()
          .then(function(){ showToast('Vertical jump saved'); })
          .catch(function(){ showToast("Couldn't save — check your connection"); });
      }, 700);
    });
  });

  // ---- Auth ----
  var authRow = document.getElementById('authRow');
  var gateCard = document.getElementById('gateCard');
  var signInBtn = document.getElementById('signInBtn');
  var currentRole = null; // 'owner' or 'viewer'

  signInBtn.addEventListener('click', function(){
    auth.signInWithPopup(provider).catch(function(err){
      console.error(err);
      alert('Sign-in failed: ' + err.message);
    });
  });

  function showSignedOut(){
    setInteractive(false);
    authRow.innerHTML = '<button class="auth-btn google" id="signInBtn">Sign in with Google</button>';
    document.getElementById('signInBtn').addEventListener('click', function(){
      auth.signInWithPopup(provider).catch(function(err){ alert('Sign-in failed: ' + err.message); });
    });
    gateCard.style.display = 'block';
    gateCard.innerHTML = '<b>Sign in to track your progress.</b> You can still read the full program below without signing in.';
    document.getElementById('statWeek').textContent = '– / 4';
    document.getElementById('statTotal').textContent = '–';
  }

  function showWrongAccount(email){
    setInteractive(false);
    authRow.innerHTML = '<span>Not authorized: ' + email + '</span><button class="auth-btn" id="wrongAccountSignOut">Sign out</button>';
    document.getElementById('wrongAccountSignOut').addEventListener('click', function(){ auth.signOut(); });
    gateCard.style.display = 'block';
    gateCard.innerHTML = '<b>This tracker isn\'t set up for ' + email + '.</b> Click "Sign out" above, then sign in with an approved account instead.';
  }

  function showSignedIn(user, role){
    currentRole = role;
    setInteractive(role === 'owner');
    var label = role === 'owner' ? 'Signed in as ' + user.email : 'Viewing (read-only) as ' + user.email;
    authRow.innerHTML = '<span>' + label + '</span><button class="auth-btn" id="signOutBtn">Sign out</button>';
    document.getElementById('signOutBtn').addEventListener('click', function(){ auth.signOut(); });
    if (role === 'viewer') {
      gateCard.style.display = 'block';
      gateCard.innerHTML = '<b>Read-only view.</b> Only Sean\'s account can check off days or edit entries here \u2014 you\'re seeing his live progress.';
    } else {
      gateCard.style.display = 'none';
    }
  }

  auth.onAuthStateChanged(function(user){
    if (unsubscribeDoc) { unsubscribeDoc(); unsubscribeDoc = null; }

    if (!user) {
      currentUser = null;
      currentRole = null;
      state = { completions: {}, phase: "1", vj: {} };
      render();
      showSignedOut();
      return;
    }

    var role = null;
    if (user.email === OWNER_EMAIL) role = 'owner';
    else if (VIEWER_EMAILS.indexOf(user.email) !== -1) role = 'viewer';

    if (!role) {
      currentUser = null;
      currentRole = null;
      showWrongAccount(user.email);
      return;
    }

    currentUser = user;
    showSignedIn(user, role);

    var docRef = db.collection('trackerData').doc(SHARED_DOC_ID);
    unsubscribeDoc = docRef.onSnapshot(function(snap){
      if (snap.exists) {
        var data = snap.data();
        var normalized = normalizeCompletions(data.completions);
        var startDate = data.startDate;
        if (!startDate) {
          var dates = Object.keys(normalized).map(function(k){ return normalized[k].at; }).filter(Boolean).sort();
          startDate = dates.length ? dates[0].slice(0, 10) : new Date().toISOString().slice(0, 10);
        }
        state = {
          completions: normalized,
          phase: data.phase || "1",
          vj: data.vj || {},
          startDate: startDate,
          dismissedPhaseSuggestion: data.dismissedPhaseSuggestion || null
        };
      } else if (role === 'owner') {
        state = { completions: {}, phase: "1", vj: {}, startDate: new Date().toISOString().slice(0, 10), dismissedPhaseSuggestion: null };
        docRef.set(state);
      } else {
        state = { completions: {}, phase: "1", vj: {}, startDate: null, dismissedPhaseSuggestion: null };
      }
      render();
    }, function(err){
      console.error('Listen failed', err);
      gateCard.style.display = 'block';
      gateCard.innerHTML = '<b>Could not load the saved data.</b> Check your Firestore security rules and config values.';
    });
  });

  render();
})();
