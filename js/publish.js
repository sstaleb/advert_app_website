AV.ready(async function () {
  var I = AV.icon, esc = AV.esc, sb = AV.sb;
  if (!AV.need()) return;
  document.getElementById('side').innerHTML = AV.sidebar('');
  AV.hydrate(); AV.unread();
  var root = document.getElementById('pubroot');
  var editId = AV.qs.get('edit');

  // ---- must be an advertiser ----
  if (!AV.profile || !AV.profile.username) { location.href = 'setup.html'; return; }
  if (AV.profile.account_type !== 'advertiser') {
    var opts = '<option value="">Choose your country</option>' + Object.keys(AV.COUNTRIES).map(function (k) { return '<option value="' + k + '">' + AV.COUNTRIES[k] + '</option>'; }).join('');
    root.innerHTML = '<div class="panel" style="max-width:560px"><h2>' + I('mega') + ' Become an advertiser</h2><p class="muted">To publish ads, create your advertiser profile. Your first ad is free.</p>' +
      '<div class="field"><label>Business or brand name</label><input class="in" id="bn" maxlength="60"></div><div class="field"><label>Country</label><select class="in" id="co">' + opts + '</select></div>' +
      '<button class="btn cta lg block" id="go">Continue</button></div>';
    document.getElementById('go').onclick = async function () {
      var bn = document.getElementById('bn').value.trim(), co = document.getElementById('co').value;
      if (!bn || !co) return AV.toast('Please enter your business name and country.', 'err');
      var r = await sb.rpc('become_advertiser', { p_business_name: bn, p_country: co });
      if (r.error) return AV.toast(AV.errText(r.error), 'err');
      location.reload();
    };
    return;
  }

  // ---- state ----
  var photos = [], video = null, countries = [], wallet = null, editing = null;
  if (editId) {
    var e = await sb.from('ads').select('*').eq('id', editId).maybeSingle();
    editing = e.data;
    if (!editing || editing.owner_id !== AV.user.id) { root.innerHTML = '<div class="empty panel">' + I('x') + '<h3>Ad not found</h3></div>'; return; }
    AV.media(editing).forEach(function (m) {
      if (m.type === 'video') video = { url: m.url, poster: m.poster || AV.poster(m.url), secs: null };
      else photos.push({ url: m.url });
    });
    countries = (editing.target_countries || []).slice();
  } else {
    var w = await sb.from('wallets').select('*').eq('user_id', AV.user.id).maybeSingle();
    wallet = w.data;
  }
  var catOpts = AV.CATS.map(function (c) { return '<option value="' + c.id + '">' + c.name + '</option>'; }).join('');
  var ctyOpts = '<option value="">Worldwide</option>' + Object.keys(AV.COUNTRIES).map(function (k) { return '<option value="' + k + '">' + AV.COUNTRIES[k] + '</option>'; }).join('');

  var cost = '';
  if (!editing && wallet) {
    cost = (wallet.free_ads_left > 0)
      ? '<div class="cost">' + I('gift') + '<div><b>Your first ad is free!</b><div class="muted small">After that each ad costs 1 coin.</div></div></div>'
      : '<div class="cost">' + I('coin') + '<div><b>This ad costs 1 coin</b><div class="muted small">You have ' + (wallet.coins || 0) + ' coins.</div></div></div>';
  }
  root.innerHTML =
    '<div class="panel"><div class="row between"><div class="row"><div style="font-size:44px;color:var(--orange)">' + I('mega') + '</div><div><h1 style="margin:0;font-size:32px">' + (editing ? 'Edit Ad' : 'Publish <span style="color:var(--orange)">Ad</span>') + '</h1>' +
    '<div class="muted">Fill in the details below to ' + (editing ? 'update your ad.' : 'create your ad and reach people worldwide!') + '</div></div></div>' +
    '<div class="steps" id="steps"></div></div></div>' +
    '<div class="pub" style="margin-top:16px"><div class="panel">' + cost +
    '<div class="field"><label>Ad Title * <span class="cnt" id="ct">0/100</span></label><input class="in" id="title" maxlength="100" placeholder="Enter a catchy title for your ad..."></div>' +
    '<div class="row" style="align-items:flex-start;gap:14px"><div class="field grow"><label>Category *</label><select class="in" id="cat">' + catOpts + '</select></div>' +
    '<div class="field grow"><label>Country *</label><select class="in" id="cty">' + ctyOpts + '</select><div id="chips" class="row" style="flex-wrap:wrap;margin-top:8px;gap:6px"></div></div></div>' +
    '<div class="field"><label>Description <span class="cnt" id="cd">0/2000</span></label><textarea class="in" id="desc" rows="5" maxlength="2000" placeholder="Describe your product or service in detail..."></textarea></div>' +
    '<div class="field"><label>Photos &amp; Video <span class="cnt">Max: 2 photos + 1 video (video up to 30 seconds)</span></label><div class="media3" id="media"></div></div>' +
    '<div class="field"><label>Website link <span class="cnt">optional</span></label><div class="inwrap">' + I('link') + '<input class="in" id="link" placeholder="https://your-site.com/product"></div></div>' +
    '<div class="field"><label>Hashtags <span class="cnt">optional, max 3</span></label><div class="inwrap">' + I('tag') + '<input class="in" id="tags" placeholder="#electronics #sale #new"></div></div>' +
    '<div class="field"><label>Place <span class="cnt">optional, for local ads</span></label><div class="row"><div class="inwrap grow">' + I('pin') + '<input class="in" id="place" maxlength="80" placeholder="Shop name or city"></div><div class="inwrap grow">' + I('globe') + '<input class="in" id="maps" placeholder="Google Maps link (optional)"></div></div></div></div>' +
    '<div><div class="panel prev"><div class="row between"><h3 class="row">' + I('eye') + ' Live Preview</h3></div><div id="prev"></div></div>' +
    '<div class="panel" style="margin-top:14px"><h3 class="row">' + I('settings') + ' Ad Options</h3><p class="muted small">Your ad is public and visible to everyone for as long as it is active. You can hide, edit or republish it from your profile.</p>' +
    '<label class="chk"><input type="checkbox" id="agree"><span>I agree to the <a class="tag" target="_blank" href="terms.html">Terms of Service</a> and <a class="tag" target="_blank" href="privacy.html">Privacy Policy</a></span></label>' +
    '<div id="err"></div><button class="btn cta block lg" style="margin-top:14px" id="go">' + I('send') + ' ' + (editing ? 'Save changes' : 'Publish Ad') + '</button></div></div></div>';

  var $ = function (id) { return document.getElementById(id); };
  if (editing) {
    $('title').value = editing.title || ''; $('cat').value = editing.category || 'other'; $('desc').value = editing.description || '';
    $('link').value = editing.link_url || ''; $('tags').value = (editing.hashtags || []).map(function (t) { return '#' + t; }).join(' ');
    $('place').value = editing.location_name || ''; $('maps').value = editing.location_url || ''; $('agree').checked = true;
  }

  // ---- media tiles ----
  function tile(kind, idx) {
    var item = kind === 'photo' ? photos[idx] : video;
    var label = kind === 'photo' ? 'Add Photo' : 'Add Video';
    var inner = '';
    if (item) {
      var src = item.preview || (kind === 'photo' ? AV.opt(item.url, 400) : AV.opt(item.poster || AV.poster(item.url), 400));
      inner = '<img src="' + esc(src) + '" alt=""><button class="x" data-rm="' + kind + ':' + idx + '" title="Remove">' + I('x') + '</button>';
    } else {
      inner = I(kind === 'photo' ? 'image' : 'video') + '<b>' + label + '</b><span class="muted small">Click to upload<br>(or drag &amp; drop)</span>';
    }
    return '<div class="drop" data-kind="' + kind + '" data-idx="' + idx + '">' + inner + '</div>';
  }
  function drawMedia() {
    $('media').innerHTML = tile('photo', 0) + tile('photo', 1) + tile('video', 0);
    paint();
  }
  var picker = document.createElement('input'); picker.type = 'file'; picker.className = 'hide'; document.body.appendChild(picker);
  var pending = null;
  picker.onchange = function () { if (picker.files[0] && pending) addFile(pending, picker.files[0]); picker.value = ''; };
  function addFile(kind, f) {
    if (kind === 'photo') {
      if (!/^image\//.test(f.type)) return AV.toast('Please choose an image.', 'err');
      if (f.size > 12 * 1024 * 1024) return AV.toast('The image is too big (max 12 MB).', 'err');
      if (photos.length >= 2) return AV.toast('You can add up to 2 photos.', 'err');
      photos.push({ file: f, preview: URL.createObjectURL(f) }); drawMedia();
    } else {
      if (!/^video\//.test(f.type)) return AV.toast('Please choose a video.', 'err');
      if (f.size > 50 * 1024 * 1024) return AV.toast('The video is too big (max 50 MB).', 'err');
      var v = document.createElement('video'), u = URL.createObjectURL(f);
      v.preload = 'metadata';
      v.onloadedmetadata = function () {
        if (v.duration > 30.5) { URL.revokeObjectURL(u); return AV.toast('The video must be 30 seconds or shorter.', 'err'); }
        var c = document.createElement('canvas'); c.width = 320; c.height = 180;
        v.currentTime = Math.min(0.2, v.duration / 2);
        v.onseeked = function () {
          try { c.width = v.videoWidth / 3; c.height = v.videoHeight / 3; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); } catch (e) { /* no preview */ }
          video = { file: f, preview: c.toDataURL('image/jpeg', .7), secs: Math.ceil(v.duration) }; drawMedia();
        };
      };
      v.onerror = function () { AV.toast('Could not read this video.', 'err'); };
      v.src = u;
    }
  }
  $('media').addEventListener('click', function (e) {
    var rm = e.target.closest('[data-rm]');
    if (rm) { e.stopPropagation(); var k = rm.getAttribute('data-rm').split(':'); if (k[0] === 'photo') photos.splice(Number(k[1]), 1); else video = null; return drawMedia(); }
    var d = e.target.closest('.drop'); if (!d) return;
    var kind = d.getAttribute('data-kind');
    if (kind === 'photo' && photos.length >= 2) return AV.toast('You can add up to 2 photos.', 'err');
    if (kind === 'video' && video) return;
    pending = kind; picker.accept = kind === 'photo' ? 'image/*' : 'video/*'; picker.click();
  });
  ['dragover', 'drop'].forEach(function (ev) {
    $('media').addEventListener(ev, function (e) {
      var d = e.target.closest('.drop'); if (!d) return; e.preventDefault();
      d.classList.toggle('over', ev === 'dragover');
      if (ev === 'drop' && e.dataTransfer.files[0]) addFile(d.getAttribute('data-kind'), e.dataTransfer.files[0]);
    });
  });

  // ---- countries ----
  function drawChips() {
    $('chips').innerHTML = countries.map(function (c) { return '<span class="chip">' + AV.flag(c) + esc(AV.countryName(c)) + ' <button class="link" data-c="' + c + '">&times;</button></span>'; }).join('');
    paint();
  }
  $('cty').onchange = function () { var v = this.value; if (!v) countries = []; else if (countries.indexOf(v) < 0) countries.push(v); this.value = countries.length ? v : ''; drawChips(); };
  $('chips').onclick = function (e) { var b = e.target.closest('[data-c]'); if (b) { countries.splice(countries.indexOf(b.getAttribute('data-c')), 1); drawChips(); } };

  // ---- live preview + steps ----
  function paint() {
    $('ct').textContent = $('title').value.length + '/100'; $('cd').textContent = $('desc').value.length + '/2000';
    var first = photos[0] ? (photos[0].preview || AV.opt(photos[0].url, 600)) : (video ? (video.preview || AV.opt(video.poster || AV.poster(video.url), 600)) : '');
    var tags = AV.hashtags($('tags').value).slice(0, 3);
    var cat = AV.cat($('cat').value);
    $('prev').innerHTML = '<div class="adcard" style="margin-top:6px"><div class="pic">' + (first ? '<img src="' + esc(first) + '" alt="">' : '<div class="ph">' + I(cat.icon) + '</div>') + '<span class="flag">' + I('star') + 'Preview</span></div>' +
      '<div class="body"><h3>' + esc($('title').value || 'Your ad title') + '</h3><div class="meta"><span>' + I('pin') + ' ' + esc($('place').value || (countries.length ? countries.map(AV.countryName).slice(0, 2).join(', ') : 'Worldwide')) + '</span></div>' +
      '<div class="muted small">' + esc(($('desc').value || 'Your description appears here...').slice(0, 110)) + '</div><div><span class="chip">' + esc(cat.name) + '</span> ' + tags.map(function (t) { return '<span class="tag">#' + esc(t) + '</span>'; }).join(' ') + '</div></div></div>';
    var done = [$('title').value.trim().length >= 3, photos.length + (video ? 1 : 0) > 0, !!($('place').value.trim() || countries.length), $('agree').checked && $('title').value.trim().length >= 3];
    $('steps').innerHTML = ['Details', 'Media', 'Location', 'Review'].map(function (n, i) {
      return (i ? '<div class="ln"></div>' : '') + '<div class="st ' + (done[i] ? 'done' : '') + '"><b>' + (i + 1) + '</b>' + n + '</div>';
    }).join('');
  }
  ['title', 'desc', 'tags', 'place', 'cat', 'agree'].forEach(function (id) { $(id).addEventListener('input', paint); $(id).addEventListener('change', paint); });
  drawMedia(); drawChips();

  // ---- publish ----
  function fail(m) { $('err').innerHTML = '<div class="msg err">' + esc(m) + '</div>'; $('go').disabled = false; $('go').innerHTML = I('send') + ' ' + (editing ? 'Save changes' : 'Publish Ad'); }
  $('go').onclick = async function () {
    var title = $('title').value.trim();
    $('err').innerHTML = '';
    if (title.length < 3) return fail('Please write a title (at least 3 characters).');
    if (!photos.length && !video) return fail('Please add at least one photo or a video.');
    var link = AV.url($('link').value);
    if ($('link').value.trim() && !link) return fail('The website link is not valid.');
    if (!$('agree').checked) return fail('Please accept the Terms of Service and Privacy Policy.');
    if (!editing && wallet && wallet.free_ads_left <= 0 && wallet.coins < 1) return fail('You have no coins left. Coins are needed after your first free ad.');
    var btn = $('go'); btn.disabled = true; btn.textContent = 'Uploading...';
    try {
      var vUrl = null, vPoster = null, urls = [];
      if (video) {
        if (video.file) { vUrl = await AV.upload(video.file, 'video'); vPoster = AV.poster(vUrl); } else { vUrl = video.url; vPoster = video.poster; }
      }
      for (var i = 0; i < photos.length; i++) urls.push(photos[i].file ? await AV.upload(photos[i].file, 'image') : photos[i].url);
      var media = [];
      if (vUrl) media.push({ type: 'video', url: vUrl, poster: vPoster });
      urls.forEach(function (u) { media.push({ type: 'image', url: u }); });
      var tags = AV.hashtags($('tags').value).slice(0, 3);
      var place = $('place').value.trim(), maps = AV.url($('maps').value);
      var img = urls[0] || vPoster;
      btn.textContent = 'Publishing...';
      if (editing) {
        var u = await sb.from('ads').update({ title: title, description: $('desc').value.trim(), category: $('cat').value, link_url: link, target_countries: countries, hashtags: tags,
          media: media, image_url: img, video_url: vUrl, media_type: vUrl ? 'video' : 'image', location_name: place || null, location_url: maps }).eq('id', editing.id).select();
        if (u.error) throw u.error;
        if (!u.data || !u.data.length) throw new Error('Could not save.');
        AV.toast('Saved', 'ok'); location.href = 'ad.html?id=' + editing.id;
      } else {
        var r = await sb.rpc('publish_ad', { p_title: title, p_description: $('desc').value.trim(), p_category: $('cat').value, p_image_url: img, p_link_url: link,
          p_target_countries: countries, p_hashtags: tags, p_media_type: vUrl ? 'video' : 'image', p_video_url: vUrl, p_media: media, p_location_name: place || null, p_location_url: maps });
        if (r.error) throw r.error;
        AV.toast('Your ad is live!', 'ok'); location.href = 'ad.html?id=' + r.data;
      }
    } catch (err) { fail(AV.errText(err)); }
  };
});
