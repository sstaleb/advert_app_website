AV.ready(async function () {
  var I = AV.icon, esc = AV.esc, root = document.getElementById('adroot');
  function missing() {
    root.innerHTML = '<div class="empty panel">' + I('x') + '<h3>Ad not found</h3>It may have been removed or hidden.<br><br><a class="btn" href="index.html">Back to home</a></div>';
  }
  var id = AV.qs.get('id');
  if (!id) return missing();
  var r = await AV.sb.from('ads').select(AV.AD_SELECT).eq('id', id).maybeSingle();
  var ad = r.data;
  if (!ad) return missing();
  document.title = ad.title + ' | AdVert';
  var o = await AV.sb.from('profiles').select('id,username,full_name,business_name,avatar_url,followers_count,account_type').eq('id', ad.owner_id).maybeSingle();
  var owner = o.data || ad.profiles || {};
  var media = AV.media(ad), isOwner = !!AV.user && AV.user.id === ad.owner_id;
  var likes = ad.likes_count || 0, saves = ad.saves_count || 0, cur = 0;

  function mainHtml(m) {
    if (!m) return '<div class="empty">' + I(AV.cat(ad.category).icon) + '</div>';
    if (m.type === 'video') return '<video controls playsinline preload="metadata" poster="' + esc(AV.opt(m.poster || AV.poster(m.url), 900)) + '" src="' + esc(AV.optVideo(m.url)) + '"></video>';
    return '<img src="' + esc(AV.opt(m.url, 1200)) + '" alt="">';
  }
  function render() {
    var tags = (ad.hashtags || []).map(function (t) { return '<a class="tag" href="search.html?q=%23' + encodeURIComponent(t) + '">#' + esc(t) + '</a>'; }).join(' ');
    var link = AV.url(ad.link_url);
    var maps = ad.location_url ? AV.url(ad.location_url) : (ad.location_name ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ad.location_name) : null);
    var targets = ad.target_countries || [];
    var liked = AV.liked.has(ad.id), saved = AV.saved.has(ad.id), fol = AV.following.has(owner.id);
    root.innerHTML = '<div class="adview"><div class="gallery"><div class="main" id="main">' + mainHtml(media[cur]) + '</div>' +
      (media.length > 1 ? '<div class="thumbs">' + media.map(function (m, i) {
        return '<div class="t ' + (i === cur ? 'on' : '') + '" data-i="' + i + '"><img src="' + esc(AV.opt(m.type === 'video' ? (m.poster || AV.poster(m.url)) : m.url, 240)) + '" alt=""></div>';
      }).join('') + '</div>' : '') + '</div>' +
      '<div class="panel"><div class="row" style="flex-wrap:wrap;gap:8px"><span class="chip">' + I(AV.cat(ad.category).icon) + esc(AV.cat(ad.category).name) + '</span>' +
      (targets.length ? targets.slice(0, 6).map(function (c) { return '<span class="chip">' + AV.flag(c) + esc(AV.countryName(c)) + '</span>'; }).join('') : '<span class="chip">' + I('globe') + 'Worldwide</span>') + '</div>' +
      '<h1 style="margin:14px 0 6px;font-size:28px;line-height:1.2">' + esc(ad.title) + '</h1>' +
      '<div class="muted small row" style="gap:16px;flex-wrap:wrap"><span>' + I('cal') + ' ' + esc(AV.timeAgo(ad.created_at)) + '</span><span>' + I('eye') + ' ' + AV.compact(ad.views_count) + ' views</span></div>' +
      (ad.description ? '<p style="white-space:pre-wrap;margin:16px 0">' + esc(ad.description) + '</p>' : '') +
      (tags ? '<div style="margin-bottom:10px">' + tags + '</div>' : '') +
      (ad.location_name ? '<p>' + I('pin') + ' <b>' + esc(ad.location_name) + '</b>' + (maps ? ' &middot; <a class="tag" target="_blank" rel="noopener" href="' + esc(maps) + '">Open in Maps</a>' : '') + '</p>' : '') +
      (link ? '<a class="btn cta lg block" target="_blank" rel="noopener nofollow" href="' + esc(link) + '">' + I('link') + ' Visit website</a>' : '') +
      '<div class="actions"><button class="btn ghost ' + (liked ? 'on' : '') + '" id="blike">' + I('heart') + ' <span id="nl">' + AV.compact(likes) + '</span></button>' +
      '<button class="btn ghost ' + (saved ? 'on' : '') + '" id="bsave">' + I('bookmark') + ' <span id="ns">' + AV.compact(saves) + '</span></button>' +
      '<button class="btn ghost" id="bshare">' + I('share') + ' Share</button>' +
      (isOwner ? '<a class="btn ghost" href="publish.html?edit=' + esc(ad.id) + '">' + I('edit') + ' Edit</a>' : '<button class="btn ghost" id="breport">' + I('shield') + ' Report</button>') + '</div>' +
      '<div class="panel" style="background:rgba(33,22,72,.6)"><div class="row"><a href="profile.html?u=' + esc(owner.username || '') + '">' + AV.avatar(owner, 'l') + '</a>' +
      '<div class="grow"><a href="profile.html?u=' + esc(owner.username || '') + '"><b style="font-size:18px">' + esc(owner.business_name || owner.full_name || '') + '</b></a>' +
      '<div class="muted small">@' + esc(owner.username || '') + ' &middot; ' + AV.compact(owner.followers_count) + ' followers</div></div></div>' +
      (isOwner ? '' : '<div class="row" style="margin-top:12px"><button class="btn ' + (fol ? 'ghost' : '') + '" id="bfollow">' + I('users') + ' ' + (fol ? 'Following' : 'Follow') + '</button>' +
        '<button class="btn ghost" id="bmsg">' + I('chat') + ' Message</button></div>') + '</div></div></div>';
    bind();
  }
  function bind() {
    root.querySelectorAll('.thumbs .t').forEach(function (t) {
      t.addEventListener('click', function () { cur = Number(t.getAttribute('data-i')); render(); });
    });
    var b;
    if ((b = document.getElementById('blike'))) b.onclick = async function () {
      var v = await AV.react('like', ad.id); if (v === null) return; likes += v ? 1 : -1; render();
    };
    if ((b = document.getElementById('bsave'))) b.onclick = async function () {
      var v = await AV.react('save', ad.id); if (v === null) return; saves += v ? 1 : -1; render();
    };
    if ((b = document.getElementById('bshare'))) b.onclick = async function () {
      try { await navigator.clipboard.writeText(location.href); AV.toast('Link copied', 'ok'); } catch (e) { AV.toast(location.href); }
    };
    if ((b = document.getElementById('bfollow'))) b.onclick = async function () {
      var v = await AV.react('follow', owner.id); if (v === null) return; owner.followers_count = (owner.followers_count || 0) + (v ? 1 : -1); render();
    };
    if ((b = document.getElementById('bmsg'))) b.onclick = async function () {
      if (!AV.need()) return;
      var x = await AV.sb.rpc('start_conversation', { p_other: owner.id });
      if (x.error) return AV.toast(AV.errText(x.error), 'err');
      location.href = 'inbox.html?c=' + x.data;
    };
    if ((b = document.getElementById('breport'))) b.onclick = report;
  }
  function report() {
    if (!AV.need()) return;
    var reasons = ['Spam or misleading', 'Scam or fraud', 'Inappropriate content', 'Not an advertisement (entertainment)', 'Other'];
    var m = AV.modal('<h2>Report this ad</h2>' + reasons.map(function (t, i) {
      return '<button class="btn ghost block" style="margin-bottom:8px;justify-content:flex-start" data-r="' + i + '">' + esc(t) + '</button>';
    }).join(''));
    m.addEventListener('click', async function (e) {
      var b = e.target.closest('[data-r]'); if (!b) return;
      var x = await AV.sb.from('reports').insert({ ad_id: ad.id, reporter_id: AV.user.id, reason: reasons[Number(b.getAttribute('data-r'))] });
      m.close();
      if (x.error) AV.toast(x.error.code === '23505' ? 'You already reported this ad.' : AV.errText(x.error), 'err');
      else AV.toast('Thank you. We will review this ad.', 'ok');
    });
  }
  render();
  if (AV.user && !isOwner) setTimeout(function () { AV.sb.rpc('record_view', { p_ad_id: ad.id }); }, 1500);
});
