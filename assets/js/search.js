/**
 * Gita Guide — search functionality
 */
const GitaSearch = (() => {
  let index = null;

  async function loadIndex() {
    if (index) return index;
    const base = document.body.dataset.base || '';
    index = await GitaApp.fetchJSON(`${base}data/search-index.json`);
    return index;
  }

  function search(query, limit = 20) {
    if (!index || !query.trim()) return [];
    return index
      .filter(item =>
        GitaApp.fuzzyMatch(item.text, query) ||
        GitaApp.fuzzyMatch(item.sanskrit, query) ||
        GitaApp.fuzzyMatch(item.chapter_title, query) ||
        GitaApp.fuzzyMatch(`${item.chapter}.${item.verse}`, query)
      )
      .slice(0, limit);
  }

  function highlight(text, query) {
    if (!query.trim()) return text;
    const words = query.trim().split(/\s+/).filter(Boolean);
    let result = text;
    words.forEach(word => {
      const re = new RegExp(`(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
      result = result.replace(re, '<mark class="search-hit">$1</mark>');
    });
    return result;
  }

  function initSearchPage() {
    const input = document.getElementById('search-input');
    const results = document.getElementById('search-results');
    const principlesEl = document.getElementById('search-principles');
    if (!input || !results) return;

    let principles = [];
    let glossary = [];

    Promise.all([
      loadIndex(),
      GitaApp.fetchJSON((document.body.dataset.base || '') + 'data/principles.json').then(d => { principles = d; }),
      GitaApp.fetchJSON((document.body.dataset.base || '') + 'data/glossary.json').then(d => { glossary = d; }),
    ]).then(() => {
      input.focus();
    });

    let debounce;
    input.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => runSearch(input.value), 200);
    });

    function runSearch(query) {
      if (!query.trim()) {
        results.innerHTML = '<p class="text-earth-muted dark:text-stone-400 text-sm">Type to search verses, principles, and glossary terms.</p>';
        if (principlesEl) principlesEl.innerHTML = '';
        return;
      }

      const verseHits = search(query);
      const principleHits = principles.filter(p =>
        GitaApp.fuzzyMatch(p.name, query) ||
        GitaApp.fuzzyMatch(p.summary, query) ||
        GitaApp.fuzzyMatch(p.definition, query)
      ).slice(0, 5);

      const glossaryHits = glossary.filter(g =>
        GitaApp.fuzzyMatch(g.term, query) ||
        GitaApp.fuzzyMatch(g.definition, query)
      ).slice(0, 5);

      let html = '';

      if (verseHits.length) {
        html += `<h3 class="text-sm font-semibold text-earth dark:text-stone-200 mb-3">Verses (${verseHits.length})</h3><ul class="space-y-3 mb-8">`;
        verseHits.forEach(hit => {
          html += `<li class="verse-card p-4 rounded-xl bg-white dark:bg-stone-900 border border-sand-dark dark:border-stone-800">
            <a href="${GitaApp.verseRef(hit.chapter, hit.verse)}" class="block">
              <span class="text-xs font-medium text-sage dark:text-sage-light">Chapter ${hit.chapter}, Verse ${hit.verse}</span>
              <p class="mt-1 text-sm text-earth dark:text-stone-300">${highlight(hit.text, query)}</p>
            </a></li>`;
        });
        html += '</ul>';
      }

      if (principleHits.length) {
        html += `<h3 class="text-sm font-semibold text-earth dark:text-stone-200 mb-3">Principles</h3><ul class="space-y-2 mb-8">`;
        principleHits.forEach(p => {
          html += `<li><a href="${document.body.dataset.base || ''}principles.html#${p.id}" class="text-sm text-sage dark:text-sage-light hover:underline">${p.name}</a>
            <span class="text-xs text-earth-muted dark:text-stone-500 ml-2">${p.summary}</span></li>`;
        });
        html += '</ul>';
      }

      if (glossaryHits.length) {
        html += `<h3 class="text-sm font-semibold text-earth dark:text-stone-200 mb-3">Glossary</h3><ul class="space-y-2">`;
        glossaryHits.forEach(g => {
          html += `<li class="text-sm"><strong class="text-earth dark:text-stone-200">${g.term}</strong>
            <span class="text-earth-muted dark:text-stone-400"> — ${highlight(g.definition, query)}</span></li>`;
        });
        html += '</ul>';
      }

      if (!html) {
        html = '<p class="text-earth-muted dark:text-stone-400">No results found. Try different keywords.</p>';
      }

      results.innerHTML = html;
    }
  }

  function initHomeSearch() {
    const form = document.getElementById('home-search-form');
    if (!form) return;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const q = document.getElementById('home-search-input')?.value || '';
      const base = document.body.dataset.base || '';
      window.location.href = `${base}tools.html?q=${encodeURIComponent(q)}#search`;
    });
  }

  return { loadIndex, search, initSearchPage, initHomeSearch };
})();
