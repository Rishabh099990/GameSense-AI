/* ==========================================================================
   ENHANCE.JS
   Additive layer loaded AFTER data.js / app.js / navigation.js / charts.js.
   Contains: theme toggle, ripple, toast, modal/confirm dialog, skeleton
   helpers, FAB, scroll-to-top, route transitions, and an accessibility
   pass over dynamically-rendered elements (toggles, challenge cards).

   Two functions intentionally SHADOW app.js originals by being declared
   again here (goTo, initToggles) — this is a deliberate, additive
   override pattern: same name/signature/contract, so every existing
   onclick="goTo(...)" and initToggles() call across all 11 pages keeps
   working exactly as before, just with a smoother transition layered on.
   ========================================================================== */

/* ============ THEME ============ */
const THEME_KEY = 'gs-theme';

function getTheme() {
  try { return localStorage.getItem(THEME_KEY) || 'dark'; } catch (e) { return 'dark'; }
}

function applyTheme(mode) {
  if (mode === 'light') document.documentElement.setAttribute('data-theme', 'light');
  else document.documentElement.removeAttribute('data-theme');
}

function toggleTheme() {
  const next = getTheme() === 'light' ? 'dark' : 'light';
  try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  applyTheme(next);
  const btn = document.querySelector('.theme-toggle');
  if (btn) renderThemeIcon(btn, next);
}

// Simple sun/moon glyphs (kept local — not added to the shared ICONS set
// in app.js, since this file is meant to stay additive-only).
function renderThemeIcon(el, mode) {
  el.innerHTML = mode === 'light'
    ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
    : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>';
}

function initThemeToggleButton() {
  const btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  renderThemeIcon(btn, getTheme());
  btn.setAttribute('aria-label', 'Toggle light/dark theme');
  btn.addEventListener('click', toggleTheme);
}

/* ============ RIPPLE (event-delegated — needs no per-page init) ============ */
const RIPPLE_SELECTOR = '.btn, .quick-action, .nav-item, .chip, .drill-row, .match-card, .suggested-chip, .challenge-card, .topbar-back, .icon-btn-sm, .theme-toggle';

document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest(RIPPLE_SELECTOR);
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = (e.clientX || rect.left + rect.width / 2) - rect.left - size / 2;
  const y = (e.clientY || rect.top + rect.height / 2) - rect.top - size / 2;
  el.classList.add('ripple-host');
  const span = document.createElement('span');
  span.className = 'ripple-el';
  span.style.width = span.style.height = size + 'px';
  span.style.left = x + 'px';
  span.style.top = y + 'px';
  el.appendChild(span);
  span.addEventListener('animationend', () => span.remove());
});

/* ============ TOAST NOTIFICATIONS ============ */
function ensureToastContainer() {
  let c = document.getElementById('toast-container');
  if (!c) {
    c = document.createElement('div');
    c.id = 'toast-container';
    c.className = 'toast-container';
    c.setAttribute('aria-live', 'polite');
    document.body.appendChild(c);
  }
  return c;
}

function toast(message, type, duration) {
  type = type || 'success';
  duration = duration || 2800;
  const c = ensureToastContainer();
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  const iconName = type === 'success' ? 'checkCircle' : type === 'error' ? 'info' : 'zap';
  el.innerHTML = `<span class="toast-icon">${icon(iconName, 16)}</span><span>${message}</span>`;
  c.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  }, duration);
}

/* ============ MODAL / CONFIRM DIALOG ============ */
function modalEscHandler(e) { if (e.key === 'Escape') closeModal(); }

function showModal(innerHTML, opts) {
  opts = opts || {};
  closeModal();
  const overlay = document.createElement('div');
  overlay.id = 'modal-overlay';
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `<div class="modal-box" role="dialog" aria-modal="true">${innerHTML}</div>`;
  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('show'));
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay && opts.dismissible !== false) closeModal();
  });
  document.addEventListener('keydown', modalEscHandler);
  const focusable = overlay.querySelector('button, input, [tabindex]');
  if (focusable) focusable.focus();
  return overlay;
}

function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  if (!overlay) return;
  overlay.classList.remove('show');
  document.removeEventListener('keydown', modalEscHandler);
  setTimeout(() => overlay.remove(), 200);
}

function confirmDialog(message, confirmLabel) {
  return new Promise((resolve) => {
    const overlay = showModal(`
      <p style="font-size:14px; line-height:1.5;">${message}</p>
      <div class="modal-actions">
        <button class="btn btn-secondary btn-md" id="modalCancel">Cancel</button>
        <button class="btn btn-primary btn-md" id="modalConfirm">${confirmLabel || 'Confirm'}</button>
      </div>`);
    overlay.querySelector('#modalCancel').onclick = () => { closeModal(); resolve(false); };
    overlay.querySelector('#modalConfirm').onclick = () => { closeModal(); resolve(true); };
  });
}

/* ============ ROUTE TRANSITIONS (overrides app.js's simple goTo) ============
   Same signature/contract as the original — every existing
   onclick="goTo('x.html')" across all pages keeps working unchanged. */
function showRouteLoader() {
  let bar = document.getElementById('route-loader');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'route-loader';
    bar.className = 'route-loader';
    document.body.appendChild(bar);
  }
  bar.style.transition = 'none';
  bar.style.width = '0%';
  bar.style.opacity = '1';
  requestAnimationFrame(() => {
    bar.style.transition = 'width 0.3s ease-out, opacity 0.2s ease';
    bar.style.width = '70%';
  });
}

