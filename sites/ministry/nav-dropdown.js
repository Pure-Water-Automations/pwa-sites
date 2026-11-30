// Specialized Services dropdown in the main nav (desktop). On phone widths the
// sub-list is always visible under the label, so this script only manages the
// desktop popup: hover (mouse only), chevron click, Escape, outside click and focus leaving.
(function () {
  var dd = document.querySelector('[data-nav-dd]');
  if (!dd) return;
  var btn = dd.querySelector('.nav-dd-toggle');
  var list = dd.querySelector('.nav-dd-menu');
  var desktop = window.matchMedia('(min-width: 1025px)');
  var closeTimer = null;
  var openedByHover = false; // a click after a hover-open keeps the menu open

  function setOpen(open) {
    clearTimeout(closeTimer);
    if (!open) openedByHover = false;
    dd.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function isOpen() { return dd.classList.contains('is-open'); }

  btn.addEventListener('click', function () {
    if (openedByHover) { openedByHover = false; setOpen(true); return; }
    setOpen(!isOpen());
  });

  btn.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' && desktop.matches) {
      e.preventDefault();
      setOpen(true);
      var first = list.querySelector('a');
      if (first) first.focus();
    }
  });

  list.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var links = Array.prototype.slice.call(list.querySelectorAll('a'));
    var i = links.indexOf(document.activeElement);
    if (i === -1) return;
    e.preventDefault();
    var next = e.key === 'ArrowDown' ? Math.min(i + 1, links.length - 1) : i - 1;
    if (next < 0) btn.focus(); else links[next].focus();
  });

  dd.addEventListener('pointerenter', function (e) {
    if (e.pointerType === 'mouse' && desktop.matches && !isOpen()) { setOpen(true); openedByHover = true; }
  });
  dd.addEventListener('pointerleave', function (e) {
    if (e.pointerType !== 'mouse' || !desktop.matches) return;
    closeTimer = setTimeout(function () {
      if (!dd.contains(document.activeElement)) setOpen(false);
    }, 150);
  });

  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && isOpen()) {
      var inside = dd.contains(document.activeElement);
      setOpen(false);
      if (inside) btn.focus();
    }
  });

  document.addEventListener('click', function (e) {
    if (isOpen() && !dd.contains(e.target)) setOpen(false);
  });

  dd.addEventListener('focusout', function (e) {
    if (e.relatedTarget && !dd.contains(e.relatedTarget)) setOpen(false);
  });

  desktop.addEventListener('change', function () { setOpen(false); });
})();
