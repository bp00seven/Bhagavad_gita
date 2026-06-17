/**
 * Gita Guide — chapters module
 */
const GitaChapters = (() => {
  async function loadChapterList() {
    const base = document.body.dataset.base || '';
    const [chapters, enriched] = await Promise.all([
      GitaApp.fetchJSON(`${base}data/chapters.json`),
      GitaApp.fetchJSON(`${base}data/chapters-enriched.json`),
    ]);

    const enrichedMap = Object.fromEntries(enriched.map(e => [e.number, e]));
    return chapters.map(ch => ({ ...ch, ...enrichedMap[ch.number] }));
  }

  function renderChapterCard(ch, base) {
    const progress = GitaApp.getProgress()[ch.number];
    const pct = progress ? Math.round((progress / ch.verses_count) * 100) : 0;
    return `
      <article class="chapter-card group">
        <a href="${base}chapters/chapter.html?ch=${ch.number}" class="block p-6 rounded-2xl bg-white dark:bg-stone-900 border border-sand-dark dark:border-stone-800 hover:border-sage/40 dark:hover:border-sage-light/30 hover:shadow-lg hover:shadow-sage/5 h-full">
          <div class="flex items-start justify-between gap-4">
            <span class="flex-shrink-0 w-10 h-10 rounded-full bg-sage/10 dark:bg-sage/20 flex items-center justify-center text-sm font-semibold text-sage dark:text-sage-light">${ch.number}</span>
            ${progress ? `<span class="text-xs text-sage dark:text-sage-light">${pct}% read</span>` : ''}
          </div>
          <h2 class="mt-4 font-display text-xl font-semibold text-earth dark:text-stone-100 group-hover:text-sage dark:group-hover:text-sage-light transition-colors">${ch.title_english}</h2>
          <p class="font-devanagari text-sm text-gold dark:text-gold-soft mt-1">${ch.title_sanskrit}</p>
          <p class="mt-3 text-sm text-earth-muted dark:text-stone-400 line-clamp-3 leading-relaxed">${ch.summary.split('\n')[0]}</p>
          <div class="mt-4 flex flex-wrap gap-2">
            ${(ch.themes || []).slice(0, 3).map(t =>
              `<span class="text-xs px-2 py-1 rounded-full bg-sand dark:bg-stone-800 text-earth-muted dark:text-stone-400">${t}</span>`
            ).join('')}
          </div>
          <p class="mt-4 text-xs text-earth-muted dark:text-stone-500">${ch.verses_count} verses</p>
        </a>
      </article>`;
  }

  async function initChapterList() {
    const grid = document.getElementById('chapter-grid');
    if (!grid) return;
    const base = document.body.dataset.base || '';
    const chapters = await loadChapterList();
    grid.innerHTML = chapters.map(ch => renderChapterCard(ch, base)).join('');
  }

  async function initChapterDetail() {
    const params = new URLSearchParams(window.location.search);
    const chNum = parseInt(params.get('ch') || '1', 10);
    const targetVerse = parseInt(params.get('v') || '0', 10);
    const base = document.body.dataset.base || '';

    const [chapterData, enriched] = await Promise.all([
      GitaApp.fetchJSON(`${base}data/verses/chapter-${String(chNum).padStart(2, '0')}.json`),
      GitaApp.fetchJSON(`${base}data/chapters-enriched.json`),
    ]);

    const meta = enriched.find(e => e.number === chNum);
    document.title = `Chapter ${chNum}: ${chapterData.title_english} — Gita Guide`;

    const header = document.getElementById('chapter-header');
    if (header) {
      header.innerHTML = `
        <nav class="text-sm text-earth-muted dark:text-stone-400 mb-4" aria-label="Breadcrumb">
          <a href="${base}chapters/index.html" class="hover:text-sage dark:hover:text-sage-light">Chapters</a>
          <span class="mx-2">/</span>
          <span>Chapter ${chNum}</span>
        </nav>
        <p class="font-devanagari text-lg text-gold dark:text-gold-soft">${chapterData.title_sanskrit}</p>
        <h1 class="font-display text-3xl sm:text-4xl font-semibold text-earth dark:text-stone-100 mt-2">${chapterData.title_english}</h1>
        <p class="text-earth-muted dark:text-stone-400 mt-1">${chapterData.title_meaning} · ${chapterData.verses_count} verses</p>
        <p class="mt-6 text-earth dark:text-stone-300 leading-relaxed max-w-3xl">${chapterData.summary.replace(/\n/g, ' ')}</p>
        ${meta?.themes ? `<div class="mt-4 flex flex-wrap gap-2">${meta.themes.map(t =>
          `<span class="text-xs px-3 py-1 rounded-full bg-sage/10 dark:bg-sage/20 text-sage dark:text-sage-light">${t}</span>`
        ).join('')}</div>` : ''}`;
    }

    if (meta?.key_verses?.length) {
      const keyEl = document.getElementById('key-verses');
      if (keyEl) {
        const keyHtml = await Promise.all(meta.key_verses.map(async kv => {
          const v = chapterData.verses.find(x => x.verse === kv.verse);
          if (!v) return '';
          return renderVerseCard(v, chNum, kv.explanation, true, base);
        }));
        keyEl.innerHTML = `<h2 class="font-display text-2xl font-semibold text-earth dark:text-stone-100 mb-6">Key Verses</h2>
          <div class="space-y-4">${keyHtml.join('')}</div>`;
      }
    }

    const allEl = document.getElementById('all-verses');
    if (allEl) {
      allEl.innerHTML = `
        <div class="flex items-center justify-between mb-6">
          <h2 class="font-display text-2xl font-semibold text-earth dark:text-stone-100">Full Text</h2>
          <label class="flex items-center gap-2 text-sm text-earth-muted dark:text-stone-400 cursor-pointer">
            <input type="checkbox" id="compare-toggle" class="rounded border-sand-dark text-sage focus:ring-sage">
            Compare translations
          </label>
        </div>
        <div id="verses-list" class="space-y-4"></div>`;

      const list = document.getElementById('verses-list');
      list.innerHTML = chapterData.verses.map(v =>
        renderVerseCard(v, chNum, null, false, base)
      ).join('');

      document.getElementById('compare-toggle')?.addEventListener('change', e => {
        document.querySelectorAll('.alt-translation').forEach(el => {
          el.classList.toggle('hidden', !e.target.checked);
        });
      });

      list.addEventListener('click', e => {
        const btn = e.target.closest('[data-bookmark]');
        if (!btn) return;
        const verse = parseInt(btn.dataset.bookmark, 10);
        const v = chapterData.verses.find(x => x.verse === verse);
        const added = GitaApp.toggleBookmark(chNum, verse, v?.translation || '');
        btn.classList.toggle('text-gold', added);
        btn.setAttribute('aria-pressed', String(added));
      });

      list.addEventListener('scroll', () => {}, { passive: true });

      // Track reading progress on scroll
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const verse = parseInt(entry.target.dataset.verse, 10);
            GitaApp.saveProgress(chNum, verse);
          }
        });
      }, { threshold: 0.5 });

      list.querySelectorAll('[data-verse]').forEach(el => observer.observe(el));
    }

    if (targetVerse) {
      setTimeout(() => {
        document.querySelector(`[data-verse="${targetVerse}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 300);
    }

    // Chapter nav
    const nav = document.getElementById('chapter-nav');
    if (nav) {
      const prev = chNum > 1 ? `<a href="?ch=${chNum - 1}" class="text-sm text-sage dark:text-sage-light hover:underline">← Chapter ${chNum - 1}</a>` : '<span></span>';
      const next = chNum < 18 ? `<a href="?ch=${chNum + 1}" class="text-sm text-sage dark:text-sage-light hover:underline">Chapter ${chNum + 1} →</a>` : '<span></span>';
      nav.innerHTML = `<div class="flex justify-between items-center py-6 border-t border-sand-dark dark:border-stone-800">${prev}${next}</div>`;
    }
  }

  function renderVerseCard(v, chNum, explanation, isKey, base) {
    const bookmarked = GitaApp.isBookmarked(chNum, v.verse);
    return `
      <div class="verse-card p-5 sm:p-6 rounded-xl bg-white dark:bg-stone-900 border border-sand-dark dark:border-stone-800 ${isKey ? 'ring-1 ring-sage/20' : ''}" data-verse="${v.verse}" id="verse-${v.verse}">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-semibold text-sage dark:text-sage-light tracking-wide">BG ${chNum}.${v.verse}</span>
          <button type="button" data-bookmark="${v.verse}" aria-pressed="${bookmarked}" aria-label="Bookmark verse ${v.verse}"
            class="p-1.5 rounded-lg hover:bg-sand-dark dark:hover:bg-stone-800 transition-colors ${bookmarked ? 'text-gold' : 'text-earth-muted dark:text-stone-500'}">
            <svg class="w-4 h-4" fill="${bookmarked ? 'currentColor' : 'none'}" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg>
          </button>
        </div>
        <p class="font-devanagari text-base sm:text-lg text-earth dark:text-stone-200 leading-relaxed whitespace-pre-line">${v.sanskrit}</p>
        <p class="mt-3 text-sm italic text-earth-muted dark:text-stone-400 leading-relaxed">${v.transliteration.replace(/\n/g, '<br>')}</p>
        <p class="mt-4 text-earth dark:text-stone-300 leading-relaxed">${v.translation}</p>
        ${v.translation_alt ? `<p class="alt-translation hidden mt-3 pt-3 border-t border-dashed border-sand-dark dark:border-stone-700 text-sm text-earth-muted dark:text-stone-400"><span class="text-xs font-medium block mb-1">Shri Purohit Swami:</span>${v.translation_alt}</p>` : ''}
        ${explanation ? `<p class="mt-4 pt-4 border-t border-sand-dark dark:border-stone-800 text-sm text-earth-muted dark:text-stone-400"><span class="font-medium text-earth dark:text-stone-300">In plain language:</span> ${explanation}</p>` : ''}
        <div class="mt-3 audio-placeholder flex items-center gap-2 text-xs text-earth-muted/60 dark:text-stone-600">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072M12 6v12m-7-6h.01M19 12h.01"/></svg>
          Audio chanting — coming soon
        </div>
      </div>`;
  }

  return { initChapterList, initChapterDetail, loadChapterList };
})();
