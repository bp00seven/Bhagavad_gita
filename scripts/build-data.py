#!/usr/bin/env python3
"""Build optimized chapter verse JSON from gita/gita raw data (Unlicense)."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

PRIMARY_AUTHOR = "Swami Sivananda"
SECONDARY_AUTHOR = "Shri Purohit Swami"


def load(name: str):
    with open(DATA / name, encoding="utf-8") as f:
        return json.load(f)


def main():
    chapters = load("raw-chapters.json")
    verses = load("raw-verses.json")
    translations = load("raw-translations.json")

    by_verse = {}
    for t in translations:
        if t.get("lang") != "english":
            continue
        vid = t["verse_id"]
        author = t["authorName"]
        if author not in (PRIMARY_AUTHOR, SECONDARY_AUTHOR):
            continue
        by_verse.setdefault(vid, {})[author] = t["description"].strip()

    verses_by_chapter = {}
    for v in verses:
        ch = v["chapter_number"]
        verses_by_chapter.setdefault(ch, []).append(v)

    chapter_meta = []
    for ch in chapters:
        ch_num = ch["chapter_number"]
        ch_verses = sorted(verses_by_chapter.get(ch_num, []), key=lambda x: x["verse_number"])
        built_verses = []
        for v in ch_verses:
            trans = by_verse.get(v["id"], {})
            built_verses.append({
                "verse": v["verse_number"],
                "sanskrit": v["text"].strip(),
                "transliteration": v["transliteration"].strip(),
                "word_meanings": v.get("word_meanings", "").strip(),
                "translation": trans.get(PRIMARY_AUTHOR, ""),
                "translation_alt": trans.get(SECONDARY_AUTHOR, ""),
            })

        out_path = DATA / "verses" / f"chapter-{ch_num:02d}.json"
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump({
                "chapter": ch_num,
                "title_sanskrit": ch["name"],
                "title_english": ch["name_translation"],
                "title_meaning": ch["name_meaning"],
                "verses_count": ch["verses_count"],
                "summary": ch["chapter_summary"].strip(),
                "verses": built_verses,
            }, f, ensure_ascii=False, indent=2)

        chapter_meta.append({
            "number": ch_num,
            "slug": ch["image_name"],
            "title_sanskrit": ch["name"],
            "title_english": ch["name_translation"],
            "title_meaning": ch["name_meaning"],
            "title_transliterated": ch["name_transliterated"],
            "verses_count": ch["verses_count"],
            "summary": ch["chapter_summary"].strip(),
        })

    with open(DATA / "chapters.json", "w", encoding="utf-8") as f:
        json.dump(chapter_meta, f, ensure_ascii=False, indent=2)

    # Build search index (compact)
    search_index = []
    for ch in chapters:
        ch_num = ch["chapter_number"]
        for v in verses_by_chapter.get(ch_num, []):
            trans = by_verse.get(v["id"], {})
            text = trans.get(PRIMARY_AUTHOR, "")
            if not text:
                continue
            search_index.append({
                "id": f"{ch_num}.{v['verse_number']}",
                "chapter": ch_num,
                "verse": v["verse_number"],
                "chapter_title": ch["name_translation"],
                "sanskrit": v["transliteration"].replace("\n", " ")[:120],
                "text": text,
            })

    with open(DATA / "search-index.json", "w", encoding="utf-8") as f:
        json.dump(search_index, f, ensure_ascii=False)

    print(f"Built {len(chapter_meta)} chapters, {len(search_index)} searchable verses")


if __name__ == "__main__":
    main()
