AV.ready(async function () {
  var I = AV.icon, esc = AV.esc;
  var state = { q: (AV.qs.get('q') || '').trim(), cat: AV.qs.get('cat') || '', sort: 'created_at', country: '', page: 0 };
  var PAGE = 24, all = [];
  var chips = document.getElementById('chips');
  chips.innerHTML = '<button class="tab' + (state.cat ? '' : ' on') + '" data-cat="">' + I('grid') + 'All</button>' + AV.CATS.map(function (c) {
    return '<button class="tab' + (state.cat === c.id ? ' on' : '') + '" data-cat="' + c.id + '">' + I(c.icon) + c.name + '</button>';
  }).join('');
  var cs = document.getElementById('country');
  cs.innerHTML = '<option value="">All countries</option>' + Object.keys(AV.COUNTRIES).map(function (k) {
    return '<option value="' + k + '">' + AV.COUNTRIES[k] + '</option>';
  }).join('');
  document.getElementById('qbox').value = state.q;

  async function run(more) {
    var grid = document.getElementById('res');
    if (!more) { state.page = 0; all = []; grid.innerHTML = '<div class="spinner" style="grid-column:1/-1"></div>'; }
    var q = AV.sb.from('ads').select(AV.AD_SELECT).eq('is_active', true);
    if (state.cat) q = q.eq('category', state.cat);
    var text = state.q.replace(/[,()%*\\]/g, ' ').trim();
    if (text.charAt(0) === '#') {
      var tag = text.replace(/^#+/, '').toLowerCase();
      if (tag) q = q.contains('hashtags', [tag]);
    } else if (text) {
      q = q.or('title.ilike.%' + text + '%,description.ilike.%' + text + '%');
    }
    var r = await q.order(state.sort, { ascending: false }).order('created_at', { ascending: false })
      .range(state.page * PAGE, state.page * PAGE + PAGE - 1);
    if (r.error) { grid.innerHTML = '<div class="empty" style="grid-column:1/-1">' + I('x') + '<br>Could not load the ads.</div>'; return; }
    var rows = r.data || [];
    if (state.country) rows = rows.filter(function (a) { var t = a.target_countries || []; return !t.length || t.indexOf(state.country) >= 0; });
    all = all.concat(rows);
    document.getElementById('more').classList.toggle('hide', (r.data || []).length < PAGE);
    document.getElementById('count').textContent = all.length + (all.length === 1 ? ' ad' : ' ads') + (state.q ? ' for "' + state.q + '"' : '');
    grid.innerHTML = all.length ? all.map(function (a) { return AV.adCard(a); }).join('') :
      '<div class="empty" style="grid-column:1/-1">' + I('search') + '<h3>Nothing found</h3>Try another word or category.</div>';
  }
  async function people() {
    var text = state.q.replace(/[,()%*\\#@]/g, ' ').trim();
    var box = document.getElementById('people');
    if (!text) { box.classList.add('hide'); return; }
    var r = await AV.sb.from('profiles').select('id,username,full_name,business_name,avatar_url,followers_count')
      .or('username.ilike.%' + text + '%,full_name.ilike.%' + text + '%,business_name.ilike.%' + text + '%')
      .order('followers_count', { ascending: false }).limit(6);
    var rows = r.data || [];
    if (!rows.length) { box.classList.add('hide'); return; }
    box.classList.remove('hide');
    box.innerHTML = '<h3 class="row">' + I('users') + ' Advertisers</h3><div class="row" style="flex-wrap:wrap;gap:12px">' + rows.map(function (p) {
      return '<a class="row panel" style="padding:10px 14px" href="profile.html?u=' + esc(p.username) + '">' + AV.avatar(p, 'm') + '<div><b>' + esc(p.business_name || p.full_name) + '</b><div class="muted small">@' + esc(p.username) + ' · ' + AV.compact(p.followers_count) + ' followers</div></div></a>';
    }).join('') + '</div>';
  }
  chips.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]'); if (!b) return;
    state.cat = b.getAttribute('data-cat');
    chips.querySelectorAll('.tab').forEach(function (t) { t.classList.toggle('on', t === b); });
    run(false);
  });
  document.getElementById('sort').addEventListener('change', function (e) { state.sort = e.target.value; run(false); });
  cs.addEventListener('change', function (e) { state.country = e.target.value; run(false); });
  document.getElementById('more').addEventListener('click', function () { state.page++; run(true); });
  document.getElementById('sform').addEventListener('submit', function (e) {
    e.preventDefault(); state.q = document.getElementById('qbox').value.trim(); run(false); people();
  });
  await Promise.all([run(false), people()]);
});
