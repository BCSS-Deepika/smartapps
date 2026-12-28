/* The SMARTAPPS demo shell, part 2: a working section menu on every screen size.
   Most demos hide their own section links (.navlinks / .nav-links) below about 1240px and offer no
   replacement. This adds a "Sections" button to the demo's own sticky bar, shown only while those
   links are hidden, which opens a dropdown card with the same links. Keyboard: Escape closes and
   returns focus; Tab stays inside the button and the card while it is open.
   Added to each demo by scripts/demos/demo-shell.py; edit here, not in the demos. */
(function () {
  var src = document.querySelector('.navlinks, .nav-links');
  if (!src || !src.parentElement) return;
  var links = Array.prototype.slice.call(src.querySelectorAll('a[href]'));
  if (!links.length) return;

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'sa-secbtn';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'sa-secmenu');
  btn.setAttribute('aria-label', 'Sections');
  btn.innerHTML = '<span class="sa-secbtn__i" aria-hidden="true"><span></span><span></span><span></span></span><span class="sa-secbtn__t">Sections</span>';
  src.parentElement.appendChild(btn);

  var menu = document.createElement('div');
  menu.id = 'sa-secmenu';
  menu.className = 'sa-secmenu';
  menu.hidden = true;
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-label', 'Demo sections');
  var list = document.createElement('ul');
  links.forEach(function (a) {
    var li = document.createElement('li');
    var c = document.createElement('a');
    c.href = a.getAttribute('href');
    c.textContent = a.textContent.trim();
    c.addEventListener('click', function () { close(false); });
    li.appendChild(c);
    list.appendChild(li);
  });
  menu.appendChild(list);
  document.body.appendChild(menu);

  function sync() {
    var hidden = getComputedStyle(src).display === 'none' || src.offsetWidth === 0;
    btn.hidden = !hidden;
    if (!hidden) close(false);
  }
  function place() {
    var r = btn.closest('nav, header, .nav, .top, .bar') || btn.parentElement;
    var b = r.getBoundingClientRect().bottom;
    menu.style.top = Math.max(8, Math.round(b) + 8) + 'px';
  }
  function open() {
    place();
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    var first = menu.querySelector('a');
    if (first) first.focus();
  }
  function close(focus) {
    if (menu.hidden) return;
    menu.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (focus) btn.focus();
  }
  btn.addEventListener('click', function () { menu.hidden ? open() : close(true); });
  document.addEventListener('click', function (e) {
    if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) close(false);
  });
  document.addEventListener('keydown', function (e) {
    if (menu.hidden) return;
    if (e.key === 'Escape') { close(true); return; }
    if (e.key !== 'Tab') return;
    var f = [btn].concat(Array.prototype.slice.call(menu.querySelectorAll('a')));
    var i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });
  addEventListener('scroll', function () { if (!menu.hidden) place(); }, { passive: true });
  addEventListener('resize', sync);
  // The first check waits for the browser's own layout (still before the first paint): measuring here
  // would force an extra layout of the whole page while it loads.
  btn.hidden = true;
  new ResizeObserver(sync).observe(src.parentElement);
})();

/* The SMARTAPPS demo shell, part 3: a readable minimum text size on phones.
   The demos are dense dashboards with labels down to 6.5px, which are unreadable on a phone. Below
   600px, any HTML text smaller than 11px is raised to 11px, including text the demo renders later
   (feeds, tables, tickers). SVG chart text is left alone: it scales with its chart. Desktop is
   unchanged. */
(function () {
  if (!window.matchMedia || !matchMedia('(max-width: 599px)').matches || !window.WeakSet) return;
  var MIN = 11, seen = new WeakSet();
  // An element is settled once it has been seen with text (or sits in an SVG or the shell); empty
  // elements stay unsettled so text the demo fills in later is still checked.
  function check(e) {
    if (seen.has(e)) return;
    if (e.closest('svg, #sa-shell')) { seen.add(e); return; }
    for (var n = e.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && n.nodeValue.trim()) {
        seen.add(e);
        if (parseFloat(getComputedStyle(e).fontSize) < MIN) e.style.setProperty('font-size', MIN + 'px', 'important');
        return;
      }
    }
  }
  function scan(root) {
    if (root.nodeType !== 1) return;
    check(root);
    var els = root.getElementsByTagName('*');
    for (var i = 0; i < els.length; i++) check(els[i]);
  }
  scan(document.body);
  // Later content only: each mutation scans just the nodes it added, and each element is checked once.
  var pending = [], queued = false;
  new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var t = list[i].target;
      if (list[i].type === 'characterData') t = t.parentElement;
      else for (var j = 0; j < list[i].addedNodes.length; j++) pending.push(list[i].addedNodes[j]);
      if (t && t.nodeType === 1) pending.push(t);
    }
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      var q = pending; pending = [];
      for (var k = 0; k < q.length; k++) {
        var n = q[k];
        if (n.nodeType === 3) n = n.parentElement;
        if (n && n.nodeType === 1) { if (n === q[k]) scan(n); else check(n); }
      }
    });
  }).observe(document.body, { childList: true, subtree: true });
})();
