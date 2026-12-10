---
name: design-book-layouts
description: Typeset and check book interiors from manuscripts the user provides or identifies. Use for typography, trim, pagination, multilingual layouts, editable source and PDF proofing for KDP, Notion Press, or a printer. This skill produces local deliverables and a cover geometry handoff.
---

# Design Book Layouts

## Shared book production handoff

Read [Omega book production handoff](references/omega-book-production-handoff.md) for a designed edition or handoff. Use canonical chapter HTML and a generated, independently openable page set. Reuse shared templates for routine pages and art-direct exceptions. Record the final interior revision and geometry before releasing a matching cover; use the shared checks to block mismatched or stale outputs.

Work with manuscript and artwork files supplied or identified for this job. Keep proofs and source files local unless the user explicitly identifies and authorizes an external destination. Upload, order, and publishing actions are outside this skill's layout and proof workflow.

## One page, one webpage

Design every book page and standalone design artboard as a complete, individually composed webpage, using website-design methods: content hierarchy, purposeful sections, CSS grids, typography, imagery, whitespace and browser-based visual refinement. Build each as an independently openable HTML file with shared CSS/assets. Do not satisfy this by merely splitting a manuscript into files or repeating an unreviewed text template. Read [Page-per-webpage workflow](references/page-per-webpage.md) for page-level art direction, editable structure, measured pagination, reflow, spreads and production-sheet assembly. Keep a coherent visual system across pages, exact content and print geometry. Generate combined print editions and PDF/images from those same pages; keep manuscript/chapter files as content sources. Apply this during design and edition production rather than forcing pagination during writing-only work.

## Integrated visual-system guidance

Read [Awesome Design Skills adaptation](references/awesome-design-integration.md) when choosing, implementing or revising the visual system. Apply its reviewed style directions, reusable CSS values and export checks within this workflow. Preserve the current brief, approved identity, editable HTML/CSS/SVG approach and all existing production requirements. Use these directions only for visual work; writing-only requests do not require a layout exercise.

Start with Editorial or Minimal for sustained reading. Define body type, leading, measure, inside/outside margins, caption styles and chapter rhythm; inspect a chapter opener, normal spread, long table, notes and multilingual/equation page. Use the body leading as the baseline seed rather than copying the upstream 8pt grid. Keep folios, contents, references and final pagination synchronized.

Create a coherent reading system, not merely decorated pages. Treat standards as requirements, printer specifications as job constraints, and aesthetic ratios as adjustable starting points.

## Source and place book artwork

For illustrated deliverables, decide the purpose, placed size and crop before sourcing. Reuse approved project assets first. Use one open-source SVG family such as Lucide or Tabler for recurring symbols. Choose royalty-free photography for real subjects, or generate original artwork for a specific scene, style or composition. For factual figures, draw from verified references or data.

Check the individual asset licence for the intended print, digital and commercial uses. Record its source, creator, licence and required credit once in the project's asset notes, or identify original generated artwork. Reuse the local master across editions and include required credits in the book.

Place the actual artwork in the HTML/CSS layout using inline SVG or packaged local image files. Match the page grid, palette and line weights, preserve the focal point, and keep captions and lettering editable. Supply meaningful alt text for informative images. Proof the exported page at reading size for crop, legibility and effective image resolution.

Set figure widths, caption spacing and recurring icon sizes on a sample spread, then reuse those settings across chapters.

## Editable design and export

Use paged CSS and a renderer verified for the needed page features. Proof page order, running text, folios and spreads.

**Never generate the assembled design as a flattened image.** Generate or source individual lettering-free assets only, such as photos, illustrations, cutouts and textures. Keep supplied logos and their approved lettering intact. Compose the final artboard in editable HTML/CSS with live Unicode text, separate image layers, and SVG for vector marks and graphics. Reserve clear space for copy; keep all approved wording, including local-language text, editable and sharp. Keep local assets linked by relative paths. A requested standalone illustration, concept or mockup is separate from production artwork.

Export the print PDF directly from the approved layout after fonts and images load, never from a screenshot or an assembled JPEG. Inspect the delivered PDF at the requested trim/scale for exact copy, script shaping, retained live type or intentional vector outlines, fonts, crop, bleed and safe zones, and effective image resolution. Verify any printer-required color profile or PDF standard before claiming compliance; missing critical specifications mean a labeled proof, not a press-ready file. For a full print job, retain and deliver the editable HTML/CSS/SVG source with linked assets alongside the verified PDF, unless the user narrows the deliverables. JPG/PNG artwork exported from this layout is a proof or digital deliverable unless the printer specifically requests raster production output.

