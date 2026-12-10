# Book structure and QA reference

## Contents

1. Structure
2. Style architecture
3. Tables and figures
4. Pagination
5. QA and handoff

## 1. Structure

Use only elements appropriate to the publication and local convention.

Typical order:

1. Half title
2. Series/frontispiece
3. Title page
4. Copyright/imprint
5. Dedication/epigraph
6. Contents
7. Lists of figures/tables
8. Foreword/preface/acknowledgments
9. Introduction
10. Main text
11. Appendices
12. Notes
13. Glossary/bibliography/references
14. Contributors
15. Index
16. Colophon

Start major divisions on recto only when convention, page budget, and user preference justify it. Blank pages should be truly blank unless house style requires a notice.

## 2. Style architecture

Create named styles for every semantic role. Minimum system:

- book title/subtitle/author;
- part/chapter number and title;
- heading levels;
- body first, body subsequent, extract, verse, dialogue if needed;
- lists, captions, notes, bibliography, index;
- table header/body/footnote;
- character styles for emphasis, citation, term, URL, cross-reference;
- object styles for figures, sidebars, callouts, rules, and anchored objects;
- master pages for front matter, chapter openers, standard text, section variants, and blank pages.

Keep semantic and visual roles aligned. Use automatic numbering, cross-references, contents, running headers, footnotes/endnotes, and index markers.

## 3. Tables and figures

- Place near first reference without destroying reading sequence.
- Keep caption syntax and numbering consistent.
- Repeat table headers across pages; avoid splitting rows where possible; define continuation labels when useful.
- Align numbers by decimal and units; avoid vertical rules unless needed; use spacing and light rules for structure.
- Preserve source, permission, and alt-text metadata.
- Check grayscale meaning, color contrast, minimum labels, and legibility at final size.
- Avoid important content in the spine or across crossovers unless binding permits it.

## 4. Pagination

Define folio styles for preliminary and main matter. Common convention uses lowercase Roman numerals in prelims and Arabic numerals in the body, but house style may suppress displayed folios while pages still count.

Running heads should orient, not repeat obvious information. Suppress or alter on display pages, chapter openers, full-page images, and blanks as appropriate. Ensure recto/verso source order and folio placement are correct.

## 5. QA and handoff

Editorial checks:

- contents, folios, cross-references, notes, citations, bibliography, index, figure/table lists;
- spelling language, punctuation, capitalization, numeral style, and heading consistency.

Typographic checks:

- widows/orphans/runts, rivers, ladders, collisions, bad hyphenation, uneven word spacing, faux styles, missing glyphs;
- alignment to grid, heading spacing, indents, extracts, lists, captions, notes, and display-page consistency.

Visual checks:

- page color and pacing, recto/verso balance, image crop, captions, crossover, blanks, opener sequence, running matter;
- grayscale and contrast, color-blind-safe redundancy, actual-size proof.

Technical checks:

- trim/bleed/PDF boxes, page count, spine/cover template, profiles, output intent, separations, overprint, resolution, fonts, links, transparency, barcode;
- tagged structure, reading order, language, alt text, bookmarks, table headers, link purpose, reflow, extraction.

Render every page and review the complete book in overview/contact sheets. Inspect at readable scale: cover when included; all prelim pages; every chapter opener; representative dense, sparse, image, table, note, reference, and index pages; all pages reported by preflight; final two spreads. For short books inspect every page. For long books use automated preflight plus systematic exception review, then spot-check every section. Record reviewed pages and limits instead of claiming every page received full-size inspection.

Package editable source, fonts when licensing allows, linked images, color profiles/presets when appropriate, reader PDF, print PDF, accessibility report, and a manifest of versions and assumptions.
