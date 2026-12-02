// iPhone-style bottom tab bar: Today · Plan · History · Family.
// The active tab lives in the address (#today, #plan, #history, #family),
// so back/forward and home-screen bookmarks land on the right tab.
// CSS hides every [data-tab] block that isn't the active tab.
// member.js turns the bar on for a family page and off for the welcome screen.
(function(){
  var TABS = [
    { id: 'today', icon: '\u{1F3E0}', label: 'Today' },
    { id: 'plan', icon: '\u{1F4CB}', label: 'Plan' },
    { id: 'history', icon: '\u{1F4C5}', label: 'History' },
    { id: 'family', icon: '\u{1F3C6}', label: 'Family' }
  ];
  var enabled = false;

  var nav = document.createElement('nav');
  nav.className = 'tab-bar';
  nav.setAttribute('aria-label', 'App sections');
  nav.hidden = true;
  nav.innerHTML = TABS.map(function(t){
    return '<a href="#' + t.id + '" class="tab-btn" data-tab-link="' + t.id + '">' +
      '<span class="tab-icon" aria-hidden="true">' + t.icon + '</span><span class="tab-label">' + t.label + '</span></a>';
  }).join('');
  document.body.appendChild(nav);

  function current(){
    var h = location.hash.replace('#', '');
    return TABS.some(function(t){ return t.id === h; }) ? h : 'today';
  }

  function apply(scrollTop){
    if (!enabled) { document.body.removeAttribute('data-tab'); nav.hidden = true; return; }
    var id = current();
    document.body.setAttribute('data-tab', id);
    nav.hidden = false;
    nav.querySelectorAll('.tab-btn').forEach(function(a){
      if (a.getAttribute('data-tab-link') === id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (scrollTop) window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', function(){ apply(true); });
  // Tapping the tab you're already on scrolls back to its top, like iOS apps.
  nav.addEventListener('click', function(ev){
    var a = ev.target.closest('.tab-btn');
    if (a && a.getAttribute('data-tab-link') === current()) { ev.preventDefault(); window.scrollTo(0, 0); }
  });

  window.Tabs = {
    enable: function(on){ var was = enabled; enabled = !!on; apply(!was && enabled); },
    current: current,
    go: function(id){ if (location.hash !== '#' + id) location.hash = id; else apply(true); }
  };
})();
