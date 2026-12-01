// Services page: "What your assistant can carry" detail pop-ups.
// Each "+" button opens one shared modal <dialog> with that card's title and detail list.
// Closes on Escape, the close button or a backdrop click; focus is trapped while open,
// page scroll is locked, and focus returns to the "+" button. No network access.
(function () {
  'use strict';

  var openers = Array.prototype.slice.call(document.querySelectorAll('.svc-more-btn[data-detail]'));
  if (!openers.length) return;

  var dialog = document.createElement('dialog');
  dialog.className = 'svc-dialog';
  dialog.setAttribute('aria-labelledby', 'svc-dialog-title');
  dialog.innerHTML =
    '<div class="svc-dialog__box">' +
      '<div class="svc-dialog__head">' +
        '<h2 class="svc-dialog__title" id="svc-dialog-title"></h2>' +
        '<button class="svc-dialog__close" type="button" aria-label="Close">' +
          '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="svc-dialog__body"></div>' +
    '</div>';
  document.body.appendChild(dialog);

  var title = dialog.querySelector('.svc-dialog__title');
  var body = dialog.querySelector('.svc-dialog__body');
  var closeBtn = dialog.querySelector('.svc-dialog__close');
  var opener = null;
  var FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function open(btn) {
    var card = btn.closest('.svc-handle-card');
    var source = document.getElementById(btn.getAttribute('data-detail'));
    if (!card || !source) return;
    opener = btn;
    title.textContent = card.querySelector('h3').textContent;
    body.innerHTML = '';
    Array.prototype.forEach.call(source.children, function (el) { body.appendChild(el.cloneNode(true)); });
    document.documentElement.classList.add('svc-dialog-open');
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else { dialog.setAttribute('open', ''); dialog.setAttribute('role', 'dialog'); dialog.setAttribute('aria-modal', 'true'); }
    closeBtn.focus();
  }

  function close() {
    if (!dialog.hasAttribute('open')) return;
    if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open');
  }

  // Runs for every way the dialog closes (Escape, button, backdrop).
  dialog.addEventListener('close', function () {
    document.documentElement.classList.remove('svc-dialog-open');
    if (opener) { opener.focus(); opener = null; }
  });

  openers.forEach(function (btn) {
    btn.addEventListener('click', function () { open(btn); });
  });

  closeBtn.addEventListener('click', close);

  // Backdrop: a click that lands on the <dialog> element itself, outside the box.
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) close();
  });

  dialog.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var items = Array.prototype.slice.call(dialog.querySelectorAll(FOCUSABLE));
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();