## HTML, CSS, and SVG authoring

Default to semantic UTF-8 HTML for reader-facing writing, a linked CSS stylesheet for typography and layouts, and editable SVG for vector figures where useful. Use local relative asset paths, stable heading and figure IDs, meaningful captions and text alternatives, and screen and print styles suited to the requested edition. Keep body text selectable and searchable.

When the book or artwork includes math, author inline notation, display equations, and formula labels in editable LaTeX syntax. In HTML, use KaTeX by default and keep math separate from ordinary text and currency. Use a LaTeX engine for TeX-native editions or required constructs outside KaTeX’s supported subset. Keep the TeX source with the project and use rendered text or vector output where supported. Render before final pagination and verify symbols, alignment, clipping, and readability in each delivered edition.

Use images as part of the design where they serve the reader. Place photographs, illustrations, and archival images at relevant points in the reading sequence. Use full-bleed or spread treatments only where they suit the content and production specifications. Prefer supplied or approved artwork, use image generation for original concept or narrative art, and source licensed photographs or archival images when authenticity matters. Preserve credits and permissions. Place images with HTML and CSS, include appropriate alt text and captions, and verify crop, resolution at final size, and print or ebook rendering. Keep photos and painted artwork in their native raster formats and use SVG for diagrams and other vector graphics.

Build the editable interior with semantic HTML and a linked stylesheet. Set trim, margins, page breaks, and running elements in print CSS supported by the selected renderer. Keep screen styles usable and inspect the exported pages.

Read legacy Markdown as an import source. When continuing a Markdown book in this workflow, preserve its original file and all accepted content, convert structurally to HTML, and verify chapter order, notes, citations, equations, tables, and figures before adding material. Follow an explicitly requested source or delivery format. Treat PDF, EPUB, and publishing-platform submissions as exports and verify each requested target.

## Load references

- Read `references/standards-and-production.md` for formats, bleed, color, images, PDF/X, accessibility, binding, and preflight.
- Read `references/typography-and-page-design.md` for type, measure, spacing, margins, grids, hierarchy, color theory, and genre presets.
- Read `references/book-structure-and-qa.md` for book order, master pages, pagination, tables/figures, proofing, and delivery.
- Read `references/manuscript-to-pdf.md` when producing or repairing an actual book PDF, including from legacy Markdown or a long manuscript.
- Read [KaTeX and Mermaid production](references/katex-and-mermaid.md) when the manuscript contains equations, formulae, or structured diagrams. Preserve editable TeX and Mermaid source and render them into the requested edition before final pagination.

## Notion Press editions

Read [Notion Press production](references/notion-press.md) for a Notion Press destination or conversion. Keep the current manuscript identity and approved design; verify the selected platform template before final export. Keep KDP and Notion Press outputs and readiness checks separate.

## Workflow

1. Recover the correct canonical manuscript and inspect the complete source. Verify exact title, subtitle, author, volume, revision, and requested editions. Inventory headings, paragraphs, lists, tables, figures, captions, notes, equations, languages/scripts, front matter, and back matter. Preserve content unless editing is requested; keep project notes and drafting scaffolds out of the publication.
2. Establish a written production brief: audience, genre, reading conditions, language/script, page count, binding, print process, color mode, paper, trim, printer, output formats, budget, and accessibility target. Ask only for missing decisions that materially change the design. If the printer is unknown, label production values as provisional.
3. Select trim size from distribution, press-sheet economy, content density, portability, and shelf context. Do not claim that ISO 216 mandates book trim sizes; it explicitly does not necessarily apply to published books.
4. Choose a coherent design direction from the brief and genre; offer multiple directions when the user requests options or a consequential unresolved choice warrants them. Define type families, hierarchy, body size/leading, measure, grid, margins, folios, running heads, opening-page logic, image treatment, and restrained palette. Preserve an approved design system.
5. Create and inspect a representative local proof: title page, contents, chapter opener, typical text spread, and any challenging table, image, note, or script page. Honor the user's review checkpoints and resolve design decisions that materially affect the rest of the book before continuing.
6. Establish paragraph, character, object, table, and page/master styles. Never simulate structure with repeated manual formatting. Use optical margin alignment, OpenType features, paragraph composer, baseline grid, anchored objects, and conditional text where supported.
7. Flow the complete content. Resolve widows, orphans, runts, bad breaks, rivers, ladders, loose/tight pages, cross-reference drift, blank-page logic, and figure/table placement systematically. Never distort tracking or scale type merely to force pagination.
8. Apply color deliberately: prioritize hierarchy and meaning; use a small palette; test contrast; never encode meaning by color alone; soft-proof against the intended ICC/output condition.
9. Run content-preservation, typographic, visual, technical, and applicable accessibility QA. Render all pages, review the whole book in overview, and inspect all exceptional pages plus samples from every section at readable scale. Inspect every page of short books. Record the actual inspection scope. Correct discovered clipping, overflow, substitution, collisions, or pagination defects and recheck affected pages and downstream navigation.
10. Export an archive/source package and required deliverables. Export reader pages, not imposed printer spreads, unless the printer explicitly requests imposition. Record trim, bleed, color profile/output intent, fonts, image resolution, PDF standard, and known exceptions.

