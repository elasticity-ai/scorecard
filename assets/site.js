// Elasticity's RSI Disclosure Scorecard. Shows the evidence for one ask at a time, beside the
// scorecard table: click a row (or use the arrow keys on a row's link) to switch. The address
// (#ask-3) follows the selection, so a link can open a particular ask. Without this script the page
// shows every ask's evidence, one after another.
(function () {
  var details = Array.prototype.slice.call(document.querySelectorAll('.sc-detail'));
  var rows = Array.prototype.slice.call(document.querySelectorAll('.sc-row'));
  if (!details.length || !rows.length) return;
  document.documentElement.classList.add('sc-explorer');
  var pane = document.getElementById('evidence');
  var wide = window.matchMedia('(min-width: 1200px)');   // the two-column layout (see site.css)
  var current = null;
  // The script shows each ask itself, so the articles give up their ids: otherwise the browser would
  // keep scrolling to the one named in the address (#ask-5) while the page loads.
  var byAsk = {};
  details.forEach(function (d) { byAsk[d.getAttribute('data-ask')] = d; d.removeAttribute('id'); });

  function askFrom(hash) {
    var m = /^#(?:ask|row)-(\d+)(?:-[a-z]+)?$/.exec(hash || '');
    return m && byAsk[m[1]] ? m[1] : null;
  }

  function select(n, opts) {
    opts = opts || {};
    n = String(n);
    current = n;
    details.forEach(function (d) { d.hidden = d.getAttribute('data-ask') !== n; });
    rows.forEach(function (r) {
      var on = r.getAttribute('data-ask') === n;
      r.classList.toggle('is-current', on);
      var a = r.querySelector('.sc-ask-link');
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (opts.hash !== false && history.replaceState) history.replaceState(null, '', '#ask-' + n);
    if (wide.matches) pane.scrollTop = 0;
    else if (opts.reveal) byAsk[n].scrollIntoView({ block: 'start' });
  }

  rows.forEach(function (r, i) {
    r.addEventListener('click', function (e) {
      e.preventDefault();
      select(r.getAttribute('data-ask'), { reveal: true });
    });
    var link = r.querySelector('.sc-ask-link');
    link.addEventListener('keydown', function (e) {
      var j = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : -1;
      if (j < 0 || j >= rows.length) return;
      e.preventDefault();
      rows[j].querySelector('.sc-ask-link').focus();
      select(rows[j].getAttribute('data-ask'));
    });
  });

  window.addEventListener('hashchange', function () {
    var n = askFrom(location.hash);
    if (n) select(n, { hash: false, reveal: true });
  });

  // Print every ask's evidence.
  window.addEventListener('beforeprint', function () { details.forEach(function (d) { d.hidden = false; }); });
  window.addEventListener('afterprint', function () { if (current) select(current, { hash: false }); });

  // Hovering over a data-point dot names the data point at once (in place of the slower browser tooltip).
  var tip = document.createElement('div');
  tip.className = 'sc-tip';
  tip.setAttribute('aria-hidden', 'true');
  tip.hidden = true;
  document.body.appendChild(tip);
  Array.prototype.forEach.call(document.querySelectorAll('.sc-dot[title]'), function (d) {
    d.setAttribute('data-tip', d.getAttribute('title'));
    d.removeAttribute('title');
  });
  function hideTip() { tip.hidden = true; }
  document.addEventListener('mouseover', function (e) {
    var d = e.target.closest ? e.target.closest('.sc-dot[data-tip]') : null;
    if (!d) { hideTip(); return; }
    tip.textContent = d.getAttribute('data-tip');
    tip.style.left = '0px';   // measure at full width, not squeezed by the last position
    tip.style.top = '0px';
    tip.hidden = false;
    var r = d.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    var x = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, document.documentElement.clientWidth - w - 8));
    var y = r.top - h - 7;
    if (y < 8) y = r.bottom + 7;
    tip.style.left = Math.round(x) + 'px';
    tip.style.top = Math.round(y) + 'px';
  });
  window.addEventListener('scroll', hideTip, true);

  // Opening the page at an ask (#ask-5): on wide screens keep the page at the top, with that ask in the
  // pane (the browser has already jumped to the anchor); on narrow screens go to the ask's evidence.
  var first = askFrom(location.hash);
  select(first || rows[0].getAttribute('data-ask'), { hash: false });
  if (first) {
    var place = function () {
      if (wide.matches) window.scrollTo(0, 0);
      else byAsk[first].scrollIntoView({ block: 'start' });
    };
    place();
    window.addEventListener('load', place);
  }
})();
