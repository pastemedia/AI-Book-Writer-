# Packaging and Preflight

## Contents

1. Project files
2. Manuscript completeness
3. Ebook preflight
4. Print preflight
5. Cover preflight
6. Metadata and rights
7. Delivery report

For Notion Press, also read [notion-press.md](notion-press.md). Apply platform-specific checks only to their destination; record others as not applicable. Keep shared manuscript QA for both.

## 1. Project files

Maintain:

- `book-brief.md`
- `project-state.md` for continuation, measured progress, and current artifact revisions
- `outline.md`
- `manuscript.html` or ordered chapter HTML sources, with linked CSS and any SVG or image assets
- `sources.md`
- `continuity-style-sheet.md`
- `metadata.md`
- `rights-ai-ledger.md`
- `preflight.md`

For final delivery, use clear edition suffixes such as:

- `title-master.docx`
- `title-kindle.epub`
- `title-paperback-interior.pdf`
- `title-paperback-cover.pdf`
- `title-ebook-cover.jpg`
- `title-metadata.md`
- `title-preflight.md`

For both platforms, add destination suffixes such as `title-notionpress-paperback-interior.pdf` and `title-kdp-paperback-interior.pdf`; never relabel an unchecked export.

Avoid “final-final-v2.” Use a date or version number.

## 2. Manuscript completeness

Check:

- every planned chapter exists and is in order;
- word count and scope match the revised plan;
- headings form a logical hierarchy;
- front/back matter is intentional;
- contents matches headings;
- notes, references, figures, tables, exercises, and answer keys are complete;
- internal cross-references resolve;
- placeholders such as TODO, TK, XXX, `[citation needed]`, dummy ISBNs, and lorem ipsum are absent;
- names, dates, terminology, capitalization, and numbering are consistent;
- duplicate or near-duplicate passages are resolved;
- all promised downloads/resources actually exist or are removed;
- spelling/grammar passes use the correct language variant;
- citations and bibliography reconcile.

Run `scripts/audit_manuscript.py` and investigate every warning.

## 3. Ebook preflight

Check:

- reflowable vs fixed layout is appropriate;
- EPUB/KPF/DOCX-oriented file uses semantic headings and paragraphs;
- linked table of contents and navigation work;
- logical reading order is correct;
- page numbers are not used as the main navigation;
- images scale without clipping;
- meaningful images have concise alt text;
- decorative images are marked decorative/null;
- tables are readable at small screens and enlarged font;
- footnotes/endnotes and backlinks work;
- external links are relevant and functioning;
- no unsupported characters or font substitutions appear;
- cover is not incorrectly duplicated in the manuscript;
- metadata language matches the manuscript;
- for KDP, Kindle Previewer checks include phone/tablet/e-ink views and multiple font sizes; for Notion Press, check the supported preview/conversion output and record what was accessible.

Record previewer version/date and outstanding warnings.

## 4. Print preflight

Check:

- selected trim exactly matches the destination setup;
- bleed choice matches the interior file;
- page size includes required bleed only where applicable;
- facing-page inside/outside margins are correct for final page count;
- fonts are embedded;
- minimum text size and line weight are legible;
- images are approximately 300 effective DPI at placed size;
- grayscale/color conversion is intentional;
- rich black is not used for small body text;
- no crop marks or unwanted white canvas;
- no clipping, overset, transparency loss, or broken glyphs;
- headers/folios are absent from appropriate opening/blank pages;
- widows, orphans, runts, rivers, and bad breaks are controlled;
- recto/verso starts and blank pages are intentional;
- tables, figures, captions, notes, and index locators are correct;
- every page is rendered and reviewed in overview/contact sheets; inspect all exceptional pages and representative pages from every section at readable scale (every page for short books); record coverage honestly and never claim full-size inspection of every page from a sample;
- destination-specific preview warnings are resolved or documented;
- a physical proof is recommended and status recorded.

## 5. Cover preflight

Check:

- exact title, subtitle, author, and series match metadata;
- no prohibited promotion, false claim, or misleading resemblance;
- ebook and print covers are separate correct files;
- ebook cover meets current size, format, RGB, and file limits;
- print cover uses the current calculator/template for final page count, trim, paper, and ink;
- back, spine, and front order is correct;
- all required bleed/wrap/hinge areas are covered;
- live content remains in safe areas;
- spine text is permitted and centered for the actual spine width;
- fonts are embedded and transparency handled;
- image rights and AI classification are recorded;
- barcode area is handled according to the chosen ISBN workflow;
- thumbnail legibility and full-size print legibility both pass.

## 6. Metadata and rights

Check:

- identity fields match every edition;
- description is accurate, clean, and free from prohibited material;
- keywords/search phrases and categories are relevant;
- primary marketplace, audience, reading age, language, and rights are correct;
- ISBN is unique and correct for each print format;
- imprint matches registration;
- contributors and translators are credited;
- AI-generated text/images/translations are classified for disclosure;
- rights/permissions evidence is complete;
- pricing, territories, DRM, KDP Select, and publication date are recorded as user decisions;
- high-stakes expert review is complete or explicitly outstanding.

## 7. Delivery report

Use this status model:

- **Pass** — verified.
- **Warning** — acceptable only with a stated reason.
- **Blocked** — cannot responsibly release.
- **Not tested** — required external or human check remains.
- **Not applicable** — explain briefly.

Report:

| Area / destination / edition | Status | Evidence/test | Outstanding action | Owner |
|---|---|---|---|---|

End with one of:

- **KDP-ready / Notion Press-ready for the named edition(s)** — all requested files and accessible tests completed.
- **Production-ready pending [destination] preview/proof** — local package complete; named platform or physical check remains.
- **Not release-ready** — list blockers in priority order.

Never convert “not tested” into “pass.”