## Decision rules

- Prefer facing pages for bound print books; distinguish inside/outside margins and recto/verso behavior.
- Increase the inside allowance for page count, paper bulk, binding, and opening behavior. A gutter is not bleed and is not merely decorative padding.
- Base text measure on readable characters per line, not a fixed number of columns. Adjust size, width, and leading together, then proof on the real page.
- Use body text leading as the baseline-grid seed; derive vertical spacing from it. Permit justified text only with language-aware hyphenation and controlled word/letter spacing.
- Respect the writing system. Use fonts with full glyph, shaping, numeral, punctuation, mark-positioning, and OpenType support; test actual Manipuri/Meitei Mayek, Bengali, Devanagari, or multilingual samples when present.
- Use true small caps, italics, bold, fractions, and superscripts. Never fake them by scaling, slanting, or outlining live text.
- Keep black body text as a single black channel for ordinary process printing unless the printer specifies otherwise. Reserve rich black for suitable large solids; obtain the printer's ink-limit recipe.
- Extend every edge-touching image/background through bleed. Keep live text and essential content inside a safe zone based on trim tolerance and binding.
- Treat 3 mm bleed as a common default, not a universal standard. The printer's specification wins.
- Preserve an explicitly requested A5 trim as 148 × 210 mm; do not silently substitute 6 × 9 inches. Verify the selected platform/edition supports the requested trim before claiming upload readiness.
- Derive folios, contents, index locators, final extent, inside-margin rechecks, and cover handoff from the exported pagination. Do not estimate page count from manuscript length or increase it with gratuitous blank pages or oversized type.
- Do not invent printer tolerances, spine widths, ICC profiles, barcodes, legal data, or accessibility compliance. Calculate spine only from the printer's paper-caliper formula.
- Do not place crop marks inside bleed. Do not add marks unless requested; many print workflows add them downstream.

## Equations and structured diagrams

Use KaTeX for mathematical notation and Mermaid for relationships, branching processes, sequences, and suitable timelines when they improve the book. Keep simple facts in prose or tables; use plotting tools for precise data charts and image generation for illustration. Inventory math and diagram blocks during intake, validate their syntax and meaning, and inspect every rendered equation and diagram at final placement size. Never let raw syntax, missing fonts, clipped expressions, or unreadable diagram labels pass preflight. Follow the linked production reference for HTML production, legacy import, static export, accessible alternatives, and edition-specific checks.

## Output contract

Deliver:

1. production brief and assumptions;
2. layout specification with exact units;
3. style sheet and master-page map;
4. finished source and requested PDF/DOCX/EPUB assets;
5. preflight report and any unresolved warnings.

Use the relevant document, PDF, spreadsheet, presentation, or site skill when the chosen artifact format requires it. Preserve editable source, embed or legally package fonts where licensing permits, and provide linked assets.

For “book design and PDF,” deliver the complete designed PDF, not a layout plan or sample alone. Save the source and requested exports through the environment's persistent-file workflow and verify availability before linking them. Keep print interiors, covers, and reflowable ebooks distinct. Report unperformed platform preview, physical proof, PDF/X, or accessibility validation accurately; a successful PDF export alone does not establish those results.
