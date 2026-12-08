/* AdVert website - shared core (loaded on every app page) */
(function () {
  'use strict';
  var C = window.AV_CONFIG;

  // Phones and tablets are sent to a download page (the website is for computers).
  var isPhone = /Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(navigator.userAgent) ||
    (window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
  if (isPhone && !document.documentElement.hasAttribute('data-allow-mobile')) {
    window.AV = { ready: function () {} };
    location.replace('mobile.html');
    return;
  }

  var AV = window.AV = {};
  AV.cfg = C;
  AV.qs = new URLSearchParams(location.search);

  /* ---------------- icons (24x24, line style) ---------------- */
  var P = {
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
    bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
    video: '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    gift: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    down: '<polyline points="6 9 12 15 18 9"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m5 0V4a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v2"/>',
    globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
    bag: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    car: '<path d="M3 17h18M4 17v-4l2-5h12l2 5v4"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/><line x1="4" y1="13" x2="20" y2="13"/>',
    game: '<rect x="2" y="6" width="20" height="12" rx="3"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="15" cy="11" r="1"/><circle cx="18" cy="13" r="1"/>',
    shirt: '<path d="M16 3l5 3-2 4-3-1v12H8V9l-3 1-2-4 5-3a4 4 0 0 0 8 0z"/>',
    shoe: '<path d="M2 17v-3l5-1 3-4 3 3c4 0 8 1 8 4v1z"/><line x1="10" y1="9" x2="12" y2="11"/>',
    perfume: '<rect x="7" y="9" width="10" height="12" rx="2"/><rect x="10" y="5" width="4" height="4"/><line x1="9" y1="3" x2="15" y2="3"/>',
    web: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    mega: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a4 4 0 0 1 0 6"/><path d="M18 6a8 8 0 0 1 0 12"/>',
    mail: '<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    play: '<polygon points="5 3 19 12 5 21 5 3"/>',
    github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>',
    bolt2: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    verified: '<path d="M12 2l2.4 2 3.1-.3 1 3 2.6 1.8-1 3 1 3-2.6 1.8-1 3-3.1-.3L12 22l-2.4-2-3.1.3-1-3-2.6-1.8 1-3-1-3 2.6-1.8 1-3 3.1.3z" fill="currentColor" stroke="none"/><path d="M8.5 12l2.5 2.5 4.5-5" stroke="#fff" fill="none"/>',
    coin: '<circle cx="12" cy="12" r="10"/><path d="M14.5 9a2.5 2.5 0 0 0-2.5-1.5c-1.4 0-2.5.8-2.5 2s1.1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2A2.5 2.5 0 0 1 9.5 15"/><line x1="12" y1="6" x2="12" y2="7.5"/><line x1="12" y1="16.5" x2="12" y2="18"/>'
  };
  AV.icon = function (n, cls) {
    return '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || '') + '</svg>';
  };
  var I = AV.icon;

  /* ---------------- data lists ---------------- */
  AV.CATS = [
    { id: 'clothing', name: 'Clothing', icon: 'shirt' },
    { id: 'shoes', name: 'Shoes', icon: 'shoe' },
    { id: 'electronics', name: 'Electronics', icon: 'monitor' },
    { id: 'cars', name: 'Cars', icon: 'car' },
    { id: 'perfumes', name: 'Perfumes', icon: 'perfume' },
    { id: 'apps', name: 'Apps', icon: 'phone' },
    { id: 'games', name: 'Games', icon: 'game' },
    { id: 'websites', name: 'Websites', icon: 'web' },
    { id: 'stores', name: 'Stores', icon: 'bag' },
    { id: 'other', name: 'Other', icon: 'star' }
  ];
  AV.COUNTRIES = {
    TR: 'Turkey', SA: 'Saudi Arabia', AE: 'United Arab Emirates', EG: 'Egypt', JO: 'Jordan', LB: 'Lebanon', SY: 'Syria', IQ: 'Iraq',
    PS: 'Palestine', KW: 'Kuwait', QA: 'Qatar', BH: 'Bahrain', OM: 'Oman', YE: 'Yemen', MA: 'Morocco', DZ: 'Algeria', TN: 'Tunisia',
    LY: 'Libya', SD: 'Sudan', US: 'United States', CA: 'Canada', GB: 'United Kingdom', DE: 'Germany', FR: 'France', ES: 'Spain',
    IT: 'Italy', NL: 'Netherlands', SE: 'Sweden', AU: 'Australia', IN: 'India', PK: 'Pakistan', BD: 'Bangladesh', ID: 'Indonesia',
    MY: 'Malaysia', CN: 'China', JP: 'Japan', KR: 'South Korea', RU: 'Russia', UA: 'Ukraine', BR: 'Brazil', MX: 'Mexico',
    NG: 'Nigeria', ZA: 'South Africa'
  };
  AV.cat = function (id) { return AV.CATS.filter(function (c) { return c.id === id; })[0] || AV.CATS[AV.CATS.length - 1]; };

  /* ---------------- small helpers ---------------- */
  AV.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var esc = AV.esc;
  AV.opt = function (url, w) {
    if (!url) return '';
    var m = '/upload/';
    if (url.indexOf('res.cloudinary.com') < 0 || url.indexOf(m) < 0) return url;
    return url.replace(m, m + 'w_' + (w || 800) + ',c_limit,q_auto,f_auto/');
  };
  AV.optVideo = function (url) {
    var m = '/upload/';
    if (!url || url.indexOf('res.cloudinary.com') < 0 || url.indexOf(m) < 0) return url;
    return url.replace(m, m + 'q_auto,f_mp4,w_960,c_limit/');
  };
  AV.poster = function (url) { return String(url || '').replace(/\.[A-Za-z0-9]+$/, '.jpg'); };
  AV.media = function (ad) {
    var out = [];
    if (Array.isArray(ad.media) && ad.media.length) {
      ad.media.forEach(function (e) {
        if (e && e.url) out.push({ type: e.type || 'image', url: e.url, poster: e.poster || null });
      });
      if (out.length) return out;
    }
    if (ad.media_type === 'video' && ad.video_url) return [{ type: 'video', url: ad.video_url, poster: ad.image_url || null }];
    if (ad.image_url) return [{ type: 'image', url: ad.image_url, poster: null }];
    return [];
  };
  AV.thumb = function (ad, w) {
    var m = AV.media(ad)[0];
    if (!m) return '';
    return AV.opt(m.type === 'video' ? (m.poster || AV.poster(m.url)) : m.url, w || 700);
  };
  AV.timeAgo = function (iso) {
    var t = new Date(iso).getTime();
    if (!t) return '';
    var s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 60) return 'just now';
    var m = Math.floor(s / 60); if (m < 60) return m + (m === 1 ? ' minute ago' : ' minutes ago');
    var h = Math.floor(m / 60); if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
    var d = Math.floor(h / 24); if (d < 30) return d + (d === 1 ? ' day ago' : ' days ago');
    var mo = Math.floor(d / 30); if (mo < 12) return mo + (mo === 1 ? ' month ago' : ' months ago');
    return Math.floor(mo / 12) + ' years ago';
  };
  AV.clock = function (iso) {
    var d = new Date(iso); function z(n) { return (n < 10 ? '0' : '') + n; }
    return z(d.getHours()) + ':' + z(d.getMinutes());
  };
  AV.day = function (iso) {
    var d = new Date(iso), n = new Date();
    function same(a, b) { return a.toDateString() === b.toDateString(); }
    if (same(d, n)) return 'Today';
    if (same(d, new Date(n.getTime() - 864e5))) return 'Yesterday';
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  };
  AV.compact = function (n) {
    n = Number(n) || 0;
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'K';
    return String(n);
  };
  AV.flag = function (code) {
    if (!code) return '';
    return '<img src="https://flagcdn.com/w20/' + esc(String(code).toLowerCase()) + '.png" width="20" height="15" alt="' + esc(code) + '" style="border-radius:3px;vertical-align:-2px">';
  };
  AV.countryName = function (c) { return AV.COUNTRIES[c] || c || ''; };
  AV.hashtags = function (text) {
    var seen = [], re = /[\p{L}\p{N}_]+/gu, m;
    while ((m = re.exec(text || ''))) {
      var t = m[0].toLowerCase();
      if (t.length >= 2 && t.length <= 30 && seen.indexOf(t) < 0) seen.push(t);
      if (seen.length >= 10) break;
    }
    return seen;
  };
  AV.url = function (s) {
    s = String(s || '').trim();
    if (!s) return null;
    if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
    try { new URL(s); return s; } catch (e) { return null; }
  };
  AV.avatar = function (p, size) {
    p = p || {};
    var name = p.business_name || p.full_name || p.username || '?';
    var cls = 'avatar ' + (size || 's');
    if (p.avatar_url) return '<img class="' + cls + '" src="' + esc(AV.opt(p.avatar_url, 200)) + '" alt="">';
    return '<span class="' + cls + '">' + esc(name.trim().charAt(0).toUpperCase()) + '</span>';
  };
  AV.toast = function (msg, kind) {
    var box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.className = 'toasts'; document.body.appendChild(box); }
    var t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(function () { t.remove(); }, 3800);
  };
  AV.modal = function (html) {
    var o = document.createElement('div');
    o.className = 'overlay';
    o.innerHTML = '<div class="modal">' + html + '</div>';
    o.addEventListener('mousedown', function (e) { if (e.target === o) o.remove(); });
    document.body.appendChild(o);
    o.close = function () { o.remove(); };
    return o;
  };
  AV.errText = function (e) {
    var m = (e && (e.message || e.error_description)) || '';
    if (/not_enough_coins/.test(m)) return 'You have no coins left. Coins are needed after your first free ad.';
    if (/message_blocked/.test(m)) return 'This message contains words that are not allowed.';
    if (/duplicate key|23505/.test(m + (e && e.code))) return 'That value is already taken.';
    if (/Invalid login|invalid_credentials/i.test(m)) return 'Wrong email or password.';
    if (/Token has expired|invalid/i.test(m) && /otp|token|code/i.test(m)) return 'The code is wrong or expired.';
    return m || 'Something went wrong. Please try again.';
  };

  /* ---------------- Supabase ---------------- */
  var sb = null;
  try {
    sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' }
    });
  } catch (e) { console.error('Supabase library not loaded', e); }
  AV.sb = sb;
  AV.AD_SELECT = '*, profiles!owner_id(username, full_name, avatar_url, business_name)';
  AV.user = null; AV.profile = null;
  AV.liked = new Set(); AV.saved = new Set(); AV.following = new Set();

  AV.loadProfile = async function () {
    if (!AV.user) return null;
    var r = await sb.from('profiles').select('*').eq('id', AV.user.id).maybeSingle();
    AV.profile = r.data || null;
    return AV.profile;
  };
  async function loadReactions() {
    var r = await sb.from('reactions').select('target_id,kind');
    (r.data || []).forEach(function (x) {
      (x.kind === 'like' ? AV.liked : x.kind === 'save' ? AV.saved : AV.following).add(x.target_id);
    });
  }
  AV.need = function () {
    if (AV.user) return true;
    location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search);
    return false;
  };
  AV.react = async function (kind, id) {
    if (!AV.need()) return null;
    var set = kind === 'like' ? AV.liked : kind === 'save' ? AV.saved : AV.following;
    var has = set.has(id);
    try {
      if (has) {
        var d = await sb.from('reactions').delete().eq('user_id', AV.user.id).eq('target_id', id).eq('kind', kind);
        if (d.error) throw d.error;
        set.delete(id);
      } else {
        var r = await sb.from('reactions').insert({ user_id: AV.user.id, target_id: id, kind: kind });
        if (r.error) throw r.error;
        set.add(id);
      }
      return !has;
    } catch (e) { AV.toast(AV.errText(e), 'err'); return null; }
  };
  AV.upload = async function (file, kind) {
    var fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', C.UPLOAD_PRESET);
    var res = await fetch('https://api.cloudinary.com/v1_1/' + C.CLOUD_NAME + '/' + kind + '/upload', { method: 'POST', body: fd });
    if (!res.ok) throw new Error('Upload failed. Please try again.');
    var j = await res.json();
    return j.secure_url;
  };
  AV.logout = async function () {
    try { await sb.auth.signOut(); } catch (e) { /* ignore */ }
    location.href = 'index.html';
  };
  // where to go after a successful login
  AV.afterLogin = async function (next) {
    var p = await AV.loadProfile();
    if (!p || !p.username || p.onboarding_done !== true) { location.href = 'setup.html'; return; }
    location.href = next || 'index.html';
  };

  /* ---------------- ad card (used on many pages) ---------------- */
  AV.adCard = function (ad, o) {
    o = o || {};
    var p = ad.profiles || {};
    var name = p.business_name || p.full_name || '';
    var th = AV.thumb(ad, 640);
    var m = AV.media(ad)[0];
    var hours = (Date.now() - new Date(ad.created_at).getTime()) / 36e5;
    var flag = '';
    if (hours < 72) flag = '<span class="flag new">' + I('star') + 'New</span>';
    else if ((ad.views_count || 0) >= 100) flag = '<span class="flag hot">' + I('zap') + 'Hot</span>';
    else if ((ad.likes_count || 0) >= 10) flag = '<span class="flag pop">' + I('heart') + 'Popular</span>';
    var saved = AV.saved.has(ad.id);
    var targets = (ad.target_countries || []);
    var where = ad.location_name ? ad.location_name : (targets.length ? targets.slice(0, 2).map(AV.countryName).join(', ') : 'Worldwide');
    return '<article class="adcard" data-id="' + esc(ad.id) + '">' +
      '<a class="pic" href="ad.html?id=' + esc(ad.id) + '">' +
      (th ? '<img loading="lazy" src="' + esc(th) + '" alt="">' : '<div class="ph">' + I(AV.cat(ad.category).icon) + '</div>') +
      flag +
      (m && m.type === 'video' ? '<span class="play">' + I('play') + 'Video</span>' : '') +
      '</a>' +
      '<button class="heart ' + (saved ? 'on' : '') + '" data-save="' + esc(ad.id) + '" title="Save">' + I('heart') + '</button>' +
      '<div class="body">' +
      '<h3><a href="ad.html?id=' + esc(ad.id) + '">' + esc(ad.title) + '</a></h3>' +
      '<div class="meta"><span>' + I('pin') + ' ' + esc(where) + '</span><span>' + I('cal') + ' ' + esc(AV.timeAgo(ad.created_at)) + '</span></div>' +
      '<div class="meta"><span>' + I('eye') + ' ' + AV.compact(ad.views_count) + '</span><span>' + I('heart') + ' ' + AV.compact(ad.likes_count) + '</span><span class="chip">' + esc(AV.cat(ad.category).name) + '</span></div>' +
      '<div class="foot">' +
      (o.noOwner ? '<span></span>' : '<a class="own" href="profile.html?u=' + esc(p.username || '') + '">' + AV.avatar(p, 's') + '<span>' + esc(name) + '</span></a>') +
      '<a class="btn sm" href="ad.html?id=' + esc(ad.id) + '">View ' + I('send') + '</a>' +
      '</div></div></article>';
  };
  document.addEventListener('click', async function (e) {
    var h = e.target.closest('[data-save]');
    if (h) {
      e.preventDefault();
      var r = await AV.react('save', h.getAttribute('data-save'));
      if (r !== null) h.classList.toggle('on', r);
      return;
    }
    var b = e.target.closest('.dd > button');
    document.querySelectorAll('.dd.open').forEach(function (d) { if (!b || d !== b.parentNode) d.classList.remove('open'); });
    if (b) b.parentNode.classList.toggle('open');
  });

  /* ---------------- top bar / sidebar / footer ---------------- */
  AV.nav = function (active) {
    var u = AV.user, p = AV.profile || {};
    var cats = AV.CATS.map(function (c) { return '<a href="search.html?cat=' + c.id + '">' + I(c.icon) + c.name + '</a>'; }).join('');
    function link(href, key, ic, label, extra) {
      return '<a href="' + href + '" class="' + (active === key ? 'on' : '') + '">' + I(ic) + '<span class="t">' + label + '</span>' + (extra || '') + '</a>';
    }
    function dd(btn, items, right) {
      return '<div class="dd ' + (right ? 'right' : '') + '"><button type="button">' + btn + '</button><div class="menu"><div class="in2">' + items + '</div></div></div>';
    }
    var right;
    if (u) {
      right = '<a class="iconbtn" href="inbox.html" title="Notifications">' + I('bell') + '<span class="badge hide" data-unread></span></a>' +
        dd(AV.avatar(p, 's') + I('down'),
          '<a href="profile.html">' + I('user') + 'My profile</a><a href="profile.html?tab=ads">' + I('mega') + 'My ads</a>' +
          '<a href="profile.html?tab=saved">' + I('heart') + 'Favorites</a><a href="profile.html?settings=1">' + I('settings') + 'Settings</a>' +
          '<button type="button" data-logout>' + I('logout') + 'Log out</button>', true);
    } else {
      right = '<a class="btn sm ghost" href="login.html">' + I('login') + 'Log in</a><a class="btn sm" href="login.html?tab=signup">Sign up</a>';
    }
    var h = '<div class="bar">' +
      '<a class="brand" href="index.html"><img src="assets/logo.png" alt=""><span>Ad<b>Vert</b></span></a>' +
      '<div class="links">' +
      link('index.html', 'home', 'home', 'Home') +
      dd(I('grid') + '<span class="t">Categories</span>' + I('down'), cats) +
      link('publish.html', 'publish', 'send', 'Publish Ad') +
      link('download.html', 'download', 'download', 'Download') +
      (u ? link('inbox.html', 'inbox', 'chat', 'Messages', '<span class="badge hide" data-unread></span>') : '') +
      (u ? dd(I('user') + '<span class="t">Profile</span>' + I('down'),
        '<a href="profile.html">' + I('user') + 'My profile</a><a href="profile.html?tab=ads">' + I('mega') + 'My ads</a><a href="profile.html?settings=1">' + I('settings') + 'Settings</a>') : '') +
      '</div>' +
      '<form class="sbox" action="search.html"><input name="q" placeholder="Search ads, categories..." value="' + esc(AV.qs.get('q') || '') + '"><button aria-label="Search">' + I('search') + '</button></form>' +
      right + '</div>';
    var el = document.getElementById('nav');
    if (el) { el.className = 'nav'; el.innerHTML = h; }
  };
  AV.sidebar = function (active) {
    var p = AV.profile || {};
    function a(href, key, ic, label, badge) {
      return '<a href="' + href + '" class="' + (active === key ? 'on' : '') + '">' + I(ic) + label + (badge ? '<span class="badge hide" data-unread></span>' : '') + '</a>';
    }
    return '<aside class="side"><div class="panel sidenav">' +
      a('profile.html', 'profile', 'user', 'My Profile') +
      a('profile.html?tab=ads', 'ads', 'mega', 'My Ads') +
      a('inbox.html', 'inbox', 'chat', 'My Messages', true) +
      a('profile.html?tab=saved', 'saved', 'heart', 'Favorites') +
      a('profile.html?settings=1', 'settings', 'settings', 'Settings') +
      a('privacy.html', 'privacy', 'shield', 'Privacy &amp; Security') +
      a('mailto:' + C.SUPPORT_EMAIL, 'help', 'help', 'Help &amp; Support') +
      '<a href="#" data-logout>' + I('logout') + 'Log Out</a></div>' +
      '<div class="panel promo"><div style="font-size:42px;color:var(--orange)">' + I('mega') + '</div><h3>Get More Views!</h3>' +
      '<div class="small">Create attractive ads and reach more people worldwide.</div><div style="height:12px"></div>' +
      '<a class="btn orange sm" href="publish.html">Publish an ad</a></div></aside>';
  };
  AV.footer = function () {
    var el = document.getElementById('foot');
    if (!el) return;
    el.className = 'foot-bar';
    el.innerHTML = '<div class="in2"><a class="brand" href="index.html"><img src="assets/logo.png" alt="" style="width:34px;height:34px"><span>Ad<b>Vert</b></span></a>' +
      '<span class="muted small">Discover. Connect. Enjoy.</span>' +
      '<nav><a href="index.html">Home</a><a href="search.html">Categories</a><a href="publish.html">Publish Ad</a><a href="download.html">Download</a><a href="pricing.html">Pricing</a>' +
      '<a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a href="refund.html">Refunds</a><a href="mailto:' + esc(C.SUPPORT_EMAIL) + '">Contact</a></nav>' +
      '<span class="muted small">&copy; 2026 AdVert. All rights reserved.</span></div>';
  };
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-logout]')) { e.preventDefault(); AV.logout(); }
  });
  AV.unread = async function () {
    if (!AV.user) return;
    try {
      var r = await sb.rpc('inbox_unread');
      var n = Number(r.data) || 0;
      document.querySelectorAll('[data-unread]').forEach(function (b) {
        b.textContent = n > 99 ? '99+' : n; b.classList.toggle('hide', n <= 0);
      });
    } catch (e) { /* ignore */ }
  };

  AV.hydrate = function (root) {
    (root || document).querySelectorAll('[data-ic]').forEach(function (el) {
      if (el.getAttribute('data-done')) return;
      el.setAttribute('data-done', '1');
      el.insertAdjacentHTML('afterbegin', I(el.getAttribute('data-ic')));
    });
  };

  /* ---------------- start-up ---------------- */
  AV.banner = function (msg) {
    var b = document.getElementById('av-banner');
    if (!b) { b = document.createElement('div'); b.id = 'av-banner'; b.className = 'banner'; var f = document.getElementById('nav'); f.parentNode.insertBefore(b, f.nextSibling); }
    b.innerHTML = msg;
  };
  AV.ready = function (fn, active) {
    function go() {
      (async function () {
        var page = active || document.body.getAttribute('data-page');
        if (!sb) {
          AV.nav(page); AV.footer(); AV.hydrate();
          AV.banner('The connection library could not be loaded. Please check your internet connection, turn off any ad blocker for this site, and refresh the page.');
          return;
        }
        try {
          var s = await sb.auth.getSession();
          AV.user = (s.data && s.data.session && s.data.session.user) || null;
          if (AV.user) { await AV.loadProfile(); await loadReactions(); }
        } catch (e) { console.warn(e); }
        AV.nav(page); AV.footer(); AV.hydrate();
        AV.unread(); setInterval(AV.unread, 30000);
        try { await fn(); } catch (e) { console.error(e); AV.toast(AV.errText(e), 'err'); }
      })();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  };
})();
