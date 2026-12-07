AV.ready(async function () {
  var I = AV.icon, esc = AV.esc, sb = AV.sb;
  var uname = (AV.qs.get('u') || '').toLowerCase();
  var root = document.getElementById('proot');
  if (!uname && !AV.user) { AV.need(); return; }
  if (AV.user && AV.profile && !AV.profile.username) { location.href = 'setup.html'; return; }

  var q = sb.from('profiles').select('id,username,full_name,business_name,avatar_url,country,account_type,followers_count,created_at');
  q = uname ? q.eq('username', uname) : q.eq('id', AV.user.id);
  var pr = (await q.maybeSingle()).data;
  if (!pr) { root.innerHTML = '<div class="empty panel">' + I('x') + '<h3>Profile not found</h3><a class="btn" href="index.html">Back to home</a></div>'; return; }
  var me = !!AV.user && pr.id === AV.user.id;
  var tab = AV.qs.get('tab') === 'saved' && me ? 'saved' : 'ads';
  var ads = [], saved = [], catFilter = '';

  var ar = await sb.from('ads').select(AV.AD_SELECT).eq('owner_id', pr.id).order('created_at', { ascending: false });
  ads = ar.data || [];
  if (me) {
    var rr = await sb.from('reactions').select('target_id').eq('kind', 'save').order('created_at', { ascending: false }).limit(60);
    var ids = (rr.data || []).map(function (x) { return x.target_id; });
    if (ids.length) {
      var sr = await sb.from('ads').select(AV.AD_SELECT).in('id', ids);
      var by = {}; (sr.data || []).forEach(function (a) { by[a.id] = a; });
      saved = ids.map(function (i) { return by[i]; }).filter(Boolean);
    }
  }
  document.title = (pr.business_name || pr.full_name) + ' | AdVert';
  if (me) { document.getElementById('side').innerHTML = AV.sidebar(AV.qs.get('settings') ? 'settings' : tab === 'saved' ? 'saved' : AV.qs.get('tab') === 'ads' ? 'ads' : 'profile'); AV.hydrate(); AV.unread(); }
  else document.getElementById('layout').style.gridTemplateColumns = '1fr';

  function draw() {
    var views = ads.reduce(function (s, a) { return s + (a.views_count || 0); }, 0);
    var likes = ads.reduce(function (s, a) { return s + (a.likes_count || 0); }, 0);
    var joined = new Date(pr.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    var adv = pr.account_type === 'advertiser';
    var fol = AV.following.has(pr.id);
    var list = (tab === 'saved' ? saved : ads).filter(function (a) { return !catFilter || a.category === catFilter; });
    root.innerHTML =
      '<div class="cover"><div class="ring">' + AV.avatar(pr, 'xl') + '</div><div class="grow"><h1>' + esc(pr.business_name || pr.full_name) + (adv ? '<span class="verified">' + I('verified') + '</span>' : '') + '</h1>' +
      '<div class="muted" style="font-size:17px">@' + esc(pr.username) + '</div>' +
      '<div class="row muted" style="gap:18px;margin-top:10px;flex-wrap:wrap">' + (pr.country ? '<span>' + AV.flag(pr.country) + ' ' + esc(AV.countryName(pr.country)) + '</span>' : '') + '<span>' + I('cal') + ' Joined ' + esc(joined) + '</span><span class="chip">' + (adv ? 'Advertiser' : 'Viewer') + '</span></div></div>' +
      (me ? '<button class="btn ghost" id="bedit">' + I('edit') + ' Edit Profile</button>'
        : (adv ? '<div class="row"><button class="btn ' + (fol ? 'ghost' : '') + '" id="bfol">' + I('users') + ' ' + (fol ? 'Following' : 'Follow') + '</button><button class="btn ghost" id="bmsg">' + I('chat') + ' Message</button></div>' : '')) + '</div>' +
      (adv ? '<div class="stats"><div class="stat a">' + I('mega') + '<div><b>' + ads.length + '</b>Published Ads</div></div><div class="stat b">' + I('eye') + '<div><b>' + AV.compact(views) + '</b>Total Views</div></div>' +
        '<div class="stat c">' + I('heart') + '<div><b>' + AV.compact(likes) + '</b>Total Likes</div></div><div class="stat d">' + I('users') + '<div><b>' + AV.compact(pr.followers_count) + '</b>Followers</div></div></div>' : '<div style="height:14px"></div>') +
      '<div class="panel"><div class="row between" style="flex-wrap:wrap;margin-bottom:14px"><div class="tabs">' +
      (adv || me ? '<button class="tab ' + (tab === 'ads' ? 'on' : '') + '" data-t="ads">' + I('grid') + ' ' + (me ? 'My Ads' : 'Ads') + ' (' + ads.length + ')</button>' : '') +
      (me ? '<button class="tab ' + (tab === 'saved' ? 'on' : '') + '" data-t="saved">' + I('heart') + ' Favorites (' + saved.length + ')</button>' : '') + '</div>' +
      '<select class="in" id="cf" style="width:190px"><option value="">All Categories</option>' + AV.CATS.map(function (c) { return '<option value="' + c.id + '"' + (catFilter === c.id ? ' selected' : '') + '>' + c.name + '</option>'; }).join('') + '</select></div>' +
      (list.length ? '<div class="grid-ads three" id="mine">' + list.map(function (a) { return AV.adCard(a, { noOwner: tab === 'ads' }); }).join('') + '</div>'
        : '<div class="empty">' + I(tab === 'saved' ? 'heart' : 'mega') + '<h3>' + (tab === 'saved' ? 'No favorites yet' : (me ? 'You have no ads yet' : 'No ads yet')) + '</h3>' + (me && tab === 'ads' ? '<a class="btn cta" href="publish.html">Publish your first ad</a>' : '') + '</div>') + '</div>' +
      (me && !adv ? '<div class="panel" style="margin-top:14px"><h3>' + I('mega') + ' Want to publish ads?</h3><p class="muted">Become an advertiser. Your first ad is free.</p><a class="btn cta" href="publish.html">Become an advertiser</a></div>' : '');
    bind();
    if (me && tab === 'ads') addTools();
  }
  function bind() {
    root.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { tab = b.getAttribute('data-t'); draw(); }; });
    var cf = document.getElementById('cf'); if (cf) cf.onchange = function () { catFilter = cf.value; draw(); };
    var b;
    if ((b = document.getElementById('bedit'))) b.onclick = settings;
    if ((b = document.getElementById('bfol'))) b.onclick = async function () {
      var v = await AV.react('follow', pr.id); if (v === null) return; pr.followers_count = (pr.followers_count || 0) + (v ? 1 : -1); draw();
    };
    if ((b = document.getElementById('bmsg'))) b.onclick = async function () {
      if (!AV.need()) return;
      var x = await sb.rpc('start_conversation', { p_other: pr.id });
      if (x.error) return AV.toast(AV.errText(x.error), 'err');
      location.href = 'inbox.html?c=' + x.data;
    };
  }
  function addTools() {
    root.querySelectorAll('.adcard').forEach(function (card) {
      var id = card.getAttribute('data-id'), ad = ads.filter(function (a) { return a.id === id; })[0]; if (!ad) return;
      var h = card.querySelector('.heart'); if (h) h.remove();
      var t = document.createElement('div'); t.className = 'cardtools';
      t.innerHTML = '<a class="btn sm" style="padding:6px 9px" href="publish.html?edit=' + id + '" title="Edit">' + I('edit') + '</a>' +
        '<button data-act="renew" title="Republish">' + I('refresh') + '</button><button data-act="toggle" title="' + (ad.is_active === false ? 'Show' : 'Hide') + '">' + I(ad.is_active === false ? 'eye' : 'eyeoff') + '</button><button data-act="del" title="Delete">' + I('trash') + '</button>';
      card.querySelector('.pic').appendChild(t);
      if (ad.is_active === false) card.style.opacity = '.55';
      t.addEventListener('click', async function (e) {
        var b = e.target.closest('[data-act]'); if (!b) return; e.preventDefault(); e.stopPropagation();
        var act = b.getAttribute('data-act'), r;
        if (act === 'del') { if (!confirm('Delete this ad forever?')) return; r = await sb.from('ads').delete().eq('id', id); if (!r.error) ads = ads.filter(function (a) { return a.id !== id; }); }
        else if (act === 'toggle') { r = await sb.from('ads').update({ is_active: ad.is_active === false }).eq('id', id); if (!r.error) ad.is_active = !(ad.is_active === false); }
        else { r = await sb.rpc('renew_ad', { p_ad_id: id }); }
        if (r.error) return AV.toast(AV.errText(r.error), 'err');
        AV.toast('Done', 'ok'); draw();
      });
    });
  }

  async function settings() {
    var wl = (await sb.from('wallets').select('*').eq('user_id', AV.user.id).maybeSingle()).data;
    var adv = pr.account_type === 'advertiser', file = null;
    var opts = '<option value="">Not set</option>' + Object.keys(AV.COUNTRIES).map(function (k) { return '<option value="' + k + '"' + (pr.country === k ? ' selected' : '') + '>' + AV.COUNTRIES[k] + '</option>'; }).join('');
    var m = AV.modal('<h2>Settings</h2>' +
      (wl ? '<div class="cost">' + I('coin') + '<div><b>' + (wl.coins || 0) + ' coins</b><div class="muted small">' + (wl.free_ads_left || 0) + ' free ad' + (wl.free_ads_left === 1 ? '' : 's') + ' left. Buying coins is coming soon.</div></div></div>' : '') +
      '<div class="center" style="margin-bottom:10px"><label style="cursor:pointer"><span id="av">' + AV.avatar(pr, 'l') + '</span><div class="small muted">' + I('image') + ' Change photo</div><input type="file" id="pic" accept="image/*" class="hide"></label></div>' +
      '<div class="field"><label>Full name</label><input class="in" id="fn" maxlength="60" value="' + esc(pr.full_name) + '"></div>' +
      '<div class="field"><label>Username</label><input class="in" id="un" maxlength="20" value="' + esc(pr.username) + '"></div>' +
      (adv ? '<div class="field"><label>Business name</label><input class="in" id="bn" maxlength="60" value="' + esc(pr.business_name || '') + '"></div>' : '') +
      '<div class="field"><label>Country</label><select class="in" id="co">' + opts + '</select></div><div id="serr"></div>' +
      '<div class="row"><button class="btn cta grow" id="save">Save</button><button class="btn ghost" id="close">Cancel</button></div>' +
      '<div class="sep" style="height:1px;background:var(--line);margin:20px 0"></div><button class="btn danger sm" id="del">' + I('trash') + ' Delete my account</button>');
    m.querySelector('#close').onclick = m.close;
    m.querySelector('#pic').onchange = function (e) { file = e.target.files[0]; if (file) m.querySelector('#av').innerHTML = '<img class="avatar l" src="' + URL.createObjectURL(file) + '" alt="">'; };
    m.querySelector('#save').onclick = async function () {
      var un = m.querySelector('#un').value.trim().toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(un)) return (m.querySelector('#serr').innerHTML = '<div class="msg err">Username: 3-20 characters, a-z, 0-9 and _ only.</div>');
      var upd = { full_name: m.querySelector('#fn').value.trim(), username: un, country: m.querySelector('#co').value || null };
      if (adv) upd.business_name = m.querySelector('#bn').value.trim();
      try {
        if (file) upd.avatar_url = await AV.upload(file, 'image');
        var r = await sb.from('profiles').update(upd).eq('id', AV.user.id).select();
        if (r.error) throw r.error;
        if (!r.data.length) throw new Error('Could not save.');
        location.href = 'profile.html';
      } catch (err) { m.querySelector('#serr').innerHTML = '<div class="msg err">' + esc(AV.errText(err)) + '</div>'; }
    };
    m.querySelector('#del').onclick = function () { m.close(); delAccount(); };
  }
  function delAccount() {
    var email = AV.user.email;
    var m = AV.modal('<h2 style="color:var(--err)">Delete your account</h2><div class="msg err">This is permanent. Your account, ads, photos and videos, messages and all your data will be deleted and cannot be restored.</div>' +
      '<label class="chk"><input type="checkbox" id="ok"><span>I understand that everything will be deleted forever.</span></label><div id="derr"></div>' +
      '<div class="row" style="margin-top:14px"><button class="btn danger grow" id="send" disabled>Send confirmation code</button><button class="btn ghost" id="x">Cancel</button></div>');
    m.querySelector('#x').onclick = m.close;
    m.querySelector('#ok').onchange = function () { m.querySelector('#send').disabled = !this.checked; };
    m.querySelector('#send').onclick = async function () {
      var o = await sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: false } });
      if (o.error) return (m.querySelector('#derr').innerHTML = '<div class="msg err">' + esc(AV.errText(o.error)) + '</div>');
      m.querySelector('.modal').innerHTML = '<h2>Enter the code</h2><p class="muted">We sent a 6-digit code to ' + esc(email) + '.</p><input class="in big-input" id="cd" maxlength="6" inputmode="numeric" placeholder="000000" style="text-align:center;letter-spacing:8px"><div id="derr"></div>' +
        '<div class="row" style="margin-top:14px"><button class="btn danger grow" id="go">Delete my account forever</button><button class="btn ghost" id="x2">Cancel</button></div>';
      m.querySelector('#x2').onclick = m.close;
      m.querySelector('#go').onclick = async function () {
        var v = await sb.auth.verifyOtp({ email: email, token: m.querySelector('#cd').value.trim(), type: 'email' });
        if (v.error) return (m.querySelector('#derr').innerHTML = '<div class="msg err">The code is wrong or expired.</div>');
        if (!confirm('Last question: delete your account forever?')) return m.close();
        var f = await sb.functions.invoke(AV.cfg.DELETE_FUNCTION);
        if (f.error) return (m.querySelector('#derr').innerHTML = '<div class="msg err">Could not delete the account. Please try again.</div>');
        try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { /* ignore */ }
        location.href = 'index.html';
      };
    };
  }
  draw();
  if (me && AV.qs.get('settings')) settings();
});
