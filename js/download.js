AV.ready(function () {
  document.querySelectorAll('[data-dl]').forEach(function (a) {
    var url = AV.cfg[a.getAttribute('data-dl')];
    var label = a.querySelector('span');
    if (url) { a.href = url; if (/^https?:/.test(url)) { a.target = '_blank'; a.rel = 'noopener'; } }
    else { a.removeAttribute('href'); a.style.opacity = '.6'; a.style.cursor = 'not-allowed'; if (label) label.textContent = 'Coming soon'; }
  });
});
