(function () {
  var email = window.SUPPORT_EMAIL;
  var nodes = document.querySelectorAll('.support-mail');
  for (var i = 0; i < nodes.length; i++) {
    var el = nodes[i];
    if (!email) { continue; }
    el.appendChild(document.createTextNode(' You can also email us at '));
    var a = document.createElement('a');
    a.href = 'mailto:' + email;
    a.textContent = email;
    el.appendChild(a);
    el.appendChild(document.createTextNode('.'));
  }
})();
