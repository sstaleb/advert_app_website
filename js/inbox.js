AV.ready(async function () {
  var I = AV.icon, esc = AV.esc, sb = AV.sb;
  if (!AV.need()) return;
  if (!AV.profile || !AV.profile.username) { location.href = 'setup.html'; return; }
  document.getElementById('side').innerHTML = AV.sidebar('inbox'); AV.hydrate();
  var me = AV.user.id, convs = [], notes = [], reads = new Set(), filter = 'all', sel = null, activeChat = null, blocked = false;
  var list = document.getElementById('list'), pane = document.getElementById('pane');
  var EMOJI = ['😀', '😂', '😍', '👍', '🙏', '❤️', '🔥', '👏', '😎', '🤔', '😢', '🎉'];
  var company = function () { return notes.filter(function (n) { return n.kind === 'company'; }); };

  async function load() {
    var a = await sb.rpc('my_conversations');
    convs = a.data || [];
    var b = await sb.from('app_notifications').select('*').order('created_at', { ascending: false }).limit(60);
    notes = b.data || [];
    var c = await sb.from('notification_reads').select('notification_id');
    reads = new Set((c.data || []).map(function (x) { return x.notification_id; }));
    drawList(); AV.unread();
  }
  function drawList() {
    var items = [];
    var co = company();
    if (filter !== 'messages' && co.length) {
      var un = co.filter(function (n) { return !reads.has(n.id); }).length;
      items.push({ t: new Date(co[0].created_at).getTime(), html: '<div class="conv ' + (sel && sel.k === 'co' ? 'on' : '') + '" data-k="co"><span class="avatar m" style="background:var(--g1)">' + I('mega') + '</span><div class="tx"><b>AdVert Team <span class="official">Official</span></b><span>' + esc(co[0].title + ': ' + co[0].body) + '</span></div><div class="tm">' + esc(AV.timeAgo(co[0].created_at)) + (un ? '<span class="badge">' + un + '</span>' : '') + '</div></div>' });
    }
    if (filter !== 'messages') notes.filter(function (n) { return n.kind !== 'company'; }).forEach(function (n) {
      var u = !reads.has(n.id);
      items.push({ t: new Date(n.created_at).getTime(), html: '<div class="conv ' + (sel && sel.k === 'n' && sel.id === n.id ? 'on' : '') + '" data-k="n" data-id="' + n.id + '"><span class="avatar m" style="background:var(--g2)">' + I('bell') + '</span><div class="tx"><b>' + esc(n.title) + '</b><span>' + esc(n.body) + '</span></div><div class="tm">' + esc(AV.timeAgo(n.created_at)) + (u ? '<span class="badge">1</span>' : '') + '</div></div>' });
    });
    if (filter !== 'notifications') convs.forEach(function (c) {
      items.push({ t: new Date(c.last_at || 0).getTime(), html: '<div class="conv ' + (sel && sel.k === 'c' && sel.id === c.id ? 'on' : '') + '" data-k="c" data-id="' + c.id + '">' + AV.avatar({ avatar_url: c.other_avatar, full_name: c.other_name }, 'm') + '<div class="tx"><b>' + esc(c.other_name) + '</b><span>' + esc(c.last_message || '') + '</span></div><div class="tm">' + esc(AV.timeAgo(c.last_at)) + (c.unread > 0 ? '<span class="badge">' + c.unread + '</span>' : '') + '</div></div>' });
    });
    items.sort(function (a, b) { return b.t - a.t; });
    var cnt = { all: convs.length + notes.length, messages: convs.length, notifications: notes.length };
    document.getElementById('ftabs').innerHTML = [['all', 'All'], ['messages', 'Messages'], ['notifications', 'Notifications']].map(function (x) {
      return '<button class="tab ' + (filter === x[0] ? 'on' : '') + '" data-f="' + x[0] + '">' + x[1] + ' (' + cnt[x[0]] + ')</button>';
    }).join('');
    list.innerHTML = items.length ? items.map(function (i) { return i.html; }).join('') : '<div class="empty">' + I('chat') + '<br>No messages yet.</div>';
  }
  async function markNotes(arr) {
    var fresh = arr.filter(function (n) { return !reads.has(n.id); });
    if (!fresh.length) return;
    await sb.from('notification_reads').upsert(fresh.map(function (n) { return { user_id: me, notification_id: n.id }; }));
    fresh.forEach(function (n) { reads.add(n.id); }); drawList(); AV.unread();
  }
  function bubbles(msgs) {
    var out = '', last = '';
    msgs.forEach(function (m) {
      var d = AV.day(m.created_at);
      if (d !== last) { out += '<div class="dayline">' + esc(d) + '</div>'; last = d; }
      out += '<div class="bub ' + (m.sender_id === me ? 'me' : '') + '" data-mid="' + esc(m.id || '') + '">' + esc(m.body) + '<small>' + esc(AV.clock(m.created_at)) + '</small></div>';
    });
    return out;
  }
  function showCompany() {
    var co = company().slice().reverse();
    pane.innerHTML = '<div class="chathead"><span class="avatar m" style="background:var(--g1)">' + I('mega') + '</span><div><b style="font-size:18px">AdVert Team <span class="verified">' + I('verified') + '</span></b><div class="muted small">Official Account</div></div></div>' +
      '<div class="msgs" id="msgs">' + co.map(function (n) { return '<div class="bub"><b>' + esc(n.title) + '</b><br>' + esc(n.body) + '<small>' + esc(AV.day(n.created_at) + ' ' + AV.clock(n.created_at)) + '</small></div>'; }).join('') + '</div>' +
      '<div class="readonly">' + I('lock') + '<span>You cannot reply in this channel. To reach us, write to <a class="tag" href="mailto:' + esc(AV.cfg.SUPPORT_EMAIL) + '">' + esc(AV.cfg.SUPPORT_EMAIL) + '</a>.</span></div>';
    var m = document.getElementById('msgs'); m.scrollTop = m.scrollHeight;
    markNotes(company());
  }
  function showNote(n) {
    pane.innerHTML = '<div class="chathead"><span class="avatar m" style="background:var(--g2)">' + I('bell') + '</span><b style="font-size:18px">' + esc(n.title) + '</b></div><div class="msgs"><div class="bub">' + esc(n.body) + '<small>' + esc(AV.timeAgo(n.created_at)) + '</small></div></div>';
    markNotes([n]);
  }
  async function showChat(c) {
    activeChat = c.id;
    var r = await sb.from('messages').select('*').eq('conversation_id', c.id).order('created_at', { ascending: true });
    var msgs = r.data || [];
    var bl = await sb.from('blocks').select('blocked').eq('blocker', me).eq('blocked', c.other_id);
    blocked = !!(bl.data && bl.data.length);
    pane.innerHTML = '<div class="chathead"><a href="profile.html?u=' + esc(c.other_username || '') + '">' + AV.avatar({ avatar_url: c.other_avatar, full_name: c.other_name }, 'm') + '</a><div class="grow"><b style="font-size:18px">' + esc(c.other_name) + '</b></div>' +
      '<div class="dd right"><button class="iconbtn">' + I('more') + '</button><div class="menu"><button id="mclear">' + I('trash') + 'Delete chat</button><button id="mrep">' + I('shield') + 'Report user</button><button id="mblk">' + I('lock') + (blocked ? 'Unblock user' : 'Block user') + '</button></div></div></div>' +
      '<div class="msgs" id="msgs">' + (msgs.length ? bubbles(msgs) : '<div class="empty">' + I('chat') + '<br>Say hello!</div>') + '</div>' +
      (blocked ? '<div class="readonly">' + I('lock') + 'You blocked this user. Unblock to send messages.</div>' :
        '<div class="composer"><div class="emojis" id="emo">' + EMOJI.map(function (e) { return '<button type="button">' + e + '</button>'; }).join('') + '</div><button class="iconbtn" id="bemo" type="button">' + I('smile') + '</button><input class="in" id="txt" maxlength="1000" placeholder="Type your message..."><button class="btn" id="bsend">' + I('send') + '</button></div>');
    var box = document.getElementById('msgs'); box.scrollTop = box.scrollHeight;
    sb.rpc('mark_read', { p_conversation: c.id }).then(function () { AV.unread(); });
    var txt = document.getElementById('txt');
    if (txt) {
      var send = async function () {
        var body = txt.value.trim(); if (!body) return;
        txt.disabled = true;
        var x = await sb.from('messages').insert({ conversation_id: c.id, sender_id: me, body: body }).select().maybeSingle();
        txt.disabled = false; txt.focus();
        if (x.error) return AV.toast(/message_blocked/.test(x.error.message) ? 'This message contains words that are not allowed.' : /blocked/.test(x.error.message) ? 'You cannot message this user.' : AV.errText(x.error), 'err');
        txt.value = ''; if (x.data) append(x.data);
      };
      document.getElementById('bsend').onclick = send;
      txt.onkeydown = function (e) { if (e.key === 'Enter') send(); };
      document.getElementById('bemo').onclick = function () { document.getElementById('emo').classList.toggle('open'); };
      document.getElementById('emo').onclick = function (e) { if (e.target.tagName === 'BUTTON') { txt.value += e.target.textContent; txt.focus(); } };
    }
    document.getElementById('mclear').onclick = async function () {
      if (!confirm('Delete this chat? The messages disappear from your side.')) return;
      var x = await sb.rpc('clear_conversation', { p_conversation: c.id });
      if (x.error) return AV.toast(AV.errText(x.error), 'err');
      sel = null; activeChat = null; pane.innerHTML = placeholder(); load();
    };
    document.getElementById('mblk').onclick = async function () {
      var x = blocked ? await sb.from('blocks').delete().eq('blocker', me).eq('blocked', c.other_id) : await sb.from('blocks').upsert({ blocker: me, blocked: c.other_id });
      if (x.error) return AV.toast(AV.errText(x.error), 'err');
      showChat(c); load();
    };
    document.getElementById('mrep').onclick = async function () {
      var reason = prompt('Why do you report this user? (threats, spam, scam, inappropriate content...)'); if (!reason || reason.trim().length < 3) return;
      var x = await sb.from('message_reports').insert({ reporter_id: me, reported_user_id: c.other_id, conversation_id: c.id, reason: reason.trim().slice(0, 400) });
      AV.toast(x.error ? AV.errText(x.error) : 'Thank you. We will review this report.', x.error ? 'err' : 'ok');
    };
  }
  function append(m) {
    var box = document.getElementById('msgs'); if (!box || box.querySelector('[data-mid="' + m.id + '"]')) return;
    var e = box.querySelector('.empty'); if (e) e.remove();
    var last = box.querySelectorAll('.dayline'); var d = AV.day(m.created_at);
    if (!last.length || last[last.length - 1].textContent !== d) box.insertAdjacentHTML('beforeend', '<div class="dayline">' + esc(d) + '</div>');
    box.insertAdjacentHTML('beforeend', bubbles([m]).replace(/<div class="dayline">.*?<\/div>/, ''));
    box.scrollTop = box.scrollHeight;
  }
  function placeholder() { return '<div class="empty" style="margin:auto">' + I('chat') + '<h3>Select a conversation</h3>Your messages and notifications appear here.</div>'; }

  list.addEventListener('click', function (e) {
    var el = e.target.closest('.conv'); if (!el) return;
    var k = el.getAttribute('data-k'), id = el.getAttribute('data-id');
    sel = { k: k, id: id };
    if (k === 'co') { activeChat = null; showCompany(); }
    else if (k === 'n') { activeChat = null; showNote(notes.filter(function (n) { return n.id === id; })[0]); }
    else showChat(convs.filter(function (c) { return c.id === id; })[0]);
    drawList();
  });
  document.getElementById('ftabs').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { filter = b.getAttribute('data-f'); drawList(); } });
  document.getElementById('markall').onclick = async function () { await sb.rpc('mark_notifications_read'); await load(); };

  // live: new messages arrive without refreshing
  var t = null;
  sb.channel('inbox-live').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, function (p) {
    var m = p.new;
    if (m.conversation_id === activeChat) { append(m); if (m.sender_id !== me) sb.rpc('mark_read', { p_conversation: m.conversation_id }); }
    clearTimeout(t); t = setTimeout(load, 600);
  }).subscribe();

  pane.innerHTML = placeholder();
  await load();
  var want = AV.qs.get('c');
  if (want) { var c = convs.filter(function (x) { return x.id === want; })[0]; if (c) { sel = { k: 'c', id: c.id }; showChat(c); drawList(); } }
});
