// Blog article: highlight the "On this page" item for the section in view.
// Progressive enhancement: without this script the contents card is a plain numbered list.
// aria-current="location" marks the current item. "Back to contents" keeps the section the
// reader came from highlighted until they scroll into a different section. While a link jump is
// in progress the target stays marked, so the highlight does not flicker through the sections
// the page passes. No animation of its own.
(function () {
  'use strict';

  var links = Array.prototype.slice.call(document.querySelectorAll('.article-toc__list a[href^="#"]'));
  if (!links.length || !('IntersectionObserver' in window)) return;

  var byId = {};
  var sections = [];
  links.forEach(function (a) {
    var id = a.getAttribute('href').slice(1);
    var sec = document.querySelector('.article-section[aria-labelledby="' + id + '"]');
    if (sec) { byId[id] = a; sections.push({ id: id, el: sec }); }
  });
  if (!sections.length) return;

  var last = sections[sections.length - 1];
  var visible = {};
  var atEnd = false;      // the last section is fully on screen (page bottom reached)
  var current = null;
  var pinned = false;     // set by "Back to contents": keep the origin section marked
  var locked = false;     // a link jump is in progress
  var idleTimer = null;

  function mark(id) {
    if (id === current) return;
    if (current && byId[current]) byId[current].removeAttribute('aria-current');
    current = id;
    if (id && byId[id]) byId[id].setAttribute('aria-current', 'location');
  }

  function update() {
    if (locked) return;
    var first = null;
    if (atEnd) first = last.id;
    else for (var i = 0; i < sections.length; i++) { if (visible[sections[i].id]) { first = sections[i].id; break; } }
    if (first) { pinned = false; mark(first); }
    else if (!pinned) mark(null);
  }

  // A section counts as "in view" while it crosses a band just below the fixed nav.
  var band = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { visible[en.target.getAttribute('aria-labelledby')] = en.isIntersecting; });
    update();
  }, { rootMargin: '-96px 0px -60% 0px', threshold: 0 });

  var end = new IntersectionObserver(function (entries) {
    atEnd = entries[0].isIntersecting;
    update();
  }, { threshold: 1 });

  sections.forEach(function (s) { band.observe(s.el); });
  end.observe(last.el);

  function settle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () { locked = false; update(); }, 180);
  }
  window.addEventListener('scroll', function () { if (locked) settle(); }, { passive: true });

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('a');
    if (!t) return;
    var id = null;
    if (t.classList.contains('article-back')) {
      var sec = t.closest('.article-section');
      id = sec && sec.getAttribute('aria-labelledby');
      pinned = true;
    } else if (t.closest('.article-toc__list')) {
      id = t.getAttribute('href').slice(1);
    }
    if (!id || !byId[id]) return;
    locked = true;
    mark(id);
    settle();
  });
})();
