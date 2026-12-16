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
  sync();
})();
