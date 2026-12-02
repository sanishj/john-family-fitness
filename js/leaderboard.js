// Family leaderboard strip at the top of every signed-in family member's page.
// Reads leaderboard/* (summaries each person's own app publishes — see
// Core.computeSummary). Shows this week's % of each person's own goal,
// streaks, badges, and the monthly champion. No private details.
(function(){
  var C = window.Core, esc = C.escapeHtml;
  var board = document.getElementById('familyBoard');
  var FAMILY = [
    { id: 'sanish', name: 'Sanish' },
    { id: 'anitta', name: 'Anitta' },
    { id: 'shane', name: 'Shane' },
    { id: 'sean', name: 'Sean' },
    { id: 'sam', name: 'Sam' },
    { id: 'annie', name: 'Annie', comingSoon: true }
  ];
  var unsub = null, gen = 0, me = null, rows = {};
  var collapsed = false;   // the board has its own Family tab now, so it's always open

  C.auth.onAuthStateChanged(function(user){
    var g = ++gen;
    if (unsub) { unsub(); unsub = null; }
    rows = {};
    if (!user) { board.hidden = true; return; }
    C.lookupMember(user).then(function(member){
      if (g !== gen) return;
      me = member;
      if (!member) { board.hidden = true; return; }
      board.hidden = false;
      render();
      unsub = C.db.collection('leaderboard').onSnapshot(function(snap){
        rows = {};
        snap.forEach(function(doc){
          var id = doc.id, isDev = /-dev$/.test(id);
          if (isDev !== C.IS_LOCAL) return;           // live site ignores test records and vice versa
          rows[id.replace(/-dev$/, '')] = doc.data();
        });
        render();
      }, function(err){ console.warn('Leaderboard unavailable', err.code); });
    });
  });

  // A summary is only as fresh as the last time that person opened the app,
  // so roll it forward: last week's numbers become "this week: 0%" and the
  // streak only continues if last week was at goal.
  function current(s){
    if (!s) return { pct: 0, streak: 0, total: 0, badges: [], monthAvg: {} };
    var thisWeek = C.isoWeekKey(new Date());
    var lastWeek = C.isoWeekKey(C.addWeeks(new Date(), -1));
    var pct = 0, streak = 0;
    if (s.weekKey === thisWeek) { pct = s.weekPct; streak = s.streakThroughLastWeek + (s.weekPct >= 100 ? 1 : 0); }
    else if (s.weekKey === lastWeek) { streak = s.weekPct >= 100 ? s.streakThroughLastWeek + 1 : 0; }
    return { pct: pct, streak: streak, total: s.total || 0, badges: s.badges || [], monthAvg: s.monthAvg || {} };
  }

  function champion(monthKey){
    var best = null;
    FAMILY.forEach(function(f){
      var s = rows[f.id];
      var avg = s && s.monthAvg ? s.monthAvg[monthKey] : undefined;
      if (avg === undefined || avg <= 0) return;
      if (!best || avg > best.avg) best = { name: f.name, avg: avg };
    });
    return best;
  }
  function monthName(key){
    var p = key.split('-');
    return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, 1).toLocaleDateString(undefined, { month: 'long' });
  }

  function render(){
    var list = FAMILY.map(function(f){ return { f: f, c: current(rows[f.id]), has: !!rows[f.id] }; });
    list.sort(function(a, b){
      if (a.f.comingSoon !== b.f.comingSoon) return a.f.comingSoon ? 1 : -1;
      return (b.c.pct - a.c.pct) || (b.c.streak - a.c.streak) || (b.c.total - a.c.total);
    });

    var thisMonth = C.weekMonthKey(new Date());
    var lastMonth = C.weekMonthKey(C.addWeeks(new Date(), -5));
    var lastChamp = champion(lastMonth), leader = champion(thisMonth);
    var champLine = (lastChamp ? '\u{1F3C6} <b>' + esc(monthName(lastMonth)) + ' champion: ' + esc(lastChamp.name) + '</b> (avg ' + lastChamp.avg + '%)' : '') +
      (leader ? (lastChamp ? ' · ' : '') + 'Leading ' + esc(monthName(thisMonth)) + ': ' + esc(leader.name) + ' (' + leader.avg + '%)' : '');

    var html = '<div class="board-inner">' +
      '<div class="board-head"><h2 class="board-title">\u{1F3C5} Family this week</h2>' +
      '<span class="board-hint">% of your own weekly goal · \u{1F525} weeks in a row at goal</span></div>';
    if (!collapsed) {
      html += '<ol class="board-list">' + list.map(function(r, i){
        var mine = me && r.f.id === me.memberId;
        if (r.f.comingSoon) {
          return '<li class="board-row soon"><span class="board-rank"></span><span class="board-name">' + esc(r.f.name) + '</span><span class="board-soon">Coming soon \u{1F31F}</span></li>';
        }
        var width = Math.min(100, r.c.pct / 1.2);   // 120% fills the bar; 100% sits at the goal line
        var badges = r.c.badges.map(function(b){ return '<span title="' + esc(b.label) + '">' + esc(b.icon) + '</span>'; }).join('');
        return '<li class="board-row' + (mine ? ' mine' : '') + (r.c.pct >= 100 ? ' at-goal' : '') + '">' +
          '<span class="board-rank">' + (i + 1) + '</span>' +
          '<span class="board-name">' + esc(r.f.name) + (mine ? ' <small>(you)</small>' : '') + '</span>' +
          '<span class="board-bar" role="img" aria-label="' + r.c.pct + '% of weekly goal"><span class="board-fill" style="width:' + width + '%"></span><span class="board-goal"></span></span>' +
          '<span class="board-pct">' + (r.has ? r.c.pct + '%' : '–') + '</span>' +
          '<span class="board-streak" title="Weeks in a row at goal">' + (r.c.streak ? '\u{1F525}' + r.c.streak : '') + '</span>' +
          '<span class="board-badges">' + badges + '</span>' +
        '</li>';
      }).join('') + '</ol>' +
      (champLine ? '<p class="board-champ">' + champLine + '</p>' : '<p class="board-champ">\u{1F3C6} Monthly champion = best average weekly % — the first one is decided after a full week.</p>');
    }
    html += '</div>';
    board.innerHTML = html;
    fillMini();
  }

  // One-line teaser on the Today tab: "You're #2 of 5 this week · 67% · 🔥2 →".
  function fillMini(){
    var els = document.querySelectorAll('.board-mini');
    if (!els.length || !me) return;
    var list = FAMILY.filter(function(f){ return !f.comingSoon && rows[f.id]; })
      .map(function(f){ return { id: f.id, c: current(rows[f.id]) }; });
    list.sort(function(a, b){ return (b.c.pct - a.c.pct) || (b.c.streak - a.c.streak) || (b.c.total - a.c.total); });
    var i = list.map(function(r){ return r.id; }).indexOf(me.memberId);
    var text = i < 0
      ? '\u{1F3C6} See how the family is doing this week <span aria-hidden="true">→</span>'
      : '\u{1F3C6} You’re <b>#' + (i + 1) + '</b> of ' + list.length + ' this week · ' + list[i].c.pct + '%' +
        (list[i].c.streak ? ' · \u{1F525}' + list[i].c.streak : '') + ' <span aria-hidden="true">→</span>';
    els.forEach(function(el){ el.innerHTML = text; });
  }
  window.Board = { fillMini: fillMini };
})();
