AV.ready(async function () {
  var I = AV.icon, esc = AV.esc, sb = AV.sb;
  var nextRaw = AV.qs.get('next') || '';
  var next = /^[a-z0-9_-]+\.html(\?[^#]*)?$/i.test(nextRaw) ? nextRaw : '';
  if (AV.user) return AV.afterLogin(next);   // already logged in (also after Google)

  var right = document.getElementById('right');
  var google = '<svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-7.9-6.2a24 24 0 0 0 0 21.6l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z"/></svg>';

  function seg(on) {
    return '<div class="seg"><button data-tab="login" class="' + (on === 'login' ? 'on' : '') + '">' + I('user') + ' Login</button>' +
      '<button data-tab="signup" class="' + (on === 'signup' ? 'on' : '') + '">' + I('users') + ' Create Account</button></div>';
  }
  function note(kind, text) { return text ? '<div class="msg ' + kind + '">' + esc(text) + '</div>' : ''; }
  function pwField(id, ph) {
    return '<div class="field inwrap">' + I('lock') + '<input class="in" id="' + id + '" type="password" placeholder="' + ph + '" autocomplete="' + (id === 'pw' ? 'current-password' : 'new-password') + '"><button type="button" class="eye" data-eye="' + id + '">' + I('eye') + '</button></div>';
  }
  function googleBtn() {
    return '<div class="or">or continue with</div><button class="google" id="gbtn" type="button">' + google + ' Continue with Google</button>';
  }
  async function wireCommon() {
    right.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { b.getAttribute('data-tab') === 'login' ? viewLogin() : viewSignup(); }; });
    right.querySelectorAll('[data-eye]').forEach(function (b) {
      b.onclick = function () { var i = document.getElementById(b.getAttribute('data-eye')); i.type = i.type === 'password' ? 'text' : 'password'; };
    });
    var g = document.getElementById('gbtn');
    if (g) g.onclick = async function () {
      var r = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: new URL('login.html' + (next ? '?next=' + encodeURIComponent(next) : ''), location.href).href } });
      if (r.error) AV.toast(AV.errText(r.error), 'err');
    };
  }
  function busy(btn, on, label) { btn.disabled = on; btn.innerHTML = on ? 'Please wait...' : label; }

  function viewLogin(msg, kind) {
    right.innerHTML = seg('login') + '<div class="center"><h2 style="margin:0;font-size:30px">Welcome Back!</h2><p class="muted" style="margin:4px 0 20px">Sign in to your AdVert account</p></div>' +
      note(kind || 'err', msg) +
      '<form id="f"><div class="field inwrap">' + I('mail') + '<input class="in" id="em" type="email" placeholder="Email Address" autocomplete="email" required></div>' +
      pwField('pw', 'Password') +
      '<div class="row between" style="margin-bottom:16px"><span class="muted small">A code will be sent to your email.</span><button type="button" class="link" id="forgot">Forgot Password?</button></div>' +
      '<button class="btn cta block lg" id="go">' + I('login') + ' Login</button></form>' + googleBtn() +
      '<p class="center muted" style="margin-top:18px">Don\'t have an account? <button class="link" data-tab="signup" style="color:var(--orange)">Create Account &rarr;</button></p>';
    wireCommon();
    document.getElementById('forgot').onclick = viewForgot;
    document.getElementById('f').onsubmit = async function (e) {
      e.preventDefault();
      var email = document.getElementById('em').value.trim(), pw = document.getElementById('pw').value, btn = document.getElementById('go');
      busy(btn, true);
      try {
        var r = await sb.auth.signInWithPassword({ email: email, password: pw });
        if (r.error) {
          if (/not confirmed/i.test(r.error.message)) {
            await sb.auth.resend({ type: 'signup', email: email });
            return viewCode('signup', email);
          }
          throw r.error;
        }
        await sb.auth.signOut({ scope: 'local' });
        var o = await sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: false } });
        if (o.error) throw o.error;
        viewCode('login', email);
      } catch (err) { viewLogin(AV.errText(err)); }
    };
  }
  function viewSignup(msg) {
    right.innerHTML = seg('signup') + '<div class="center"><h2 style="margin:0;font-size:30px">Create your account</h2><p class="muted" style="margin:4px 0 20px">Join AdVert for free</p></div>' + note('err', msg) +
      '<form id="f"><div class="field inwrap">' + I('mail') + '<input class="in" id="em" type="email" placeholder="Email Address" autocomplete="email" required></div>' +
      pwField('pw', 'Password (at least 8 characters)') + pwField('pw2', 'Confirm password') +
      '<label class="chk" style="margin-bottom:16px"><input type="checkbox" id="agree" required><span>I agree to the <a class="tag" target="_blank" href="terms.html">Terms</a> and <a class="tag" target="_blank" href="privacy.html">Privacy Policy</a></span></label>' +
      '<button class="btn cta block lg" id="go">' + I('users') + ' Create Account</button></form>' + googleBtn() +
      '<p class="center muted" style="margin-top:18px">Already have an account? <button class="link" data-tab="login" style="color:var(--orange)">Login &rarr;</button></p>';
    wireCommon();
    document.getElementById('f').onsubmit = async function (e) {
      e.preventDefault();
      var email = document.getElementById('em').value.trim(), pw = document.getElementById('pw').value, pw2 = document.getElementById('pw2').value, btn = document.getElementById('go');
      if (pw.length < 8) return viewSignupKeep(email, 'The password must have at least 8 characters.');
      if (pw !== pw2) return viewSignupKeep(email, 'The two passwords do not match.');
      busy(btn, true);
      try {
        var r = await sb.auth.signUp({ email: email, password: pw });
        if (r.error) throw r.error;
        if (r.data.user && r.data.user.identities && r.data.user.identities.length === 0) return viewSignupKeep(email, 'This email is already registered. Please log in.');
        if (r.data.session) return AV.afterLogin(next);
        viewCode('signup', email);
      } catch (err) { viewSignupKeep(email, AV.errText(err)); }
    };
  }
  function viewSignupKeep(email, msg) { viewSignup(msg); document.getElementById('em').value = email; }
  function viewForgot(msg) {
    right.innerHTML = '<div class="center"><h2 style="font-size:28px;margin:0">Reset your password</h2><p class="muted">Enter your email and we will send you a code.</p></div>' + note('err', msg) +
      '<form id="f"><div class="field inwrap">' + I('mail') + '<input class="in" id="em" type="email" placeholder="Email Address" required></div>' +
      '<button class="btn cta block lg" id="go">Send code</button></form><p class="center"><button class="link" id="back">&larr; Back to login</button></p>';
    document.getElementById('back').onclick = function () { viewLogin(); };
    document.getElementById('f').onsubmit = async function (e) {
      e.preventDefault();
      var email = document.getElementById('em').value.trim(); busy(document.getElementById('go'), true);
      var r = await sb.auth.resetPasswordForEmail(email);
      if (r.error) return viewForgot(AV.errText(r.error));
      viewCode('recovery', email);
    };
  }
  function viewNewPass(msg) {
    right.innerHTML = '<div class="center"><h2 style="font-size:28px;margin:0">Choose a new password</h2></div>' + note('err', msg) +
      '<form id="f" style="margin-top:18px">' + pwField('pw', 'New password (at least 8 characters)') + pwField('pw2', 'Confirm new password') +
      '<button class="btn cta block lg" id="go">Save password</button></form>';
    wireCommon();
    document.getElementById('f').onsubmit = async function (e) {
      e.preventDefault();
      var a = document.getElementById('pw').value, b = document.getElementById('pw2').value;
      if (a.length < 8) return viewNewPass('The password must have at least 8 characters.');
      if (a !== b) return viewNewPass('The two passwords do not match.');
      var r = await sb.auth.updateUser({ password: a });
      if (r.error) return viewNewPass(AV.errText(r.error));
      AV.toast('Password changed', 'ok');
      AV.afterLogin(next);
    };
  }
  function viewCode(mode, email, msg) {
    var inputs = '';
    for (var i = 0; i < 6; i++) inputs += '<input inputmode="numeric" maxlength="1" autocomplete="one-time-code" data-i="' + i + '">';
    right.innerHTML = '<div class="center"><div style="font-size:46px;color:var(--orange)">' + I('mail') + '</div><h2 style="font-size:28px;margin:6px 0">Enter the code</h2>' +
      '<p class="muted">We sent a 6-digit code to<br><b style="color:#fff">' + esc(email) + '</b></p></div><div class="codebox">' + inputs + '</div>' + note('err', msg) +
      '<button class="btn cta block lg" id="ok">Verify</button>' +
      '<p class="center muted small" style="margin-top:14px">Did not get it? <button class="link" id="resend">Send again</button> &middot; <button class="link" id="back">Back</button></p>';
    var boxes = Array.prototype.slice.call(right.querySelectorAll('.codebox input'));
    boxes[0].focus();
    boxes.forEach(function (b, i) {
      b.addEventListener('input', function () { b.value = b.value.replace(/\D/g, '').slice(0, 1); if (b.value && boxes[i + 1]) boxes[i + 1].focus(); if (code().length === 6) verify(); });
      b.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !b.value && boxes[i - 1]) boxes[i - 1].focus(); });
      b.addEventListener('paste', function (e) {
        var t = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
        if (!t) return; e.preventDefault();
        t.split('').forEach(function (ch, k) { if (boxes[k]) boxes[k].value = ch; });
        (boxes[Math.min(t.length, 5)]).focus(); if (t.length === 6) verify();
      });
    });
    function code() { return boxes.map(function (b) { return b.value; }).join(''); }
    var verifying = false;
    async function verify() {
      if (verifying || code().length !== 6) return;
      verifying = true;
      var type = mode === 'signup' ? 'signup' : mode === 'recovery' ? 'recovery' : 'email';
      var r = await sb.auth.verifyOtp({ email: email, token: code(), type: type });
      verifying = false;
      if (r.error) return viewCode(mode, email, 'The code is wrong or expired.');
      AV.user = r.data.user || (r.data.session && r.data.session.user) || AV.user;
      if (mode === 'recovery') return viewNewPass();
      AV.afterLogin(next);
    }
    document.getElementById('ok').onclick = verify;
    document.getElementById('back').onclick = function () { mode === 'signup' ? viewSignup() : viewLogin(); };
    var rs = document.getElementById('resend'), wait = false;
    rs.onclick = async function () {
      if (wait) return;
      wait = true; setTimeout(function () { wait = false; }, 30000);
      var r = mode === 'signup' ? await sb.auth.resend({ type: 'signup', email: email })
        : mode === 'recovery' ? await sb.auth.resetPasswordForEmail(email)
        : await sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: false } });
      AV.toast(r.error ? AV.errText(r.error) : 'A new code was sent', r.error ? 'err' : 'ok');
    };
  }
  if (AV.qs.get('tab') === 'signup') viewSignup(); else viewLogin();
});
