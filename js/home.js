AV.ready(async function () {
  var I = AV.icon, esc = AV.esc;
  document.getElementById('cats').innerHTML = AV.CATS.map(function (c) {
    return '<a class="cat" href="search.html?cat=' + c.id + '">' + I(c.icon) + '<span>' + c.name + '</span></a>';
  }).join('');

  // right column
  var side = document.getElementById('sidecol');
  var join = AV.user
    ? '<div class="panel"><h3 class="row">' + I('user') + ' Welcome back' + (AV.profile && AV.profile.full_name ? ', ' + esc(AV.profile.full_name.split(' ')[0]) : '') + '!</h3>' +
      '<p class="muted">Ready to reach more people? Publish a new ad in a minute.</p><a class="btn orange block" href="publish.html">' + I('plus') + ' Publish Ad</a></div>'
    : '<div class="panel"><h3 class="row">' + I('users') + ' Join AdVert Today!</h3>' +
      '<p class="muted">Create your account and enjoy more features: publish ads, save favorites and message advertisers.</p>' +
      '<a class="btn cta block" href="login.html?tab=signup">Sign Up Free ' + I('send') + '</a></div>';
  var quick = AV.user
    ? '<a href="profile.html">' + I('user') + 'My Profile</a><a href="profile.html?tab=ads">' + I('mega') + 'My Ads</a>' +
      '<a href="inbox.html">' + I('chat') + 'Messages<span class="badge hide" data-unread></span></a><a href="profile.html?settings=1">' + I('settings') + 'Settings</a>'
    : '<a href="download.html">' + I('download') + 'Download the app</a><a href="login.html">' + I('login') + 'Log in</a>';
  side.innerHTML = join + '<div class="panel links-card" style="margin-top:16px"><h3>Quick Links</h3>' + quick +
    '<a href="mailto:' + esc(AV.cfg.SUPPORT_EMAIL) + '">' + I('help') + 'Help &amp; Support</a></div>';
  AV.unread();

  // tabs: personalised "For You" and "Following" only for logged-in people
  var TABS = AV.user
    ? [['foryou', 'For You'], ['following', 'Following'], ['latest', 'Latest'], ['popular', 'Most Popular'], ['viewed', 'Most Viewed']]
    : [['latest', 'Latest'], ['popular', 'Most Popular'], ['viewed', 'Most Viewed']];
  var tab = TABS[0][0];
  var tabsEl = document.getElementById('tabs');
  function drawTabs() {
    tabsEl.innerHTML = TABS.map(function (t) { return '<button class="tab ' + (t[0] === tab ? 'on' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('');
  }
  var grid = document.getElementById('ads');
  function fail(err) {
    grid.innerHTML = '<div class="empty" style="grid-column:1/-1">' + I('x') + '<h3>Could not load the ads</h3>Please refresh the page.' +
      (err && err.message ? '<div class="muted small" style="margin-top:10px">Technical details: ' + esc(err.message) + '</div>' : '') + '</div>';
  }
  async function latest(order) {
    return AV.sb.from('ads').select(AV.AD_SELECT).eq('is_active', true)
      .order(order, { ascending: false }).order('created_at', { ascending: false }).limit(12);
  }
  async function load() {
    grid.innerHTML = '<div class="spinner" style="grid-column:1/-1"></div>';
    var r;
    if (tab === 'foryou') {
      r = await AV.sb.rpc('feed_for_you', { p_limit: 12, p_offset: 0 }).select(AV.AD_SELECT);
      if (r.error) { console.warn('feed_for_you not available yet, showing latest', r.error); r = await latest('created_at'); }
    } else if (tab === 'following') {
      var ids = Array.from(AV.following);
      if (!ids.length) {
        grid.innerHTML = '<div class="empty" style="grid-column:1/-1">' + I('users') + '<h3>You do not follow anyone yet</h3>Follow advertisers and their ads will appear here.</div>';
        return;
      }
      r = await AV.sb.from('ads').select(AV.AD_SELECT).eq('is_active', true).in('owner_id', ids).order('created_at', { ascending: false }).limit(12);
    } else {
      r = await latest(tab === 'popular' ? 'likes_count' : tab === 'viewed' ? 'views_count' : 'created_at');
    }
    if (r.error) return fail(r.error);
    var list = r.data || [];
    if (!list.length) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1">' + I('mega') + '<h3>No ads yet</h3>Be the first to publish an ad on AdVert.<br><br><a class="btn orange" href="publish.html">Publish Ad</a></div>';
      return;
    }
    grid.innerHTML = list.map(function (a) { return AV.adCard(a); }).join('');
  }
  tabsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]'); if (!b) return;
    tab = b.getAttribute('data-tab'); drawTabs(); load();
  });
  drawTabs();
  await load();
});
