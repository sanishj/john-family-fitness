// Page for every family member except Sean (whose page is the static
// program driven by app.js). Draws the member's plan from plans/<id>.js,
// logs sessions to trackerData/<id>, and gives the admin a switcher to
// view everyone read-only.
(function(){
  var C = window.Core, PLANS = window.PLANS || {};
  var esc = C.escapeHtml;
  var bar = document.getElementById('familyBar');
  var page = document.getElementById('memberPage');
  var seanPage = document.getElementById('seanPage');
  var welcome = document.getElementById('welcome');
  var loadingNote = document.getElementById('loadingNote');

  // ---- who's signed in, and what are we showing ----
  var me = null;          // { memberId, role } of the signed-in person
  var viewing = null;     // memberId whose page is shown, or 'sean'
  var plan = null;        // PLANS[viewing]
  var canEdit = false;    // only on your own page
  var state = null;       // { sessions, phase, startDate, dismissedPhaseSuggestion }
  var unsub = null;
  var ui = { activity: null, slot: null, calOffset: 0 };
  var authGen = 0;
  var saving = false;

  var NUMBER_WORDS = { 2: 'two', 3: 'three', 4: 'four', 5: 'five' };
  function planLocations(){ return plan.activities.filter(function(a){ return a.kind === 'plan'; }); }

  var MEMBER_LABELS = { sanish: 'Sanish', sean: 'Sean', anitta: 'Anitta', shane: 'Shane', sam: 'Sam', annie: 'Annie' };

  C.auth.onAuthStateChanged(function(user){
    var gen = ++authGen;
    stopListening();
    if (!user) { me = null; bar.hidden = true; showWelcome(null); return; }
    C.lookupMember(user).then(function(member){
      if (gen !== authGen) return;
      me = member;
      if (!member) {
        bar.hidden = true;
        showWelcome('John Family Fitness isn’t set up for ' + user.email + '. Sign out, then sign in with the Google account the family set up for you.', true);
        return;
      }
      var own = PLANS[member.memberId] ? member.memberId : null;
      if (member.role === 'admin') {
        var saved = null;
        try { saved = localStorage.getItem('familyView'); } catch (e) {}
        var start = (saved && (saved === 'sean' || PLANS[saved])) ? saved : (own || 'sean');
        renderBar(start);
        switchTo(start);
      } else {
        bar.hidden = true;
        if (own) switchTo(own);
        else if (member.memberId === 'sean') showSean();
        else showWelcome('Hi ' + (MEMBER_LABELS[member.memberId] || 'there') + '! Your own plan is coming soon. Check out the family leaderboard above in the meantime.', true);
      }
    });
  });

  function viewableMembers(){
    var ids = Object.keys(PLANS);
    if (me && PLANS[me.memberId]) ids = [me.memberId].concat(ids.filter(function(id){ return id !== me.memberId; }));
    ids.push('sean');
    return ids;
  }

  function renderBar(active){
    bar.hidden = false;
    bar.innerHTML = '<span class="family-bar-label">Viewing</span>' + viewableMembers().map(function(id){
      var label = (me && id === me.memberId) ? 'My plan' : MEMBER_LABELS[id] || id;
      return '<button type="button" class="family-tab" data-member="' + id + '" aria-pressed="' + (id === active) + '">' + esc(label) + '</button>';
    }).join('');
  }
  bar.addEventListener('click', function(ev){
    var b = ev.target.closest('.family-tab');
    if (!b) return;
    var id = b.getAttribute('data-member');
    try { localStorage.setItem('familyView', id); } catch (e) {}
    bar.querySelectorAll('.family-tab').forEach(function(t){ t.setAttribute('aria-pressed', String(t === b)); });
    switchTo(id);
    window.scrollTo(0, 0);
  });

  // Landing for signed-out visitors, unknown accounts, and family members
  // whose plan isn't built yet. Sean's program is only shown when signed in.
  function showWelcome(msg, signedIn){
    viewing = null; plan = null;
    loadingNote.hidden = true;
    page.hidden = true; page.innerHTML = '';
    seanPage.hidden = true;
    welcome.hidden = false;
    window.Tabs.enable(false);
    var m = document.getElementById('welcomeMsg');
    m.hidden = !msg; m.textContent = msg || '';
    document.getElementById('welcomeActions').innerHTML = signedIn
      ? '<button class="auth-btn" type="button" data-welcome="out">Sign out</button>'
      : '<button class="auth-btn google" type="button" data-welcome="in">Sign in with Google</button>';
  }
  welcome.addEventListener('click', function(ev){
    var b = ev.target.closest('[data-welcome]');
    if (!b) return;
    if (b.getAttribute('data-welcome') === 'out') C.auth.signOut();
    else C.auth.signInWithPopup(C.provider).catch(function(err){ alert('Sign-in didn’t finish: ' + err.message + ' Try again, and allow pop-ups for this site.'); });
  });

  function showSean(){
    viewing = 'sean'; plan = null;
    loadingNote.hidden = true;
    welcome.hidden = true;
    page.hidden = true; page.innerHTML = '';
    seanPage.hidden = false;
    window.Tabs.enable(true);
  }

  function switchTo(id){
    stopListening();
    if (id === 'sean' || !PLANS[id]) { showSean(); return; }
    viewing = id; plan = PLANS[id];
    canEdit = !!(me && me.memberId === id);
    state = { sessions: [], phase: '1', startDate: null, dismissedPhaseSuggestion: null };
    ui = { activity: plan.defaultActivity, slot: null, calOffset: 0 };
    loadingNote.hidden = true;
    welcome.hidden = true;
    seanPage.hidden = true;
    page.hidden = false;
    window.Tabs.enable(true);
    buildPage();
    listen();
  }

  function stopListening(){ if (unsub) { unsub(); unsub = null; } }

  function docRef(){ return C.db.collection('trackerData').doc(C.docIdFor(viewing)); }

  function listen(){
    var forId = viewing;
    var published = false;
    unsub = docRef().onSnapshot(function(snap){
      if (forId !== viewing) return;
      var today = new Date().toISOString().slice(0, 10);
      if (snap.exists) {
        var d = snap.data();
        var sessions = Array.isArray(d.sessions) ? d.sessions.filter(function(s){ return s && s.at; }) : [];
        var startDate = d.startDate;
        if (!startDate) {
          var dates = sessions.map(function(s){ return s.at; }).sort();
          startDate = dates.length ? dates[0].slice(0, 10) : today;
        }
        state = { sessions: sessions, phase: d.phase || '1', startDate: startDate, dismissedPhaseSuggestion: d.dismissedPhaseSuggestion || null };
      } else if (canEdit) {
        state = { sessions: [], phase: '1', startDate: today, dismissedPhaseSuggestion: null };
        save().catch(function(err){ console.error('Could not create record', err); });
      }
      refresh();
      if (!published && snap.exists) { published = true; publishMine(); }
    }, function(err){
      console.error('Listen failed', err);
      setGate('<b>Could not load the saved data.</b> Check your connection and try again.');
    });
  }

  // Your own leaderboard line: recomputed whenever you open your page or save.
  function publishMine(){
    if (canEdit && state) C.publishSummary(viewing, C.computeSummary(state.sessions, weeklyGoals()));
  }

  function save(){
    if (!canEdit) return Promise.reject(new Error('read-only'));
    return docRef().set({
      sessions: state.sessions,
      phase: state.phase,
      startDate: state.startDate || null,
      dismissedPhaseSuggestion: state.dismissedPhaseSuggestion || null
    }, { merge: true }).then(function(r){ publishMine(); return r; });
  }

  // ---- session math ----
  function newestFirst(){ return state.sessions.slice().sort(function(a, b){ return new Date(b.at) - new Date(a.at); }); }
  function thisWeek(){
    var wk = C.isoWeekKey(new Date());
    return state.sessions.filter(function(s){ return C.isoWeekKey(new Date(s.at)) === wk; });
  }
  // Next workout = the one after the last plan workout, wherever it was
  // done (home or gym). Freestyle never moves the rotation.
  function nextUpSlot(){
    var last = newestFirst().filter(function(s){ return s.kind === 'plan'; })[0];
    if (!last) return plan.rotation[0];
    var i = plan.rotation.indexOf(last.slot);
    return plan.rotation[(i + 1) % plan.rotation.length];
  }
  // Weekly targets: plan.weeklyGoals = [{ kind, target, icon }], or the
  // simple plan.weeklyGoal = N plan workouts.
  function weeklyGoals(){ return plan.weeklyGoals || [{ kind: 'plan', target: plan.weeklyGoal, icon: '' }]; }
  function activityTypes(act){ return act.types || (act.kind === 'freestyle' ? plan.freestyleTypes || [] : []); }
  function activityById(id){ return plan.activities.filter(function(a){ return a.id === id; })[0]; }
  // Non-plan sessions (freestyle, practice, fun) record which activity they
  // came from; older freestyle entries only have kind, so fall back to that.
  function activityForSession(s){
    return activityById(s.activity) || plan.activities.filter(function(a){ return a.kind === s.kind; })[0] || {};
  }
  function sessionIcon(s){ return s.kind === 'plan' ? (plan.workouts[s.slot] || {}).icon || '' : (activityForSession(s).icon || plan.freestyleIcon || ''); }
  function sessionLabel(s){
    if (s.kind === 'plan') {
      var w = plan.workouts[s.slot] || {};
      var loc = activityById(s.location) || {};
      return s.slot + ' · ' + (w.name || '') + (loc.label ? ' (' + loc.label + ')' : '');
    }
    return (s.type || activityForSession(s).label || 'Freestyle') + (s.minutes ? ' · ' + s.minutes + ' min' : '');
  }

  // ---- page skeleton (built once per member; dynamic parts refreshed) ----
  function buildPage(){
    var p = plan;
    var phaseBtns = ['1','2','3'].map(function(n){ return '<button class="phase-btn" data-phase="' + n + '" disabled>Phase ' + n + '</button>'; }).join('');
    var actBtns = p.activities.map(function(a){
      return '<button type="button" class="act-btn" data-activity="' + a.id + '">' + a.icon + ' ' + esc(a.label) + '</button>';
    }).join('');
    var phaseCards = p.phases.map(function(ph){
      return '<div class="phase-card p' + ph.id + '"><div class="wk">' + esc(ph.weeks) + '</div><h3>Phase ' + ph.id + ' — ' + esc(ph.name) + '</h3><p>' + esc(ph.text) + '</p></div>';
    }).join('');
    var readOnlyNote = canEdit ? '' : '<p class="viewing-note">You’re viewing ' + esc(p.name) + '’s plan (read-only).</p>';
    var otherKinds = p.activities.filter(function(a){ return a.kind !== 'plan'; });
    var locToggle = planLocations().length > 1
      ? '<div class="act-picker loc-picker" role="group" aria-label="Which version to show">' + planLocations().map(function(a){
          return '<button type="button" class="act-btn" data-activity="' + a.id + '">' + a.icon + ' ' + esc(a.label) + '</button>';
        }).join('') + '</div>'
      : '';
    function head(title){ return '<div class="section-head"><h2>' + title + '</h2></div>'; }

    page.innerHTML =
      // ---------------- TODAY ----------------
      '<div class="wrap tab-panel" data-tab="today">' + readOnlyNote +
        '<div class="gate-card" data-role="gate" style="display:none;"></div>' +
        '<div class="today-head">' +
          '<h1 class="today-hi">' + (canEdit ? 'Hi ' + esc(p.name) + ' \u{1F44B}' : esc(p.name) + '’s week') + '</h1>' +
          '<p class="today-goal" data-role="todayGoal"></p>' +
          '<div data-role="weekStrip"></div>' +
        '</div>' +
        '<p class="log-q">' + esc(p.activityQuestion || 'Where are you working out?') + '</p>' +
        '<div class="act-picker" role="group" aria-label="' + esc(p.activityQuestion || 'Where are you working out?') + '">' + actBtns + '</div>' +
        '<div class="log-panel" data-role="logPanel"></div>' +
        '<div class="phase-suggest" data-role="suggest" style="display:none;"><span class="suggest-text"></span>' +
          '<div class="suggest-actions"><button class="suggest-btn" type="button" data-act="switch">Switch now</button>' +
          '<button class="suggest-dismiss" type="button" data-act="dismiss">Not yet</button></div></div>' +
        '<a class="board-mini" href="#family"></a>' +
      '</div>' +

      // ---------------- PLAN ----------------
      '<div class="wrap tab-panel" data-tab="plan">' +
        '<div class="plan-head"><p class="eyebrow">' + esc(p.eyebrow) + '</p><h1>' + esc(p.title) + '</h1><p class="sub">' + esc(p.sub) + '</p>' +
          '<div class="chips">' + p.chips.map(function(c){ return '<div class="chip">' + c + '</div>'; }).join('') + '</div></div>' +
        '<p class="log-q">Your phase</p><div class="phase-picker">' + phaseBtns + '</div>' +
        '<section>' + head('The ' + (NUMBER_WORDS[p.rotation.length] || p.rotation.length) + ' workouts') +
          (locToggle ? '<p class="next-note">Showing the <b data-role="locName"></b> version.</p>' + locToggle : '<span data-role="locName" hidden></span>') +
          '<div class="legend"><span><span class="dot p1"></span>Phase 1 (wk 1–4)</span><span><span class="dot p2"></span>Phase 2 (wk 5–8)</span><span><span class="dot p3"></span>Phase 3 (wk 9–12)</span></div>' +
          '<div data-role="allWorkouts"></div>' +
        '</section>' +
        '<section>' + head('Warm-up — every session') +
          '<ul class="plain">' + p.warmup.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        '</section>' +
        '<section>' + head('Cool-down + safety') +
          '<ul class="plain">' + p.cooldown.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
          '<div class="callout"><h3>Train smart</h3><ul class="plain">' + p.safety.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' +
        '</section>' +
        (p.extraSections || []).map(function(x){
          return '<section>' + head(esc(x.title)) +
            (x.intro ? '<p>' + esc(x.intro) + '</p>' : '') +
            '<div class="ex-list">' + x.items.map(function(it){
              return '<div class="ex-card"><div class="ex-top"><span class="ex-name">' + esc(it.name) + '</span>' + (it.dose ? '<span class="ex-dose"><b>' + esc(it.dose) + '</b></span>' : '') + '</div>' +
                '<div class="cue">' + esc(it.how) + '</div>' +
                (it.search ? '<div class="ex-media"><a class="watch-link" href="https://www.youtube.com/results?search_query=' + encodeURIComponent(it.search) + '" target="_blank" rel="noopener">▶ Watch examples</a></div>' : '') + '</div>';
            }).join('') + '</div></section>';
        }).join('') +
        '<section>' + head('Equipment') +
          p.equipment.map(function(e){ return '<p><b>' + esc(e.label) + ':</b> ' + esc(e.text) + '</p>'; }).join('') +
        '</section>' +
        '<section>' + head('How the plan works') +
          p.why.map(function(t){ return '<p>' + esc(t) + '</p>'; }).join('') +
          '<div class="phases">' + phaseCards + '</div>' +
        '</section>' +
      '</div>' +

      // ---------------- HISTORY ----------------
      '<div class="wrap tab-panel" data-tab="history">' +
        '<div class="history-stats">' +
          '<div class="stat"><b data-stat="week">–</b>this week</div>' +
          '<div class="stat"><b data-stat="next">–</b>next up</div>' +
          '<div class="stat"><b data-stat="free">–</b>' + esc(p.otherStatLabel || 'freestyle this wk') + '</div>' +
          '<div class="stat"><b data-stat="total">–</b>all-time</div>' +
        '</div>' +
        '<section>' + head('Calendar') +
          '<div class="cal-card"><div class="cal-nav">' +
            '<button class="cal-nav-btn" type="button" data-cal="-1" aria-label="Previous month">‹</button><div class="cal-month-label" data-role="calLabel"></div>' +
            '<button class="cal-nav-btn" type="button" data-cal="1" aria-label="Next month">›</button></div>' +
            '<div class="cal-grid" data-role="calGrid"></div>' +
            '<p class="cal-key">' +
              p.rotation.map(function(k){ return p.workouts[k].icon + ' ' + k + ' ' + esc(p.workouts[k].name); }).join(' &nbsp; ') +
              ' &nbsp; ' + otherKinds.map(function(a){ return a.icon + ' ' + esc(a.label); }).join(' &nbsp; ') + '</p>' +
          '</div>' +
        '</section>' +
        '<section>' + head('Activity log') + '<div data-role="log"></div></section>' +
      '</div>' +

      // ---------------- FAMILY (the leaderboard itself is the shared #familyBoard above) ----------------
      '<div class="wrap tab-panel" data-tab="family">' +
        '<section class="account-card">' + head('Account') + '<div class="auth-row" data-role="auth"></div></section>' +
      '</div>';

    refresh();
  }

  function q(role){ return page.querySelector('[data-role="' + role + '"]'); }
  function setGate(html){ var g = q('gate'); if (!g) return; g.style.display = html ? 'block' : 'none'; g.innerHTML = html || ''; }

  // ---- exercise tables ----
  function exerciseRows(items){
    return items.map(function(ex){
      var search = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(ex.search || (ex.name + ' proper form'));
      var media = ex.video
        ? '<button type="button" class="video-btn" data-video="' + esc(ex.video.id) + '" data-title="' + esc(ex.name) + '">▶ Play video</button>' +
          ' <a class="watch-link more" href="' + search + '" target="_blank" rel="noopener">More videos</a>' +
          '<span class="video-credit">' + esc(ex.video.channel || '') + '</span>' +
          '<div class="video-box" hidden></div>'
        : '<a class="watch-link" href="' + search + '" target="_blank" rel="noopener">▶ Watch form</a>';
      var reps = ex.reps.map(function(r, i){ return '<span class="reps" data-phase="' + (i + 1) + '">' + esc(r) + '</span>'; }).join('');
      return '<div class="ex-card"><div class="ex-top"><span class="ex-name">' + esc(ex.name) + '</span>' +
        '<span class="ex-dose">' + reps + (ex.rest && ex.rest !== '—' ? '<span class="ex-rest">rest ' + esc(ex.rest) + '</span>' : '') + '</span></div>' +
        '<div class="cue">' + esc(ex.cue) + '</div><div class="ex-media">' + media + '</div></div>';
    }).join('');
  }
  function workoutHtml(slot, location){
    var w = plan.workouts[slot];
    var blocks = w[location] || [];
    return blocks.map(function(b){
      return '<div class="block-label">' + esc(b.label) + '</div><div class="ex-list">' + exerciseRows(b.items) + '</div>';
    }).join('');
  }
  function currentLocation(){
    var a = activityById(ui.activity);
    if (a && a.location) return a.location;
    var firstPlan = plan.activities.filter(function(x){ return x.location; })[0];
    return firstPlan ? firstPlan.location : 'gym';
  }

  // ---- the log panel (section 01) ----
  function renderLogPanel(){
    var panel = q('logPanel');
    var act = activityById(ui.activity);
    page.querySelectorAll('.act-btn').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-activity') === ui.activity)); });
    var dis = canEdit ? '' : ' disabled';
    var html;
    if (act.kind === 'plan') {
      var next = nextUpSlot();
      var slot = ui.slot || next;
      var w = plan.workouts[slot];
      var opts = plan.rotation.map(function(k){
        return '<option value="' + k + '"' + (k === slot ? ' selected' : '') + '>' + plan.workouts[k].icon + ' ' + k + ' · ' + esc(plan.workouts[k].name) + (k === next ? ' (next up)' : '') + '</option>';
      }).join('');
      html =
        '<div class="next-card">' +
          '<div class="next-head"><span class="day-tag">' + w.icon + ' ' + slot + '</span><div><h3>' + esc(w.name) + (planLocations().length > 1 ? ' — ' + esc(act.label) + ' version' : '') + '</h3><p class="next-focus">' + esc(w.focus) + '</p></div></div>' +
          '<button class="complete-btn" type="button" data-role="logBtn"' + dis + '><span class="check">✓</span>Log ' + slot + ' · ' + esc(w.name) + (planLocations().length > 1 ? ' (' + esc(act.label) + ')' : '') + ' done</button>' +
          backdateHtml() +
          (slot === next ? '' : '<p class="next-note">You picked a different workout than the next one up (' + next + '). That’s fine — the rotation continues from whatever you log.</p>') +
          '<label class="slot-pick">Doing a different one? <select name="workout" data-role="slotSelect"' + dis + '>' + opts + '</select></label>' +
          '<details class="today-workout" data-role="workoutFold"' + (workoutOpen() ? ' open' : '') + '><summary>Show today’s workout (' + countExercises(slot, act.location) + ' exercises)</summary>' +
            workoutHtml(slot, act.location) +
          '</details>' +
        '</div>';
    } else {
      html =
        '<div class="next-card">' +
          '<p class="next-note">' + esc(act.blurb || 'Walks, bike rides, a hike — anything active.') + ' It counts toward your week, and it <b>never changes</b> your workout rotation.</p>' +
          '<div class="free-grid">' +
            (activityTypes(act).length ? '<label>What did you do? <select name="activityType" data-role="freeType"' + dis + '>' + activityTypes(act).map(function(t){ return '<option>' + esc(t) + '</option>'; }).join('') + '</select></label>' : '') +
            '<label>Minutes <input type="number" inputmode="numeric" min="1" max="600" placeholder="30…" name="minutes" autocomplete="off" data-role="freeMin"' + dis + '></label>' +
            '<label class="free-note">Note (optional) <input type="text" maxlength="80" name="note" autocomplete="off" placeholder="' + esc(act.notePlaceholder || 'e.g. 2 miles with the dog') + '…" data-role="freeNote"' + dis + '></label>' +
          '</div>' +
          '<button class="complete-btn" type="button" data-role="logBtn"' + dis + '><span class="check">✓</span>Log ' + esc(act.label) + '</button>' +
          backdateHtml() +
        '</div>';
    }
    panel.innerHTML = html;
    applyPhase();
  }
  // Whether the exercise list on Today starts open (remembered per phone).
  function workoutOpen(){ try { return localStorage.getItem('showWorkout') === '1'; } catch (e) { return false; } }
  function countExercises(slot, location){
    return (plan.workouts[slot][location] || []).reduce(function(n, b){ return n + b.items.length; }, 0);
  }

  function backdateHtml(){
    if (!canEdit) return '';
    return '<div class="backdate"><button type="button" class="backdate-link" data-role="bdLink">Did this on another day?</button>' +
      '<div class="backdate-form" data-role="bdForm" hidden><label>When did you do it?<input type="datetime-local" class="backdate-input" name="whenDone" data-role="bdInput"></label>' +
      '<p class="backdate-hint">Then tap the green Log button above.</p>' +
      '<div class="backdate-actions"><button type="button" class="suggest-dismiss" data-role="bdCancel">Use right now instead</button></div>' +
      '<p class="backdate-msg" role="status" data-role="bdMsg"></p></div></div>';
  }

  function buildSession(){
    var act = activityById(ui.activity);
    var bdForm = q('bdForm');
    var at = new Date();
    var backdated = false;
    if (bdForm && !bdForm.hidden) {
      var input = q('bdInput');
      var when = input.value ? new Date(input.value) : null;
      var problem = C.backdateProblem(when);
      if (problem) { q('bdMsg').textContent = problem; return null; }
      if (Math.abs(when.getTime() - Date.now()) > 120000) { at = when; backdated = true; }
    }
    var s = { id: C.newId(), at: at.toISOString(), loggedAt: new Date().toISOString() };
    if (backdated) s.backdated = true;
    if (act.kind === 'plan') {
      s.kind = 'plan';
      s.slot = ui.slot || nextUpSlot();
      s.location = act.location;
    } else {
      var mins = parseInt(q('freeMin').value, 10);
      s.kind = act.kind;
      s.activity = act.id;
      if (q('freeType')) s.type = q('freeType').value;
      if (mins > 0 && mins <= 600) s.minutes = mins;
      var note = q('freeNote').value.trim();
      if (note) s.note = note.slice(0, 80);
    }
    return s;
  }

  // ---- wiring (once; the page container is reused for every member) ----
  wirePage();
  function wirePage(){
    page.addEventListener('toggle', function(ev){
      if (ev.target.matches && ev.target.matches('[data-role="workoutFold"]')) {
        try { localStorage.setItem('showWorkout', ev.target.open ? '1' : '0'); } catch (e) {}
      }
    }, true);
    page.addEventListener('click', onClick);
    page.addEventListener('change', function(ev){
      if (ev.target.matches('[data-role="slotSelect"]')) { ui.slot = ev.target.value; renderLogPanel(); }
    });
  }
  function onClick(ev){
    var t = ev.target;
    var actBtn = t.closest('.act-btn');
    if (actBtn) { ui.activity = actBtn.getAttribute('data-activity'); ui.slot = null; renderLogPanel(); renderAllWorkouts(); return; }

    var vb = t.closest('.video-btn');
    if (vb) { toggleVideo(vb); return; }

    var head = t.closest('[data-wtoggle]');
    if (head) {
      var body = head.nextElementSibling;
      var open = body.classList.toggle('open');
      head.querySelector('.chevron').classList.toggle('open', open);
      return;
    }

    if (t.closest('[data-cal]')) { ui.calOffset += parseInt(t.closest('[data-cal]').getAttribute('data-cal'), 10); renderCalendar(); return; }

    if (t.closest('[data-role="bdLink"]')) {
      var now = new Date(), input = q('bdInput');
      input.min = C.toLocalInput(C.earliestBackdate());
      input.max = C.toLocalInput(now);
      input.value = C.toLocalInput(now);
      q('bdMsg').textContent = '';
      q('bdForm').hidden = false; q('bdLink').hidden = true;
      return;
    }
    if (t.closest('[data-role="bdCancel"]')) { q('bdForm').hidden = true; q('bdLink').hidden = false; return; }

    var logBtn = t.closest('[data-role="logBtn"]');
    if (logBtn) { logSession(logBtn); return; }

    var pb = t.closest('.phase-btn');
    if (pb && canEdit) {
      state.phase = pb.getAttribute('data-phase');
      applyPhase(); checkPhaseSuggestion();
      save().then(function(){ C.showToast('Phase saved'); }).catch(function(){ C.showToast("Couldn't save — check your connection"); });
      return;
    }

    var sg = t.closest('[data-act]');
    if (sg && canEdit) {
      var target = q('suggest').getAttribute('data-target');
      if (sg.getAttribute('data-act') === 'switch') { state.phase = target; state.dismissedPhaseSuggestion = null; }
      else state.dismissedPhaseSuggestion = target;
      applyPhase(); checkPhaseSuggestion();
      save().catch(function(){ C.showToast("Couldn't save — check your connection"); });
      return;
    }

    var rm = t.closest('.log-remove');
    if (rm && canEdit) { removeSession(rm.getAttribute('data-id')); return; }

    if (t.closest('[data-role="signOut"]')) { C.auth.signOut(); return; }
    if (t.closest('[data-role="signIn"]')) { C.auth.signInWithPopup(C.provider).catch(function(err){ alert('Sign-in failed: ' + err.message); }); }
  }

  function toggleVideo(btn){
    var box = btn.parentElement.querySelector('.video-box');
    if (!box.hidden) { box.hidden = true; box.innerHTML = ''; btn.textContent = '▶ Play video'; return; }
    // Loads only when tapped; youtube-nocookie keeps YouTube from setting
    // tracking cookies until the video is actually played.
    box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(btn.getAttribute('data-video')) +
      '?rel=0&modestbranding=1&playsinline=1" title="' + esc(btn.getAttribute('data-title')) + ' video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    box.hidden = false;
    btn.textContent = '✕ Close video';
  }

  function logSession(btn){
    if (!canEdit || btn.dataset.pending === 'true') return;
    var s = buildSession();
    if (!s) return;
    var before = state.sessions.slice();
    state.sessions.push(s);
    saving = true;
    btn.dataset.pending = 'true'; btn.disabled = true; btn.innerHTML = 'Saving…';
    refreshStats(); renderCalendar(); renderLog();
    var when = s.backdated ? ' for ' + new Date(s.at).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : '';
    save().then(function(){
      saving = false;
      ui.slot = null;
      renderLogPanel();
      C.showToast('Logged ' + sessionLabel(s) + when);
    }).catch(function(err){
      console.error('Save failed', err);
      saving = false;
      state.sessions = before;
      renderLogPanel();
      refresh();
      C.showToast("Couldn't save — check your connection and try again");
    });
  }

  function removeSession(id){
    var s = state.sessions.filter(function(x){ return x.id === id; })[0];
    if (!s) return;
    var when = new Date(s.at).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    if (!confirm('Remove ' + sessionLabel(s) + ' on ' + when + ' from your log?')) return;
    var before = state.sessions;
    state.sessions = state.sessions.filter(function(x){ return x.id !== id; });
    refresh();
    save().then(function(){ C.showToast('Entry removed'); })
      .catch(function(){ state.sessions = before; refresh(); C.showToast("Couldn't save — check your connection"); });
  }

  // ---- refresh dynamic parts ----
  function refresh(){
    if (!plan || page.hidden) return;
    renderAuth();
    refreshStats();
    if (!panelBusy()) renderLogPanel();
    renderAllWorkouts();
    applyPhase();
    checkPhaseSuggestion();
    renderCalendar();
    renderLog();
  }

  // Don't redraw the log panel under someone mid-entry or mid-save.
  function panelBusy(){
    if (saving) return true;
    var f = q('bdForm');
    if (f && !f.hidden) return true;
    var a = document.activeElement;
    return !!(a && page.contains(a) && a.matches('input, select'));
  }

  function renderAuth(){
    var user = C.auth.currentUser;
    var row = q('auth');
    if (!row) return;
    row.innerHTML = user
      ? '<span>' + (canEdit ? 'Signed in as ' : 'Viewing (read-only) as ') + esc(user.email) + '</span><button class="auth-btn" type="button" data-role="signOut">Sign out</button>'
      : '<button class="auth-btn google" type="button" data-role="signIn">Sign in with Google</button>';
    page.querySelectorAll('.phase-btn').forEach(function(b){ b.disabled = !canEdit; });
    setGate(canEdit ? '' : '<b>Read-only view.</b> Only ' + esc(plan.name) + ' can log workouts here — you’re seeing live progress.');
  }

  function renderToday(){
    var wk = thisWeek();
    var goals = weeklyGoals();
    var goalText = goals.map(function(g){
      var n = wk.filter(function(s){ return s.kind === g.kind; }).length;
      var label = g.kind === 'plan' ? (planLocations().length > 1 || goals.length === 1 ? 'workouts' : 'gym') : (activityForSessionKind(g.kind).label || g.kind);
      return (goals.length > 1 ? g.icon + ' ' : '') + '<b>' + n + ' of ' + g.target + '</b> ' + esc(label);
    }).join(' · ');
    var goalEl = q('todayGoal');
    if (goalEl) goalEl.innerHTML = 'This week: ' + goalText;
    var strip = q('weekStrip');
    if (strip) strip.innerHTML = C.weekStripHtml(state.sessions, sessionIcon);
    if (window.Board) window.Board.fillMini();
  }
  function activityForSessionKind(kind){ return plan.activities.filter(function(a){ return a.kind === kind; })[0] || {}; }

  function refreshStats(){
    renderToday();
    var wk = thisWeek();
    var goals = weeklyGoals();
    var goalKinds = goals.map(function(g){ return g.kind; });
    var freeCount = wk.filter(function(s){ return goalKinds.indexOf(s.kind) === -1; }).length;
    var nx = nextUpSlot();
    page.querySelector('[data-stat="week"]').textContent = goals.map(function(g){
      var n = wk.filter(function(s){ return s.kind === g.kind; }).length;
      return (goals.length > 1 ? g.icon + ' ' : '') + n + '/' + g.target;
    }).join(' · ');
    // Short in the sticky bar (it has to fit a phone); full name as a tooltip
    // and in the workout card.
    var nextEl = page.querySelector('[data-stat="next"]');
    nextEl.textContent = plan.workouts[nx].icon + ' ' + nx;
    nextEl.title = nx + ' · ' + plan.workouts[nx].name;
    page.querySelector('[data-stat="free"]').textContent = freeCount;
    page.querySelector('[data-stat="total"]').textContent = state.sessions.length;
  }

  function renderAllWorkouts(){
    var loc = currentLocation();
    var locAct = plan.activities.filter(function(a){ return a.location === loc; })[0];
    q('locName').textContent = locAct ? locAct.label : loc;
    var next = nextUpSlot();
    q('allWorkouts').innerHTML = plan.rotation.map(function(k){
      var w = plan.workouts[k];
      return '<div class="day-block"><div class="day-head" data-wtoggle="' + k + '"><div class="day-head-left"><span class="day-tag">' + w.icon + ' ' + k + '</span><h3>' +
        esc(w.name) + (k === next ? ' <span class="next-pill">next up</span>' : '') + '</h3></div><span class="chevron">▾</span></div>' +
        '<div class="day-body">' + workoutHtml(k, loc) + '</div></div>';
    }).join('');
    applyPhase();
  }

  function applyPhase(){
    page.querySelectorAll('.phase-btn').forEach(function(btn){
      btn.setAttribute('data-active', btn.getAttribute('data-phase') === state.phase ? 'true' : 'false');
    });
    page.querySelectorAll('.reps').forEach(function(el){
      var on = el.getAttribute('data-phase') === state.phase;
      el.classList.toggle('active', on);
      el.classList.remove('p1', 'p2', 'p3');
      if (on) el.classList.add('p' + state.phase);
    });
  }

  // Phase advance is only ever a suggestion (never automatic).
  function checkPhaseSuggestion(){
    var banner = q('suggest');
    if (!banner) return;
    var suggestion = null;
    if (state.startDate) {
      var weeks = Math.floor((new Date() - new Date(state.startDate + 'T00:00:00')) / 86400000 / 7) + 1;
      suggestion = weeks >= 9 ? '3' : weeks >= 5 ? '2' : '1';
    }
    var show = canEdit && suggestion && parseInt(suggestion, 10) > parseInt(state.phase, 10) && suggestion !== state.dismissedPhaseSuggestion;
    banner.style.display = show ? 'flex' : 'none';
    if (show) {
      banner.setAttribute('data-target', suggestion);
      banner.querySelector('.suggest-text').textContent = 'Based on your start date you’re probably ready for Phase ' + suggestion + ' — but only switch if the workouts have actually been happening.';
    }
  }

  function renderCalendar(){
    var grid = q('calGrid'), label = q('calLabel');
    if (!grid) return;
    var base = new Date();
    var view = new Date(base.getFullYear(), base.getMonth() + ui.calOffset, 1);
    var y = view.getFullYear(), m = view.getMonth();
    label.textContent = view.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    var byDay = {};
    newestFirst().reverse().forEach(function(s){ byDay[C.localDateKey(new Date(s.at))] = sessionIcon(s); });
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var html = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(function(d){ return '<div class="cal-dow">' + d + '</div>'; }).join('');
    for (var i = 0; i < new Date(y, m, 1).getDay(); i++) html += '<div class="cal-cell cal-blank"></div>';
    var days = new Date(y, m + 1, 0).getDate();
    for (var day = 1; day <= days; day++) {
      var d = new Date(y, m, day);
      var icon = byDay[C.localDateKey(d)];
      var cls = 'cal-cell' + (icon ? ' cal-gym-done' : (d > today ? ' cal-gym-future' : '')) + (d.getTime() === today.getTime() ? ' cal-today' : '');
      html += '<div class="' + cls + '" title="' + d.toDateString() + '">' + (icon || day) + '</div>';
    }
    grid.innerHTML = html;
  }

  function renderLog(){
    var el = q('log');
    var list = newestFirst().slice(0, 15);
    if (!list.length) { el.innerHTML = '<p style="color:var(--ink-soft);font-size:0.9rem;">Nothing logged yet.</p>'; return; }
    el.innerHTML = list.map(function(s){
      var d = new Date(s.at);
      var when = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
      if (s.backdated) when += ' <span class="log-tag">logged later</span>';
      var note = s.note ? '<span class="log-note">' + esc(s.note) + '</span>' : '';
      var rm = canEdit ? '<button class="log-remove" type="button" data-id="' + esc(s.id) + '" title="Remove this entry" aria-label="Remove this entry">✕</button>' : '';
      return '<div class="log-row"><span class="log-day">' + sessionIcon(s) + ' ' + esc(sessionLabel(s)) + note + '</span><span class="log-when">' + when + rm + '</span></div>';
    }).join('');
  }
})();