function goTo(url) {
  showRouteLoader();
  const page = document.querySelector('.page');
  if (page) {
    page.classList.add('page-exit');
    setTimeout(() => { window.location.href = url; }, 170);
  } else {
    window.location.href = url;
  }
}

/* ============ INITIAL APP LOADER (brief brand pulse on cold load) ============ */
function initAppLoader() {
  const loader = document.createElement('div');
  loader.className = 'app-loader';
  loader.innerHTML = '<div class="app-loader-mark"></div>';
  document.body.prepend(loader);
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hide');
      setTimeout(() => loader.remove(), 450);
    }, 200);
  });
}

/* ============ SCROLL TO TOP ============ */
function initScrollTop() {
  const btn = document.createElement('button');
  btn.className = 'scroll-top-btn';
  btn.setAttribute('aria-label', 'Scroll to top');
  btn.innerHTML = '<span style="display:inline-flex; transform:rotate(90deg);">' + icon('chevronLeft', 16) + '</span>';
  btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  document.body.appendChild(btn);
  const scrollTarget = document.querySelector('.page') || window;
  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    btn.classList.toggle('show', y > 420);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ============ FLOATING ACTION BUTTON — quick "Ask AI Coach" ============
   Skipped on pages where it would be redundant: the coach page itself,
   the splash/onboarding screen, and detail/utility screens that already
   have their own primary CTA (match-detail's "Ask AI Coach why", settings). */
const FAB_EXCLUDED = ['coach.html', 'index.html', '', 'match-detail.html', 'settings.html'];

function initFAB() {
  const path = location.pathname.split('/').pop();
  if (FAB_EXCLUDED.includes(path)) return;
  if (!document.getElementById('bottom-nav')) return; // only on top-level tab pages
  const fab = document.createElement('button');
  fab.className = 'fab';
  fab.setAttribute('aria-label', 'Ask AI Coach');
  fab.innerHTML = icon('message', 20);
  fab.onclick = () => goTo('coach.html');
  document.body.appendChild(fab);
  requestAnimationFrame(() => setTimeout(() => fab.classList.add('show'), 250));
}

/* ============ SKELETON HELPERS ============
   Usage: skeletonRows(container, count) fills a container with shimmering
   placeholder rows shaped like a match-card, useful for any page that
   wants a loading state before its data is "ready" (all data here is
   synchronous mock data, so this is primarily for the deliberate radar
   chart loading delay in analysis.html, and reusable if async data is
   ever wired in later). */
function skeletonRows(container, count) {
  count = count || 3;
  container.innerHTML = Array.from({ length: count })
    .map(() => '<div class="skeleton skeleton-row"></div>')
    .join('');
}

/* ============ ACCESSIBILITY PASS ============
   Runs after each page's own inline render script has finished (window
   'load' fires after all synchronous script execution), so dynamically
   injected .toggle / .challenge-card elements are present in the DOM
   by the time this runs. Adds ARIA + keyboard support without touching
   navigation.js's existing click handlers. */
function enhanceAccessibility() {
  document.querySelectorAll('.toggle:not([data-a11y])').forEach((t) => {
    t.setAttribute('data-a11y', '1');
    t.setAttribute('role', 'switch');
    t.setAttribute('tabindex', '0');
    t.setAttribute('aria-checked', t.classList.contains('on') ? 'true' : 'false');
    const sync = () => t.setAttribute('aria-checked', t.classList.contains('on') ? 'true' : 'false');
    t.addEventListener('click', () => setTimeout(sync, 0));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.click(); }
    });
  });

  document.querySelectorAll('.challenge-card:not([data-a11y])').forEach((c) => {
    c.setAttribute('data-a11y', '1');
    c.setAttribute('role', 'button');
    c.setAttribute('tabindex', '0');
    c.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); }
    });
  });

  // Quick actions / drill rows / chips are already real <button>/<a> elements
  // in navigation.js + each page's markup, so they're keyboard-operable by
  // default — no extra work needed there.
}

/* ============ ACHIEVEMENT UNLOCK PULSE ============
   Call this on an achievement element right when it transitions from
   locked -> unlocked (hook available for future dynamic-unlock logic;
   also usable directly from the console/devtools while demoing). */
function pulseUnlock(el) {
  el.classList.add('unlock-pulse');
  el.addEventListener('animationend', () => el.classList.remove('unlock-pulse'), { once: true });
}

/* ============ GLOBAL INIT ============ */
window.addEventListener('DOMContentLoaded', () => {
  applyTheme(getTheme());
});

function init3DTiltCards() {
  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach(card => {
    card.style.transition = 'transform 0.15s ease-out, box-shadow 0.15s ease-out';
    card.style.transformStyle = 'preserve-3d';
    
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = ((centerY - y) / centerY) * 8;
      const rotateY = ((x - centerX) / centerX) * 8;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
      card.style.boxShadow = '0 12px 24px rgba(0, 0, 0, 0.35)';
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      card.style.boxShadow = '';
    });
  });
}

window.addEventListener('load', () => {
  initThemeToggleButton();
  initScrollTop();
  initFAB();
  enhanceAccessibility();
  init3DTiltCards();
  const bar = document.getElementById('route-loader');
  if (bar) { bar.style.width = '100%'; setTimeout(() => { bar.style.opacity = '0'; }, 200); }

  // PWA Service Worker Registration
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js')
      .then(reg => console.log('Service Worker registered:', reg.scope))
      .catch(err => console.error('Service Worker registration failed:', err));
  }
});
