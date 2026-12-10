# Omega book production handoff

Use this contract when moving a manuscript into design, moving an approved interior into cover production, or rebuilding a publication package. A writing-only request does not require layout, a print manifest, or a physical proof.

## Identity and source of truth

Use one project identity record. Preserve approved project metadata and the user's explicit overrides. Mark missing credits as provisional until the author confirms them. Store the publishing destination (KDP, Notion Press, or local print) separately from the stated author, publisher, imprint, and any platform-specific listing fields. Validate the applicable fields separately for each edition.

Render or verify exact title, subtitle, author, publisher, series, volume and edition wherever those details appear: cover, title and copyright pages, file metadata, upload metadata and product copy. Omit fields that do not belong on a particular surface. A mismatch blocks final release unless it is a documented, deliberate edition-specific difference.

## Manuscript to pages

Keep semantic chapter HTML (or the explicitly requested canonical format) as the editable textual master. Assign stable IDs to chapters, headings, figures, tables and exercises as applicable. Build independently openable print pages from that source using a small family of shared layouts and CSS. Art-direct chapter openers, spreads, dense problem pages and other exceptions intentionally; review every output page without hand-coding routine pages. Keep intentional page-level overrides in the build rather than editing exported HTML alone.

Keep the ordered page manifest with the editable source: physical order, printed folio, page role, source IDs and template. Verify no canonical content was lost or duplicated. Build reflowable EPUB from semantic source, not the fixed print pages. Use fixed layout only when the intended edition actually calls for it.

## Interior to cover

Keep one versioned project handoff (for example `book-production.json`) referenced by writing, layout and cover. It records the canonical source revision, exact credits and edition, the final interior PDF and its content hash or immutable artifact version, physical page count including intentional blanks, trim, binding, paper/caliper, bleed, and printer template identifier or version. Link the page and asset manifests. Mark unresolved values provisional rather than inventing them.

For a full wrap, record the exact interior revision and geometry inputs used. A different final interior revision, page count, trim, binding, paper/caliper or template makes the wrap stale until revalidated. Recalculate geometry when inputs change; if they did not change, revalidate metadata and rebind the wrap to the new interior revision. A front-only concept can proceed without final spine geometry; it is not a print wrap.

## Release checks

Before final delivery, verify the exact exported files, not just the source: cover/interior credit match; page count, sequence and folios; internal links and unresolved references; assets and fonts; overflow, clipping and unexpected blanks; and target-specific print geometry. Run automated checks where available, then render every page for overview and inspect exceptions and representative pages at reading size (every page for short illustrated books). Record failures and what was actually tested; mark platform preview, physical proof and formal standards validation as unverified unless performed. Keep fixed print, reflowable ebook, promotional and full-wrap files distinct.
