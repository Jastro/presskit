// Modern Mud 0.0.3.0 update page: paints the words in the chosen language
// (030-text.js) and runs the theme picker. Reveals, the top bar and the
// lightbox come from main.js.
(() => {
  const T = window.T030 || {};
  const ORDER = ['es', 'en', 'fr', 'de', 'it', 'pt'];
  const LANGS = ORDER.filter((l) => T[l]);
  const KEY = 'mm-changelog-lang'; // shared with the changelog page
  const langBox = document.getElementById('langs');

  function pickLang() {
    const q = new URLSearchParams(location.search).get('lang');
    if (LANGS.includes(q)) return q;
    try {
      const saved = localStorage.getItem(KEY);
      if (LANGS.includes(saved)) return saved;
    } catch (_) { /* storage blocked */ }
    const nav = (navigator.language || 'es').slice(0, 2).toLowerCase();
    if (LANGS.includes(nav)) return nav;
    return LANGS.includes('en') ? 'en' : 'es';
  }

  let lang = pickLang();

  function paint() {
    const t = Object.assign({}, T.es, T[lang]);
    document.documentElement.lang = lang;
    document.title = t.doc_title;
    // The texts are ours (030-text.js) and may carry <em> and <kbd>.
    document.querySelectorAll('[data-t]').forEach((el) => {
      const v = t[el.dataset.t];
      if (v != null) el.innerHTML = v;
    });
    document.querySelectorAll('[data-t-alt]').forEach((el) => {
      const v = t[el.dataset.tAlt];
      if (v != null) el.alt = v;
    });
    document.querySelectorAll('[data-t-label]').forEach((el) => {
      const v = t[el.dataset.tLabel];
      if (v != null) el.setAttribute('aria-label', v);
    });
    if (langBox) {
      langBox.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.lang === lang)));
    }
    syncThemeAlts();
  }

  function setLang(code) {
    lang = code;
    try { localStorage.setItem(KEY, code); } catch (_) { /* storage blocked */ }
    const url = new URL(location.href);
    url.searchParams.set('lang', code);
    history.replaceState(null, '', url);
    paint();
  }

  if (langBox && LANGS.length > 1) {
    for (const code of LANGS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.lang = code;
      b.textContent = code.toUpperCase();
      b.title = T[code].name;
      b.addEventListener('click', () => setLang(code));
      langBox.appendChild(b);
    }
  }

  // Theme picker: four screenshots of the same screen, one per theme.
  const screen = document.querySelector('[data-theme-screen]');
  const tabs = document.querySelectorAll('[data-pick]');
  function syncThemeAlts() {
    if (!screen) return;
    tabs.forEach((b) => {
      const img = screen.querySelector(`[data-theme="${b.dataset.pick}"]`);
      if (img) img.alt = b.textContent;
    });
  }
  function showTheme(id) {
    screen.querySelectorAll('img').forEach((img) => img.classList.toggle('is-on', img.dataset.theme === id));
    tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === id)));
  }
  if (screen) {
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => showTheme(b.dataset.pick));
      b.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        showTheme(next.dataset.pick);
      });
    });
  }

  paint();
})();
