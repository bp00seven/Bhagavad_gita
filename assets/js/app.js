/**
 * Gita Guide — shared application utilities
 */
const GitaApp = (() => {
  const STORAGE = {
    theme: 'gita-theme',
    progress: 'gita-progress',
    bookmarks: 'gita-bookmarks',
    lastChapter: 'gita-last-chapter',
  };

  const SITE = {
    name: 'Gita Guide',
    author: 'Your Name',
    homeUrl: 'https://yoursite.com',
  };

  function initTheme() {
    const saved = localStorage.getItem(STORAGE.theme);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = saved === 'dark' || (!saved && prefersDark);
    document.documentElement.classList.toggle('dark', isDark);
    updateThemeIcons(isDark);
  }

  function toggleTheme() {
    const isDark = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem(STORAGE.theme, isDark ? 'dark' : 'light');
    updateThemeIcons(isDark);
  }

  function updateThemeIcons(isDark) {
    document.querySelectorAll('[data-theme-icon="sun"]').forEach(el => {
      el.classList.toggle('hidden', !isDark);
    });
    document.querySelectorAll('[data-theme-icon="moon"]').forEach(el => {
      el.classList.toggle('hidden', isDark);
    });
  }

  function initMobileNav() {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    if (!btn || !menu) return;

    btn.addEventListener('click', () => {
      const open = !menu.classList.contains('hidden');
      menu.classList.toggle('hidden', open);
      btn.setAttribute('aria-expanded', String(!open));
    });

    menu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menu.classList.add('hidden');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function getProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE.progress) || '{}');
    } catch {
      return {};
    }
  }

  function saveProgress(chapter, verse) {
    const progress = getProgress();
    progress[chapter] = Math.max(progress[chapter] || 0, verse);
    localStorage.setItem(STORAGE.progress, JSON.stringify(progress));
    localStorage.setItem(STORAGE.lastChapter, String(chapter));
    updateProgressUI();
  }

  function getOverallProgress() {
    const progress = getProgress();
    const chaptersRead = Object.keys(progress).length;
    return { chaptersRead, total: 18, progress };
  }

  function updateProgressUI() {
    const el = document.getElementById('reading-progress');
    if (!el) return;
    const { chaptersRead, total } = getOverallProgress();
    const pct = Math.round((chaptersRead / total) * 100);
    el.innerHTML = `
      <div class="flex items-center justify-between text-sm mb-1">
        <span class="text-earth-muted dark:text-stone-400">Reading progress</span>
        <span class="font-medium text-sage dark:text-sage-light">${chaptersRead}/${total} chapters</span>
      </div>
      <div class="h-2 bg-sand-dark dark:bg-stone-800 rounded-full overflow-hidden">
        <div class="progress-bar h-full bg-sage dark:bg-sage-light rounded-full" style="width:${pct}%"></div>
      </div>`;
  }

  function getBookmarks() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE.bookmarks) || '[]');
    } catch {
      return [];
    }
  }

  function toggleBookmark(chapter, verse, text) {
    const id = `${chapter}.${verse}`;
    let bookmarks = getBookmarks();
    const exists = bookmarks.find(b => b.id === id);
    if (exists) {
      bookmarks = bookmarks.filter(b => b.id !== id);
    } else {
      bookmarks.push({ id, chapter, verse, text: text.slice(0, 120), added: Date.now() });
    }
    localStorage.setItem(STORAGE.bookmarks, JSON.stringify(bookmarks));
    return !exists;
  }

  function isBookmarked(chapter, verse) {
    return getBookmarks().some(b => b.id === `${chapter}.${verse}`);
  }

  function renderHeader(activePage = '') {
    const base = document.body.dataset.base || '';
    const pages = [
      { href: `${base}index.html`, label: 'Home', id: 'home' },
      { href: `${base}chapters/index.html`, label: 'Chapters', id: 'chapters' },
      { href: `${base}principles.html`, label: 'Principles', id: 'principles' },
      { href: `${base}tools.html`, label: 'Tools', id: 'tools' },
      { href: `${base}about.html`, label: 'About', id: 'about' },
    ];

    const navLinks = pages.map(p =>
      `<a href="${p.href}" class="nav-link px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        activePage === p.id
          ? 'bg-sage/10 text-sage dark:text-sage-light'
          : 'text-earth-muted hover:text-earth dark:text-stone-400 dark:hover:text-stone-200 hover:bg-sand-dark dark:hover:bg-stone-800'
      }" ${activePage === p.id ? 'aria-current="page"' : ''}>${p.label}</a>`
    ).join('');

    const mobileLinks = pages.map(p =>
      `<a href="${p.href}" class="block px-4 py-3 text-earth-muted dark:text-stone-300 hover:bg-sand-dark dark:hover:bg-stone-800 rounded-lg">${p.label}</a>`
    ).join('');

    return `
      <a href="#main" class="skip-link">Skip to content</a>
      <header class="sticky top-0 z-50 backdrop-blur-md bg-sand/90 dark:bg-stone-950/90 border-b border-sand-dark dark:border-stone-800">
        <nav class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
          <div class="flex items-center justify-between h-16">
            <a href="${base}index.html" class="flex items-center gap-2 group">
              <span class="text-2xl" aria-hidden="true">🪷</span>
              <span class="font-display text-xl font-semibold text-earth dark:text-stone-100 group-hover:text-sage dark:group-hover:text-sage-light transition-colors">${SITE.name}</span>
            </a>
            <div class="hidden md:flex items-center gap-1">${navLinks}</div>
            <div class="flex items-center gap-2">
              <button id="theme-toggle" type="button" aria-label="Toggle dark mode"
                class="p-2 rounded-lg text-earth-muted hover:bg-sand-dark dark:text-stone-400 dark:hover:bg-stone-800 transition-colors">
                <svg data-theme-icon="moon" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>
                <svg data-theme-icon="sun" class="w-5 h-5 hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
              </button>
              <button id="mobile-menu-btn" type="button" aria-label="Open menu" aria-expanded="false"
                class="md:hidden p-2 rounded-lg text-earth-muted hover:bg-sand-dark dark:text-stone-400 dark:hover:bg-stone-800">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
              </button>
            </div>
          </div>
          <div id="mobile-menu" class="hidden md:hidden pb-4 space-y-1">${mobileLinks}</div>
        </nav>
      </header>`;
  }

  function renderFooter() {
    const base = document.body.dataset.base || '';
    const year = new Date().getFullYear();
    return `
      <footer class="border-t border-sand-dark dark:border-stone-800 bg-sand-dark/50 dark:bg-stone-900/50 mt-auto">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div class="grid md:grid-cols-3 gap-8">
            <div>
              <p class="font-display text-lg font-semibold text-earth dark:text-stone-100 mb-2">${SITE.name}</p>
              <p class="text-sm text-earth-muted dark:text-stone-400 leading-relaxed">A calm companion for exploring the wisdom of the Bhagavad Gita — philosophy for modern life.</p>
            </div>
            <div>
              <p class="text-sm font-medium text-earth dark:text-stone-200 mb-3">Explore</p>
              <ul class="space-y-2 text-sm text-earth-muted dark:text-stone-400">
                <li><a href="${base}chapters/index.html" class="hover:text-sage dark:hover:text-sage-light">All 18 Chapters</a></li>
                <li><a href="${base}principles.html" class="hover:text-sage dark:hover:text-sage-light">Core Principles</a></li>
                <li><a href="${base}tools.html" class="hover:text-sage dark:hover:text-sage-light">Study Tools</a></li>
              </ul>
            </div>
            <div>
              <p class="text-sm font-medium text-earth dark:text-stone-200 mb-3">Connect</p>
              <p class="text-sm text-earth-muted dark:text-stone-400">
                <a href="${SITE.homeUrl}" class="hover:text-sage dark:hover:text-sage-light underline underline-offset-2" rel="noopener">${SITE.author}'s website</a>
              </p>
            </div>
          </div>
          <p class="mt-8 pt-8 border-t border-sand-dark dark:border-stone-800 text-xs text-earth-muted dark:text-stone-500 text-center">
            © ${year} ${SITE.name}. Translations from public-domain sources. See <a href="${base}about.html" class="underline underline-offset-2 hover:text-sage">About & Sources</a>.
          </p>
        </div>
      </footer>`;
  }

  function mountLayout(activePage) {
    const headerEl = document.getElementById('site-header');
    const footerEl = document.getElementById('site-footer');
    if (headerEl) headerEl.innerHTML = renderHeader(activePage);
    if (footerEl) footerEl.innerHTML = renderFooter();

    document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);
    initMobileNav();
    updateProgressUI();
  }

  function fuzzyMatch(text, query) {
    const t = text.toLowerCase();
    const q = query.toLowerCase().trim();
    if (!q) return false;
    if (t.includes(q)) return true;
    const words = q.split(/\s+/);
    return words.every(w => t.includes(w));
  }

  async function fetchJSON(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`Failed to load ${path}`);
    return res.json();
  }

  function verseRef(ch, v) {
    const base = document.body.dataset.base || '';
    return `${base}chapters/chapter.html?ch=${ch}&v=${v}`;
  }

  return {
    STORAGE,
    SITE,
    initTheme,
    toggleTheme,
    mountLayout,
    getProgress,
    saveProgress,
    getOverallProgress,
    updateProgressUI,
    getBookmarks,
    toggleBookmark,
    isBookmarked,
    fuzzyMatch,
    fetchJSON,
    verseRef,
  };
})();

document.addEventListener('DOMContentLoaded', () => GitaApp.initTheme());
