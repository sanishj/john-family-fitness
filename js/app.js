(function(){

  // This page is Sean's program: Sean edits it; the admin sees it read-only.
  // Shared setup (Firebase, emulator, -dev records, helpers) is in js/core.js.
  var PAGE_MEMBER = "sean";
  var SHARED_DOC_ID = Core.docIdFor(PAGE_MEMBER);
  var auth = Core.auth, db = Core.db, provider = Core.provider;
  var isoWeekKey = Core.isoWeekKey, localDateKey = Core.localDateKey, newId = Core.newId, showToast = Core.showToast;
  var BACKDATE_MAX_DAYS = Core.BACKDATE_MAX_DAYS;

  var state = { sessions: [], phase: "1", vj: {} };
  var currentUser = null;
  var unsubscribeDoc = null;

  function currentWeekKey(){ return isoWeekKey(new Date()); }
  function labelFor(day){ return { day1:'Day 1', day2:'Day 2', day3:'Day 3', day4:'Day 4' }[day] || day; }
  var DAY_ICONS = { day1: '\u{1F9B5}', day2: '\u{1F4AA}', day3: '\u26A1', day4: '\u{1F504}' };
  function iconFor(day){ return DAY_ICONS[day] || ''; }
  var DAY_ORDER = ['day1','day2','day3','day4'];

  // ---- Sessions: one entry per workout, stamped with when it really
  // happened (`at`) and when it was logged (`loggedAt`). Replaces the old
  // "<week>-<day>" completions map, which couldn't record a forgotten
  // check-in on its real date or repeat a day within a week. ----
  function sessionsNewestFirst(){
    return state.sessions.slice().sort(function(a, b){ return new Date(b.at) - new Date(a.at); });
  }
  function sessionsThisWeek(){
    var wk = currentWeekKey();
    return state.sessions.filter(function(s){ return isoWeekKey(new Date(s.at)) === wk; });
  }
  function latestThisWeekFor(day){
    var list = sessionsThisWeek().filter(function(s){ return s.slot === day; });
    list.sort(function(a, b){ return new Date(b.at) - new Date(a.at); });
    return list[0] || null;
  }

  // Which workout should he do next \u2014 based on the actual last one
  // completed (by real timestamp), not the calendar week or weekday.
  function nextUpDay(){
    var plan = sessionsNewestFirst().filter(function(s){ return s.kind === 'plan'; });
    if (!plan.length) return 'day1';
    var idx = DAY_ORDER.indexOf(plan[0].slot);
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
  // One-time conversion of the old completions map into sessions. The old
  // map itself stays in the stored record untouched, as a backup.
  function sessionsFromCompletions(raw){
    var norm = normalizeCompletions(raw);
    return Object.keys(norm).map(function(key){
      var rec = norm[key];
      var s = { id: 'legacy-' + key, kind: 'plan', slot: key.split('-').pop(), at: rec.at, loggedAt: rec.at, legacyKey: key };
      if (rec.approx) s.approx = true;
      return s;
    });
  }
  // Entries with no real captured time keep self-healing their date on
  // every load, exactly as the old completions did.
  function healSessions(list){
    return (list || []).filter(function(s){ return s && s.at; }).map(function(s){
      return (s.approx && s.legacyKey) ? Object.assign({}, s, { at: approxDateForKey(s.legacyKey) }) : s;
    });
  }

  // ---- UI enable/disable ----
  function setInteractive(enabled){
    document.querySelectorAll('.phase-btn').forEach(function(b){ b.disabled = !enabled; });
    document.querySelectorAll('.complete-btn').forEach(function(b){ b.disabled = !enabled; });
    document.querySelectorAll('.backdate').forEach(function(el){ el.style.display = enabled ? '' : 'none'; });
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
    document.querySelectorAll('.complete-btn[data-day]').forEach(function(btn){
      if (btn.dataset.pending === 'true') return; // leave "Saving..." alone mid-flight
      var day = btn.getAttribute('data-day');
      var done = !!latestThisWeekFor(day);
      btn.setAttribute('data-done', done ? 'true' : 'false');
      btn.innerHTML = done ? '<span class="check">✓</span>Completed — tap to undo' : '<span class="check">✓</span>Mark ' + labelFor(day) + ' complete';
    });
  }

  function updateStats(){
    document.getElementById('statWeek').textContent = sessionsThisWeek().length + ' / 4';
    document.getElementById('statTotal').textContent = state.sessions.length;
    var nu = nextUpDay();
    document.getElementById('statNextUp').textContent = iconFor(nu) + ' ' + labelFor(nu);
  }

  function renderActivityLog(){
    var el = document.getElementById('activityLog');
    if (!el) return;
    var entries = sessionsNewestFirst().slice(0, 12);
    if (!entries.length) {
      el.innerHTML = '<p style="color:var(--ink-soft);font-size:0.9rem;">No completed sessions logged yet.</p>';
      return;
    }
    var canEdit = currentRole === 'owner';
    el.innerHTML = entries.map(function(e){
      var d = new Date(e.at);
      var dateStr = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
      var whenStr = e.approx ? dateStr + ' (exact time not recorded)' : dateStr + ' · ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
      if (e.backdated) whenStr += ' <span class="log-tag">logged later</span>';
      var remove = canEdit ? '<button class="log-remove" type="button" data-id="' + e.id + '" title="Remove this entry" aria-label="Remove this entry">✕</button>' : '';
      return '<div class="log-row"><span class="log-day">' + iconFor(e.slot) + ' ' + labelFor(e.slot) + '</span><span class="log-when">' + whenStr + remove + '</span></div>';
    }).join('');
  }

  // Remove a mistaken entry from the activity log (owner only, asks first).
  document.getElementById('activityLog').addEventListener('click', function(ev){
    var btn = ev.target.closest('.log-remove');
    if (!btn || currentRole !== 'owner') return;
    var s = state.sessions.filter(function(x){ return x.id === btn.getAttribute('data-id'); })[0];
    if (!s) return;
    var when = new Date(s.at).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    if (!confirm('Remove ' + labelFor(s.slot) + ' on ' + when + ' from your log?')) return;
    var before = state.sessions;
    state.sessions = state.sessions.filter(function(x){ return x.id !== s.id; });
    render();
    saveState().then(function(){ showToast('Entry removed'); })
      .catch(function(){ state.sessions = before; render(); showToast("Couldn't save — check your connection"); });
  });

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

  // Built from actual completion timestamps, not the nominal Tue/Thu/Fri/Sat
  // slots — so a workout done on a swapped day (practice got cancelled, he
  // went to the gym instead) shows up on the real day, not the usual one.
  function buildCompletedDateSet(){
    var set = {};
    // Oldest first, so if two workouts share a date the later one's icon wins.
    sessionsNewestFirst().reverse().forEach(function(s){
      set[localDateKey(new Date(s.at))] = s.slot; // store which day-type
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

  function render(){ applyPhase(); refreshButtons(); updateStats(); renderToday(); updateVjInputs(); renderActivityLog(); renderCalendar(); checkPhaseSuggestion(); }

  // ---- Firestore save (owner only — viewers never call this because
  // their controls are disabled, but this guard is a backstop). Returns
  // a real promise so callers can show saving/saved/failed feedback. ----
  // merge:true so fields this version doesn't manage (the old `completions`
  // map, kept as a backup) are never wiped.
  // Sean's leaderboard line: weekly goal is 4 gym days; a vertical-jump
  // improvement over his Week 1 number earns a badge.
  function publishMine(){
    if (currentRole !== 'owner') return;
    var base = parseFloat(state.vj.vj1);
    var latest = ['vj12', 'vj8', 'vj4'].map(function(k){ return parseFloat(state.vj[k]); }).filter(function(n){ return !isNaN(n); })[0];
    var extra = { badges: [] };
    if (!isNaN(base) && latest > base) extra.badges.push({ icon: '🚀', label: 'Vertical jump +' + (latest - base).toFixed(1) + '"' });
    Core.publishSummary(PAGE_MEMBER, Core.computeSummary(state.sessions, [{ kind: 'plan', target: 4 }], extra));
  }

  function saveState(){
    if (!currentUser || currentRole !== 'owner') return Promise.reject(new Error('not owner'));
    return db.collection('trackerData').doc(SHARED_DOC_ID).set({
      sessions: state.sessions,
      phase: state.phase,
      vj: state.vj,
      startDate: state.startDate || null,
      dismissedPhaseSuggestion: state.dismissedPhaseSuggestion || null
    }, { merge: true }).then(function(r){ publishMine(); return r; });
  }

  // Shared by the Mark-complete buttons and the "another day" picker:
  // applies a change, shows Saving..., then a clear Saved/Failed result
  // (rolling back on failure) so a flaky connection is never silent.
  function commitChange(btn, mutate, okMsg){
    var before = state.sessions.slice();
    mutate();
    updateStats(); renderActivityLog(); renderCalendar();
    btn.dataset.pending = 'true';
    btn.disabled = true;
    var oldHtml = btn.innerHTML;
    btn.innerHTML = 'Saving…';
    return saveState().then(function(){
      btn.dataset.pending = 'false';
      btn.disabled = (currentRole !== 'owner');
      if (btn.classList.contains('complete-btn')) refreshButtons(); else btn.innerHTML = oldHtml;
      renderToday();
      showToast(okMsg);
      return true;
    }).catch(function(err){
      console.error('Save failed', err);
      state.sessions = before;
      updateStats(); renderActivityLog(); renderCalendar(); renderToday();
      btn.dataset.pending = 'false';
      btn.disabled = (currentRole !== 'owner');
      btn.innerHTML = '<span class="check">⚠</span>Not saved — tap to retry';
      showToast("Couldn't save — check your connection and try again");
      return false;
    });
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
  document.querySelectorAll('.complete-btn[data-day]').forEach(function(btn){
    var day = btn.getAttribute('data-day');

    btn.addEventListener('click', function(e){
      e.stopPropagation();
      if (btn.disabled || btn.dataset.pending === 'true') return;
      var existing = latestThisWeekFor(day);
      if (existing) {
        commitChange(btn, function(){
          state.sessions = state.sessions.filter(function(s){ return s.id !== existing.id; });
        }, labelFor(day) + ' marked incomplete');
      } else {
        var now = new Date().toISOString();
        commitChange(btn, function(){
          state.sessions.push({ id: newId(), kind: 'plan', slot: day, at: now, loggedAt: now });
        }, labelFor(day) + ' saved');
      }
    });

    btn.insertAdjacentElement('afterend', makeBackdate(function(){ return day; }));
  });

  // ---- "Did this on another day?" — log a forgotten workout on the
  // date/time it really happened (up to BACKDATE_MAX_DAYS back, never in
  // the future). Shared by each day card and the Today card; getDay()
  // says which day it logs. ----
  function makeBackdate(getDay){
    var wrap = document.createElement('div');
    wrap.className = 'backdate';
    wrap.style.display = currentRole === 'owner' ? '' : 'none';
    wrap.innerHTML =
      '<button type="button" class="backdate-link">Did this on another day?</button>' +
      '<div class="backdate-form" hidden>' +
        '<label>When did you do it?' +
          '<input type="datetime-local" class="backdate-input" name="whenDone"></label>' +
        '<div class="backdate-actions">' +
          '<button type="button" class="backdate-save auth-btn">Log it</button>' +
          '<button type="button" class="backdate-cancel suggest-dismiss">Cancel</button>' +
        '</div>' +
        '<p class="backdate-msg" role="status"></p>' +
      '</div>';

    var link = wrap.querySelector('.backdate-link');
    var form = wrap.querySelector('.backdate-form');
    var input = wrap.querySelector('.backdate-input');
    var save = wrap.querySelector('.backdate-save');
    var msg = wrap.querySelector('.backdate-msg');

    link.addEventListener('click', function(e){
      e.stopPropagation();
      var now = new Date();
      input.min = Core.toLocalInput(Core.earliestBackdate());
      input.max = Core.toLocalInput(now);
      input.value = Core.toLocalInput(now);
      msg.textContent = '';
      form.hidden = false;
      link.hidden = true;
    });
    wrap.querySelector('.backdate-cancel').addEventListener('click', function(e){
      e.stopPropagation();
      form.hidden = true;
      link.hidden = false;
    });
    save.addEventListener('click', function(e){
      e.stopPropagation();
      if (save.dataset.pending === 'true' || currentRole !== 'owner') return;
      // datetime-local values parse as local time, which is what we want.
      var when = input.value ? new Date(input.value) : null;
      var problem = Core.backdateProblem(when);
      if (problem) { msg.textContent = problem; return; }
      msg.textContent = '';
      var day = getDay();
      var at = when.toISOString();
      commitChange(save, function(){
        state.sessions.push({ id: newId(), kind: 'plan', slot: day, at: at, loggedAt: new Date().toISOString(), backdated: true });
      }, labelFor(day) + ' logged for ' + when.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }))
        .then(function(ok){
          if (!ok) { save.innerHTML = 'Log it'; return; }
          form.hidden = true;
          link.hidden = false;
          refreshButtons();
          renderToday();
        });
    });
    return wrap;
  }

  // ---- Today tab: this week at a glance + one big check-in button ----
  var todayDay = null;   // a day Sean picked instead of the next one up
  function dayTitle(day){
    var h = document.querySelector('.day-block[data-day="' + day + '"] .day-head h3');
    return h ? h.textContent : '';
  }
  function renderToday(){
    var box = document.getElementById('seanToday');
    if (!box) return;
    // Don't redraw under someone mid-save or mid-backdate.
    var busy = box.querySelector('[data-pending="true"]') || box.querySelector('.backdate-form:not([hidden])');
    var wk = sessionsThisWeek().length;
    document.getElementById('seanGoal').innerHTML = 'This week: <b>' + wk + ' of 4</b> gym days';
    document.getElementById('seanWeekStrip').innerHTML = Core.weekStripHtml(state.sessions, function(s){ return iconFor(s.slot); });
    document.getElementById('seanHi').textContent = currentRole === 'viewer' ? 'Sean’s week' : 'Hi Sean \u{1F44B}';
    if (window.Board) window.Board.fillMini();
    if (busy) return;

    var next = nextUpDay();
    var day = todayDay || next;
    var canLog = currentRole === 'owner';
    var opts = DAY_ORDER.map(function(d){
      return '<option value="' + d + '"' + (d === day ? ' selected' : '') + '>' + iconFor(d) + ' ' + labelFor(d) + ' · ' + Core.escapeHtml(dayTitle(d)) + (d === next ? ' (next up)' : '') + '</option>';
    }).join('');
    box.innerHTML =
      '<div class="next-card">' +
        '<div class="next-head"><span class="day-tag">' + iconFor(day) + ' ' + labelFor(day) + '</span><div><h3>' + Core.escapeHtml(dayTitle(day)) + '</h3></div></div>' +
        '<button class="complete-btn today-btn" type="button" id="seanTodayBtn"' + (canLog ? '' : ' disabled') + '><span class="check">✓</span>Log ' + labelFor(day) + ' done</button>' +
        '<div data-role="todayBackdate"></div>' +
        (day === next ? '' : '<p class="next-note">You picked a different day than the next one up (' + labelFor(next) + '). That’s fine — the rotation continues from whatever you log.</p>') +
        '<label class="slot-pick">Doing a different one? <select name="day" id="seanDaySelect"' + (canLog ? '' : ' disabled') + '>' + opts + '</select></label>' +
        '<a class="plan-link" href="#plan" data-open-day="' + day + '">See ' + labelFor(day) + '’s exercises →</a>' +
      '</div>';
    box.querySelector('[data-role="todayBackdate"]').appendChild(makeBackdate(function(){ return todayDay || nextUpDay(); }));
    box.querySelector('#seanDaySelect').addEventListener('change', function(ev){
      todayDay = ev.target.value === nextUpDay() ? null : ev.target.value;
      renderToday();
    });
    var tbtn = box.querySelector('#seanTodayBtn');
    tbtn.addEventListener('click', function(){
      if (tbtn.disabled || tbtn.dataset.pending === 'true') return;
      var d = todayDay || nextUpDay();
      var now = new Date().toISOString();
      commitChange(tbtn, function(){
        state.sessions.push({ id: newId(), kind: 'plan', slot: d, at: now, loggedAt: now });
      }, labelFor(d) + ' saved').then(function(ok){ if (ok) { todayDay = null; renderToday(); } });
    });
    // "See Day N's exercises" opens that day's card on the Plan tab.
    box.querySelector('.plan-link').addEventListener('click', function(){
      var d = this.getAttribute('data-open-day');
      var body = document.getElementById('body-' + d);
      var chev = document.querySelector('[data-toggle="' + d + '"] .chevron');
      if (body) body.classList.add('open');
      if (chev) chev.classList.add('open');
      setTimeout(function(){ var blk = document.querySelector('.day-block[data-day="' + d + '"]'); if (blk) blk.scrollIntoView(); }, 0);
    });
  }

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

  function showComingSoon(user){
    setInteractive(false);
    authRow.innerHTML = '<span>Signed in as ' + user.email + '</span><button class="auth-btn" id="signOutBtn">Sign out</button>';
    document.getElementById('signOutBtn').addEventListener('click', function(){ auth.signOut(); });
    gateCard.style.display = 'block';
    gateCard.innerHTML = '<b>Your own plan is coming soon.</b> This page is Sean\'s program \u2014 your section will appear here once it\'s ready.';
  }

  var authGeneration = 0;
  auth.onAuthStateChanged(function(user){
    if (unsubscribeDoc) { unsubscribeDoc(); unsubscribeDoc = null; }
    var gen = ++authGeneration;

    if (!user) {
      currentUser = null;
      currentRole = null;
      state = { sessions: [], phase: "1", vj: {} };
      render();
      showSignedOut();
      return;
    }

    Core.lookupMember(user).then(function(member){
      if (gen !== authGeneration) return; // signed out/in again meanwhile
      // Never show a previous account's data while deciding what this one sees.
      state = { sessions: [], phase: "1", vj: {} };
      render();

      var role = null;
      if (member && member.memberId === PAGE_MEMBER) role = 'owner';
      else if (member && member.role === 'admin') role = 'viewer';

      if (!member) {
        currentUser = null; currentRole = null;
        showWrongAccount(user.email);
        return;
      }
      if (!role) {
        currentUser = null; currentRole = null;
        showComingSoon(user);
        return;
      }

      currentUser = user;
      showSignedIn(user, role);
      listenToDoc(role);
    });
  });

  function listenToDoc(role){
    var docRef = db.collection('trackerData').doc(SHARED_DOC_ID);
    var published = false;
    unsubscribeDoc = docRef.onSnapshot(function(snap){
      var today = new Date().toISOString().slice(0, 10);
      if (snap.exists) {
        var data = snap.data();
        var needsMigration = !Array.isArray(data.sessions);
        var sessions = needsMigration ? sessionsFromCompletions(data.completions) : healSessions(data.sessions);
        var startDate = data.startDate;
        if (!startDate) {
          var dates = sessions.map(function(s){ return s.at; }).filter(Boolean).sort();
          startDate = dates.length ? dates[0].slice(0, 10) : today;
        }
        state = {
          sessions: sessions,
          phase: data.phase || "1",
          vj: data.vj || {},
          startDate: startDate,
          dismissedPhaseSuggestion: data.dismissedPhaseSuggestion || null
        };
        // Save the converted history once (owner only). The old
        // `completions` field is left in place untouched as a backup.
        if (needsMigration && role === 'owner') {
          saveState().then(function(){ console.info('Converted', sessions.length, 'old check-ins to the new history format'); })
            .catch(function(err){ console.error('History conversion not saved yet', err); });
        }
      } else if (role === 'owner') {
        state = { sessions: [], phase: "1", vj: {}, startDate: today, dismissedPhaseSuggestion: null };
        saveState().catch(function(err){ console.error('Could not create record', err); });
      } else {
        state = { sessions: [], phase: "1", vj: {}, startDate: null, dismissedPhaseSuggestion: null };
      }
      render();
      if (!published && snap.exists && role === 'owner') { published = true; publishMine(); }
    }, function(err){
      console.error('Listen failed', err);
      gateCard.style.display = 'block';
      gateCard.innerHTML = '<b>Could not load the saved data.</b> Check your Firestore security rules and config values.';
    });
  }

  render();
})();
