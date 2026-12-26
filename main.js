/* ============================================================
   YANTONG YAN — Portfolio Scripts
   main.js
   ============================================================

   目次 (Table of Contents)
   ─────────────────────────────
   1. Navigation — smooth scroll & active highlight
   2. Modal      — open / close / click-outside
   3. Lightbox   — open / close / prev / next / dots / keyboard
   ─────────────────────────────
*/


/* ============================================================
   1. Navigation
   ============================================================ */

/** Smooth scroll to anchor when a nav-link is clicked */
document.querySelectorAll('.nav-link').forEach(function (link) {
  link.addEventListener('click', function (e) {
    var href = this.getAttribute('href');
    if (!href.startsWith('#')) return;
    e.preventDefault();
    var target = document.querySelector(href);
    if (!target) return;
    var navHeight = document.querySelector('.nav-bar').offsetHeight;
    var top = target.getBoundingClientRect().top + window.scrollY - navHeight;
    window.scrollTo({ top: top, behavior: 'smooth' });
  });
});

/** Highlight the nav-link that matches the current scroll position */
(function () {
  var sectionIds = ['top', 'profile', 'pr', 'works'];
  var linkMap = {};

  sectionIds.forEach(function (id) {
    var el = document.querySelector('.nav-link[href="#' + id + '"]');
    if (el) linkMap[id] = el;
  });

  window.addEventListener('scroll', function () {
    var scrollY = window.scrollY + 120;
    var current = 'top';

    sectionIds.forEach(function (id) {
      var section = document.getElementById(id);
      if (section && section.offsetTop <= scrollY) current = id;
    });

    Object.keys(linkMap).forEach(function (id) {
      linkMap[id].classList.toggle('active', id === current);
    });
  }, { passive: true });
})();


/* ============================================================
   2. Modal
   ============================================================ */

/** Open a work-detail modal by id (e.g. 'work1') */
function openModal(id) {
  var m = document.getElementById('modal-' + id);
  m.classList.add('open');
  /* 埋め込み(iframe)があるモーダルは、開いたときに初めて読み込む */
  m.querySelectorAll('iframe[data-src]').forEach(function (f) { f.src = f.dataset.src; });
  document.body.style.overflow = 'hidden';
}

/** Close a work-detail modal by id */
function stopEmbeds(m) {
  /* 閉じたあとゲームの音が鳴り続けないように、iframeを空にする */
  m.querySelectorAll('iframe[data-src]').forEach(function (f) { f.src = 'about:blank'; });
}

function closeModal(id) {
  var m = document.getElementById('modal-' + id);
  m.classList.remove('open');
  stopEmbeds(m);
  /* Only restore scroll if the lightbox is also closed */
  if (document.getElementById('lightbox').style.display !== 'flex') {
    document.body.style.overflow = '';
  }
}

/** Close modal when the dark overlay (not the box) is clicked */
function closeOutside(event, id) {
  if (event.target === document.getElementById('modal-' + id)) {
    closeModal(id);
  }
}


/* ============================================================
   3. Lightbox
   ============================================================ */

var lbImages = [];   /* [{ src, caption }] */
var lbIndex  = 0;

/** Open the lightbox with an array of images at a given index */
function openLightbox(images, index) {
  lbImages = images;
  lbIndex  = index;
  renderLightbox();
  document.getElementById('lightbox').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

/** Update the lightbox UI for the current lbIndex */
function renderLightbox() {
  var current = lbImages[lbIndex];

  document.getElementById('lb-img').src     = current.src;
  document.getElementById('lb-img').alt     = current.caption || '';
  document.getElementById('lb-caption').textContent = current.caption || '';
  document.getElementById('lb-counter').textContent =
    (lbIndex + 1) + ' / ' + lbImages.length;

  /* Rebuild dot indicators */
  var dotsEl = document.getElementById('lb-dots');
  dotsEl.innerHTML = '';
  lbImages.forEach(function (_, i) {
    var dot = document.createElement('div');
    dot.style.cssText =
      'width:0.5rem; height:0.5rem; border-radius:50%; cursor:pointer;' +
      'transition:background 0.2s; background:' +
      (i === lbIndex ? '#E8386D' : 'rgba(255,255,255,0.25)') + ';';
    dot.addEventListener('click', (function (idx) {
      return function () { lbIndex = idx; renderLightbox(); };
    })(i));
    dotsEl.appendChild(dot);
  });
}

/** Go to previous image (wraps around) */
function lbPrev() {
  lbIndex = (lbIndex - 1 + lbImages.length) % lbImages.length;
  renderLightbox();
}

/** Go to next image (wraps around) */
function lbNext() {
  lbIndex = (lbIndex + 1) % lbImages.length;
  renderLightbox();
}

/** Close the lightbox */
function closeLightbox() {
  document.getElementById('lightbox').style.display = 'none';
  document.body.style.overflow = '';
}

/**
 * Clicking any .modal-img-item that contains a real <img>
 * gathers all sibling images and opens the lightbox.
 */
document.addEventListener('click', function (e) {
  var item = e.target.closest('.modal-img-item');
  if (!item) return;

  var img = item.querySelector('img');
  if (!img) return; /* placeholder — no real image yet */

  var container = item.closest('.modal-images');
  var allImgs   = Array.from(container.querySelectorAll('.modal-img-item img'));
  var images    = allImgs.map(function (i) {
    return { src: i.src, caption: i.alt || i.dataset.caption || '' };
  });

  openLightbox(images, allImgs.indexOf(img));
});

/** Show zoom cursor on image items that have a real <img> */
var cursorObserver = new MutationObserver(function () {
  document.querySelectorAll('.modal-img-item').forEach(function (item) {
    item.style.cursor = item.querySelector('img') ? 'zoom-in' : 'default';
  });
});
cursorObserver.observe(document.body, { childList: true, subtree: true });

/** Close lightbox when clicking the dark background */
document.getElementById('lightbox').addEventListener('click', function (e) {
  if (e.target === this) closeLightbox();
});

/** Keyboard shortcuts */
document.addEventListener('keydown', function (e) {
  /* Lightbox is open → handle arrow keys */
  if (document.getElementById('lightbox').style.display === 'flex') {
    if (e.key === 'ArrowLeft')  lbPrev();
    if (e.key === 'ArrowRight') lbNext();
    if (e.key === 'Escape')     closeLightbox();
    return;
  }
  /* Otherwise ESC closes any open modal */
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(function (modal) {
      modal.classList.remove('open');
      stopEmbeds(modal);
      document.body.style.overflow = '';
    });
  }
});
