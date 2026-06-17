/**
 * Gita Guide — interactive tools
 */
const GitaTools = (() => {
  async function initVerseOfDay() {
    const el = document.getElementById('verse-of-day');
    if (!el) return;

    const base = document.body.dataset.base || '';
    const index = await GitaApp.fetchJSON(`${base}data/search-index.json`);

    // Deterministic daily verse based on date
    const today = new Date();
    const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
    const verse = index[seed % index.length];

    el.innerHTML = `
      <p class="text-xs font-medium text-sage dark:text-sage-light mb-2">Verse of the Day · ${today.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      <a href="${GitaApp.verseRef(verse.chapter, verse.verse)}" class="block group">
        <span class="text-sm font-semibold text-earth dark:text-stone-200 group-hover:text-sage dark:group-hover:text-sage-light">Chapter ${verse.chapter}, Verse ${verse.verse}</span>
        <p class="mt-2 font-devanagari text-sm text-gold dark:text-gold-soft">${verse.sanskrit}</p>
        <p class="mt-3 text-earth dark:text-stone-300 leading-relaxed">${verse.text}</p>
      </a>
      <button type="button" id="random-verse-btn" class="mt-4 text-sm text-sage dark:text-sage-light hover:underline">Show another verse →</button>`;

    document.getElementById('random-verse-btn')?.addEventListener('click', () => {
      const random = index[Math.floor(Math.random() * index.length)];
      el.querySelector('a').href = GitaApp.verseRef(random.chapter, random.verse);
      el.querySelector('a span').textContent = `Chapter ${random.chapter}, Verse ${random.verse}`;
      el.querySelector('.font-devanagari').textContent = random.sanskrit;
      el.querySelector('a p:last-child').textContent = random.text;
    });
  }

  async function initQuiz() {
    const el = document.getElementById('quiz-container');
    if (!el) return;

    const base = document.body.dataset.base || '';
    const questions = await GitaApp.fetchJSON(`${base}data/quiz.json`);
    let current = 0;
    let score = 0;
    let answered = false;

    function render() {
      if (current >= questions.length) {
        el.innerHTML = `
          <div class="text-center py-8">
            <p class="font-display text-2xl text-earth dark:text-stone-100 mb-2">Reflection Complete</p>
            <p class="text-earth-muted dark:text-stone-400">You answered ${score} of ${questions.length} correctly.</p>
            <p class="text-sm text-earth-muted dark:text-stone-500 mt-2">Remember: the Gita values understanding over scoring.</p>
            <button type="button" id="quiz-restart" class="mt-6 px-6 py-2 rounded-lg bg-sage text-white hover:bg-sage/90 transition-colors">Start Again</button>
          </div>`;
        document.getElementById('quiz-restart')?.addEventListener('click', () => {
          current = 0; score = 0; answered = false; render();
        });
        return;
      }

      const q = questions[current];
      el.innerHTML = `
        <p class="text-xs text-earth-muted dark:text-stone-500 mb-4">Question ${current + 1} of ${questions.length}</p>
        <p class="text-earth dark:text-stone-200 font-medium mb-4">${q.question}</p>
        <div class="space-y-2" role="radiogroup">${q.options.map((opt, i) =>
          `<button type="button" data-option="${i}" class="quiz-option w-full text-left px-4 py-3 rounded-lg border border-sand-dark dark:border-stone-700 text-sm text-earth dark:text-stone-300 hover:border-sage/40 hover:bg-sage/5 transition-colors">${opt}</button>`
        ).join('')}</div>
        <div id="quiz-feedback" class="hidden mt-4 p-4 rounded-lg bg-sand dark:bg-stone-800 text-sm"></div>
        <button type="button" id="quiz-next" class="hidden mt-4 text-sm text-sage dark:text-sage-light hover:underline">Next question →</button>`;

      el.querySelectorAll('.quiz-option').forEach(btn => {
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const chosen = parseInt(btn.dataset.option, 10);
          const correct = chosen === q.correct;

          if (correct) score++;

          el.querySelectorAll('.quiz-option').forEach((b, i) => {
            b.disabled = true;
            if (i === q.correct) b.classList.add('border-sage', 'bg-sage/10');
            else if (i === chosen && !correct) b.classList.add('border-red-400', 'bg-red-50', 'dark:bg-red-950/30');
          });

          const feedback = document.getElementById('quiz-feedback');
          feedback.classList.remove('hidden');
          feedback.innerHTML = `<p class="font-medium ${correct ? 'text-sage' : 'text-earth dark:text-stone-300'}">${correct ? 'Well understood.' : 'Not quite — reflect on this.'}</p>
            <p class="mt-2 text-earth-muted dark:text-stone-400">${q.reflection}</p>`;
          document.getElementById('quiz-next')?.classList.remove('hidden');
        });
      });

      document.getElementById('quiz-next')?.addEventListener('click', () => {
        current++;
        answered = false;
        render();
      });
    }

    render();
  }

  async function initGlossary() {
    const el = document.getElementById('glossary-list');
    const filter = document.getElementById('glossary-filter');
    if (!el) return;

    const base = document.body.dataset.base || '';
    const glossary = await GitaApp.fetchJSON(`${base}data/glossary.json`);

    function render(items) {
      el.innerHTML = items.map(g => `
        <div class="p-4 rounded-xl bg-white dark:bg-stone-900 border border-sand-dark dark:border-stone-800">
          <div class="flex items-baseline gap-2">
            <dt class="font-medium text-earth dark:text-stone-200">${g.term}</dt>
            <span class="font-devanagari text-sm text-gold dark:text-gold-soft">${g.sanskrit}</span>
          </div>
          <dd class="mt-1 text-sm text-earth-muted dark:text-stone-400">${g.definition}</dd>
        </div>
      `).join('');
    }

    render(glossary);

    filter?.addEventListener('input', () => {
      const q = filter.value.trim();
      render(q ? glossary.filter(g => GitaApp.fuzzyMatch(g.term, q) || GitaApp.fuzzyMatch(g.definition, q)) : glossary);
    });
  }

  async function initTimeline() {
    const el = document.getElementById('ideas-timeline');
    if (!el) return;

    const base = document.body.dataset.base || '';
    const chapters = await GitaApp.fetchJSON(`${base}data/chapters-enriched.json`);

    const milestones = [
      { ch: 1, label: 'Crisis', desc: 'Arjuna\'s despair on the battlefield' },
      { ch: 2, label: 'Foundation', desc: 'Soul, karma yoga, and equanimity' },
      { ch: 3, label: 'Action', desc: 'Selfless service and svadharma' },
      { ch: 6, label: 'Meditation', desc: 'Mind control and inner discipline' },
      { ch: 9, label: 'Devotion', desc: 'Royal secret — God cares for devotees' },
      { ch: 11, label: 'Vision', desc: 'The universal cosmic form' },
      { ch: 14, label: 'Nature', desc: 'The three gunas explained' },
      { ch: 18, label: 'Surrender', desc: 'Final teaching — abandon all dharmas' },
    ];

    el.innerHTML = `<div class="relative timeline-line space-y-8 pl-10">
      ${milestones.map(m => {
        const ch = chapters.find(c => c.number === m.ch);
        return `<div class="relative">
          <span class="absolute -left-10 w-9 h-9 rounded-full bg-sage/20 dark:bg-sage/30 flex items-center justify-center text-xs font-bold text-sage dark:text-sage-light">${m.ch}</span>
          <h3 class="font-display text-lg font-semibold text-earth dark:text-stone-100">${m.label}</h3>
          <p class="text-sm text-earth-muted dark:text-stone-400">${m.desc}</p>
          <a href="${base}chapters/chapter.html?ch=${m.ch}" class="inline-block mt-2 text-sm text-sage dark:text-sage-light hover:underline">${ch ? ch.themes?.[0] || 'Read chapter' : 'Read chapter'} →</a>
        </div>`;
      }).join('')}
    </div>`;
  }

  function initBookmarks() {
    const el = document.getElementById('bookmarks-list');
    if (!el) return;

    const bookmarks = GitaApp.getBookmarks().sort((a, b) => b.added - a.added);

    if (!bookmarks.length) {
      el.innerHTML = '<p class="text-sm text-earth-muted dark:text-stone-400">No bookmarks yet. Save verses while reading chapters.</p>';
      return;
    }

    el.innerHTML = bookmarks.map(b => `
      <a href="${GitaApp.verseRef(b.chapter, b.verse)}" class="block p-4 rounded-xl bg-white dark:bg-stone-900 border border-sand-dark dark:border-stone-800 hover:border-sage/30 transition-colors">
        <span class="text-xs font-medium text-sage dark:text-sage-light">BG ${b.id}</span>
        <p class="mt-1 text-sm text-earth dark:text-stone-300 line-clamp-2">${b.text}</p>
      </a>
    `).join('');
  }

  function initToolsPage() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) {
      const input = document.getElementById('search-input');
      if (input) {
        input.value = q;
        setTimeout(() => input.dispatchEvent(new Event('input')), 100);
      }
    }
  }

  return {
    initVerseOfDay,
    initQuiz,
    initGlossary,
    initTimeline,
    initBookmarks,
    initToolsPage,
  };
})();
