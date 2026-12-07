AV.ready(async function () {
  var I = AV.icon, esc = AV.esc, sb = AV.sb;
  if (!AV.user) { location.href = 'login.html'; return; }
  var p = AV.profile || {};
  if (p.username && p.onboarding_done) { location.href = 'index.html'; return; }
  var box = document.getElementById('setup'), avatarFile = null;
  var countryOpts = '<option value="">Choose your country</option>' + Object.keys(AV.COUNTRIES).map(function (k) { return '<option value="' + k + '">' + AV.COUNTRIES[k] + '</option>'; }).join('');

  function stepProfile(msg) {
    box.innerHTML = '<div class="panel" style="max-width:560px;margin:0 auto"><h1 style="margin:0 0 4px">Set up your profile</h1><p class="muted">Tell us a little about you.</p>' +
      (msg ? '<div class="msg err">' + esc(msg) + '</div>' : '') +
      '<div class="center" style="margin:14px 0"><label style="cursor:pointer;display:inline-block"><div class="ring" style="display:inline-block"><span id="pv">' + AV.avatar({ avatar_url: p.avatar_url, full_name: p.full_name || 'A' }, 'xl') + '</span></div><div class="small muted" style="margin-top:6px">' + I('image') + ' Change photo</div>' +
      '<input type="file" id="pic" accept="image/*" class="hide"></label></div>' +
      '<form id="f"><div class="field"><label>Full name</label><input class="in" id="nm" required maxlength="60" value="' + esc(p.full_name || '') + '"></div>' +
      '<div class="field"><label>Username <span class="cnt">letters, numbers and _ (3-20)</span></label><input class="in" id="un" required pattern="[a-z0-9_]{3,20}" maxlength="20" placeholder="your_name"></div>' +
      '<div class="field"><label>Phone <span class="cnt">optional</span></label><input class="in" id="ph" type="tel" maxlength="25"></div>' +
      '<div class="field"><label>Date of birth <span class="cnt">optional</span></label><input class="in" id="bd" type="date"></div>' +
      '<button class="btn cta block lg" id="go">Continue</button></form></div>';
    document.getElementById('pic').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return; avatarFile = f;
      document.getElementById('pv').innerHTML = '<img class="avatar xl" src="' + URL.createObjectURL(f) + '" alt="">';
    };
    document.getElementById('f').onsubmit = async function (e) {
      e.preventDefault();
      var name = document.getElementById('nm').value.trim(), un = document.getElementById('un').value.trim().toLowerCase();
      var ph = document.getElementById('ph').value.trim(), bd = document.getElementById('bd').value, btn = document.getElementById('go');
      if (!/^[a-z0-9_]{3,20}$/.test(un)) return stepProfileKeep(name, un, 'The username must be 3-20 characters: a-z, 0-9 and _ only.');
      if (bd && (Date.now() - new Date(bd).getTime()) / 31557600000 < 13) return stepProfileKeep(name, un, 'You must be at least 13 years old.');
      btn.disabled = true; btn.textContent = 'Saving...';
      try {
        var upd = { full_name: name, username: un };
        if (avatarFile) upd.avatar_url = await AV.upload(avatarFile, 'image');
        var r = await sb.from('profiles').update(upd).eq('id', AV.user.id).select();
        if (r.error) throw r.error;
        if (!r.data || !r.data.length) throw new Error('Profile not found');
        if (ph || bd) {
          var x = await sb.from('profile_private').upsert({ user_id: AV.user.id, phone: ph || null, birthdate: bd || null });
          if (x.error) throw x.error;
        }
        await AV.loadProfile(); p = AV.profile; stepGoal();
      } catch (err) { stepProfileKeep(name, un, /duplicate|23505|unique/i.test(err.message + err.code) ? 'This username is already taken.' : AV.errText(err)); }
    };
  }
  function stepProfileKeep(name, un, msg) { stepProfile(msg); document.getElementById('nm').value = name; document.getElementById('un').value = un; }

  function stepGoal(msg) {
    box.innerHTML = '<div style="max-width:760px;margin:0 auto"><div class="center"><h1 style="margin:0">What do you want to do?</h1><p class="muted">You can change this later.</p></div>' +
      (msg ? '<div class="msg err">' + esc(msg) + '</div>' : '') +
      '<div class="dl3" style="grid-template-columns:1fr 1fr"><div class="dlcard g" style="cursor:pointer" id="gv"><div class="logo">' + I('eye') + '</div><h2>I want to view ads</h2><p class="muted">Browse offers from around the world, save favorites and message advertisers.</p></div>' +
      '<div class="dlcard a" style="cursor:pointer" id="gp"><div class="logo">' + I('mega') + '</div><h2>I want to post ads</h2><p class="muted">Publish ads for your business. Your first ad is free.</p></div></div>' +
      '<div id="adv"></div></div>';
    document.getElementById('gv').onclick = function () { finish(false); };
    document.getElementById('gp').onclick = function () {
      document.getElementById('adv').innerHTML = '<div class="panel" style="margin-top:16px"><div class="field"><label>Business or brand name</label><input class="in" id="bn" maxlength="60" placeholder="My Store"></div>' +
        '<div class="field"><label>Country</label><select class="in" id="co">' + countryOpts + '</select></div><button class="btn cta block lg" id="go">Continue</button></div>';
      document.getElementById('go').onclick = function () { finish(true); };
    };
  }
  async function finish(adv) {
    try {
      if (adv) {
        var bn = document.getElementById('bn').value.trim(), co = document.getElementById('co').value;
        if (!bn || !co) return AV.toast('Please enter your business name and country.', 'err');
        var r = await sb.rpc('become_advertiser', { p_business_name: bn, p_country: co });
        if (r.error) throw r.error;
      }
      var u = await sb.from('profiles').update({ onboarding_done: true }).eq('id', AV.user.id);
      if (u.error) throw u.error;
      location.href = adv ? 'publish.html' : 'index.html';
    } catch (err) { AV.toast(AV.errText(err), 'err'); }
  }
  if (!p.username) stepProfile(); else stepGoal();
});
