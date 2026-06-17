# Gita Guide

A calm, modern companion for exploring the Bhagavad Gita — built as a fully static site ready for GitHub Pages, Vercel, or Netlify.

## Features

- **Home** — Introduction, verse of the day, reading progress
- **18 Chapters** — Summaries, themes, key verses, full Sanskrit + transliteration + English
- **Principles** — Dharma, Karma, Bhakti, Jnana, Yoga, Atman, and more
- **Tools** — Search, quiz, glossary, idea timeline, bookmarks
- **Dark mode** — System-aware with manual toggle
- **Comparison view** — Swami Sivananda + Shri Purohit Swami side-by-side

## Quick Start

Serve locally (requires any static file server):

```bash
cd "bhagavad gita"
python3 -m http.server 8080
# Open http://localhost:8080
```

Or with npx:

```bash
npx serve .
```

## Deploy

### GitHub Pages
Push to a repo and enable Pages from the root directory.

### Vercel / Netlify
Deploy the root folder as a static site — no build step needed.

## Project Structure

```
├── index.html              # Home
├── principles.html         # Core concepts
├── tools.html              # Search, quiz, glossary
├── about.html              # Sources & credits
├── chapters/
│   ├── index.html          # Chapter navigator
│   └── chapter.html        # Chapter detail (?ch=1)
├── assets/
│   ├── css/custom.css
│   └── js/                 # App modules
├── data/
│   ├── chapters.json       # Chapter metadata
│   ├── chapters-enriched.json  # Themes & key verses
│   ├── principles.json
│   ├── glossary.json
│   ├── quiz.json
│   ├── search-index.json
│   └── verses/chapter-*.json   # Full text per chapter
└── scripts/build-data.py   # Regenerate verse data
```

## Updating Content

- **Verse text**: Run `python3 scripts/build-data.py` (downloads from [gita/gita](https://github.com/gita/gita))
- **Principles / glossary / quiz**: Edit JSON files in `data/`
- **Branding**: Edit `GitaApp.SITE` in `assets/js/app.js`

## Translations

- Primary: Swami Sivananda
- Comparison: Shri Purohit Swami (public domain)
- Sanskrit: gita/gita dataset (The Unlicense)

## License

Site code and curated content: use freely. Respect individual translation copyrights noted on the About page.
