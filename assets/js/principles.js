/**
 * Gita Guide — principles module
 */
const GitaPrinciples = (() => {
  async function initPrinciplesPage() {
    const base = document.body.dataset.base || '';
    const principles = await GitaApp.fetchJSON(`${base}data/principles.json`);
    const list = document.getElementById('principles-list');
    const filter = document.getElementById('principle-filter');
    if (!list) return;

    function render(items) {
      list.innerHTML = items.map(p => `
        <article id="${p.id}" class="scroll-mt-24 p-6 sm:p-8 rounded-2xl bg-white dark:bg-stone-900 border border-sand-dark dark:border-stone-800">
          <div class="flex flex-wrap items-baseline gap-3 mb-2">
            <h2 class="font-display text-2xl font-semibold text-earth dark:text-stone-100">${p.name}</h2>
            <span class="font-devanagari text-gold dark:text-gold-soft">${p.sanskrit}</span>
          </div>
          <p class="text-sage dark:text-sage-light font-medium text-sm mb-4">${p.summary}</p>
          <p class="text-earth dark:text-stone-300 leading-relaxed mb-6">${p.definition}</p>

          <blockquote class="border-l-4 border-gold/50 pl-4 mb-6 italic text-earth-muted dark:text-stone-400">"${p.quote}"</blockquote>

          <h3 class="text-sm font-semibold text-earth dark:text-stone-200 mb-2">Key Verses</h3>
          <ul class="flex flex-wrap gap-2 mb-6">
            ${p.verses.map(v =>
              `<li><a href="${GitaApp.verseRef(v.chapter, v.verse)}" class="text-sm px-3 py-1 rounded-full bg-sage/10 dark:bg-sage/20 text-sage dark:text-sage-light hover:bg-sage/20 transition-colors">${v.chapter}.${v.verse}</a></li>`
            ).join('')}
          </ul>

          <h3 class="text-sm font-semibold text-earth dark:text-stone-200 mb-2">Modern Life Applications</h3>
          <ul class="space-y-2">
            ${p.applications.map(a =>
              `<li class="flex gap-2 text-sm text-earth-muted dark:text-stone-400"><span class="text-sage mt-0.5">•</span><span>${a}</span></li>`
            ).join('')}
          </ul>
        </article>
      `).join('');
    }

    render(principles);

    if (filter) {
      filter.addEventListener('input', () => {
        const q = filter.value.trim();
        const filtered = q
          ? principles.filter(p =>
              GitaApp.fuzzyMatch(p.name, q) ||
              GitaApp.fuzzyMatch(p.summary, q) ||
              GitaApp.fuzzyMatch(p.definition, q)
            )
          : principles;
        render(filtered);
      });
    }
  }

  return { initPrinciplesPage };
})();
