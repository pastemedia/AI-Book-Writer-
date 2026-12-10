---
name: book-cover-design
description: Create, redesign, critique, and prepare book covers, including front covers, paperback wraps, hardcovers, jackets, series, and book mockups. Use for Notion Press and KDP covers, book-cover artwork, title typography, print-cover geometry, ebook cover images, and promotional book renders, with multilingual text and printer-specific preflight.
---

# Book Cover Design

## Omega cover handoff

Use [Continuation and design handoff](../write-kdp-books/references/continuation-and-handoff.md) for shared edition identity, revision tracking, and release checks. When unavailable, use the current book's verified metadata and label any missing print checks.

Use project-approved credits and mark missing credits as provisional. A print wrap stays provisional until measured against the exact final interior revision and printer template. If that revision or its production inputs change, revalidate before delivering the wrap.

## Cover work is part of design and delivery

When the user requests a complete book package, start the cover direction alongside the interior if useful. Keep the front concept editable and provisional until identity and trim are set. Finish the wrap when the exact interior revision, page count, and printer geometry are available. Revalidate the wrap if those inputs change. Use one final production handoff; do not request separate approval for routine concepts, overlays, wrap assembly, proofing, and export. Respect explicit approval checkpoints, production blockers, and front-only or mockup-only scope.

## One page, one webpage

Design every book page and standalone design artboard as a complete, individually composed webpage, using website-design methods: content hierarchy, purposeful sections, CSS grids, typography, imagery, whitespace and browser-based visual refinement. Build each as an independently openable HTML file with shared CSS/assets. Do not satisfy this by merely splitting a manuscript into files or repeating an unreviewed text template. Read [Page-per-webpage workflow](references/page-per-webpage.md) for page-level art direction, editable structure, measured pagination, reflow, spreads and production-sheet assembly. Keep a coherent visual system across pages, exact content and print geometry. Generate combined print editions and PDF/images from those same pages; keep manuscript/chapter files as content sources. Apply this during design and edition production rather than forcing pagination during writing-only work.

## Integrated visual-system guidance

Read [Awesome Design Skills adaptation](references/awesome-design-integration.md) when choosing, implementing or revising the visual system. Apply its reviewed style directions, reusable CSS values and export checks within this workflow. Preserve the current brief, approved identity, editable HTML/CSS/SVG approach and all existing production requirements. Use these directions only for visual work; writing-only requests do not require a layout exercise.

Use Editorial, Minimal or Premium for restrained covers; use Bold or Storytelling when genre and audience warrant them. Prove title/author hierarchy at thumbnail size and full size. Preserve series typography. Keep front, spine and back independently editable; use confirmed printer geometry and derive spine width from final extent and paper data.

Create a distinctive, readable cover that accurately represents the actual book. Keep its manuscript identity, visual concept, production geometry, and requested deliverable consistent.

## Source and place book artwork

For illustrated deliverables, decide the purpose, placed size and crop before sourcing. Reuse approved project assets first. Use one open-source SVG family such as Lucide or Tabler for recurring symbols. Choose royalty-free photography for real subjects, or generate original artwork for a specific scene, style or composition. For factual figures, draw from verified references or data.

Check the individual asset licence for the intended print, digital and commercial uses. Record its source, creator, licence and required credit once in the project's asset notes, or identify original generated artwork. Reuse the local master across editions and include required credits in the book.

Place the actual artwork in the HTML/CSS layout using inline SVG or packaged local image files. Match the page grid, palette and line weights, preserve the focal point, and keep captions and lettering editable. Supply meaningful alt text for informative images. Proof the exported page at reading size for crop, legibility and effective image resolution.

Plan the crop around the title, spine and trim. Check the focal point and title contrast at thumbnail size.

## Editable design and export

Use the confirmed template and exact spine geometry for print wraps. Build cover art and text as separate editable layers in the HTML composition.

**Never generate the assembled design as a flattened image.** Generate or source individual lettering-free assets only, such as photos, illustrations, cutouts and textures. Keep supplied logos and their approved lettering intact. Compose the final artboard in editable HTML/CSS with live Unicode text, separate image layers, and SVG for vector marks and graphics. Reserve clear space for copy; keep all approved wording, including local-language text, editable and sharp. Keep local assets linked by relative paths. A requested standalone illustration, concept or mockup is separate from production artwork.

Export the print PDF directly from the approved layout after fonts and images load, never from a screenshot or an assembled JPEG. Inspect the delivered PDF at the requested trim/scale for exact copy, script shaping, retained live type or intentional vector outlines, fonts, crop, bleed and safe zones, and effective image resolution. Verify any printer-required color profile or PDF standard before claiming compliance; missing critical specifications mean a labeled proof, not a press-ready file. For a full print job, retain and deliver the editable HTML/CSS/SVG source with linked assets alongside the verified PDF, unless the user narrows the deliverables. JPG/PNG artwork exported from this layout is a proof or digital deliverable unless the printer specifically requests raster production output.

## HTML, CSS, and SVG authoring

Default to semantic UTF-8 HTML for reader-facing writing, a linked CSS stylesheet for typography and layouts, and editable SVG for vector figures where useful. Use local relative asset paths, stable heading and figure IDs, meaningful captions and text alternatives, and screen and print styles suited to the requested edition. Keep body text selectable and searchable.

When the book or artwork includes math, author inline notation, display equations, and formula labels in editable LaTeX syntax. In HTML, use KaTeX by default and keep math separate from ordinary text and currency. Use a LaTeX engine for TeX-native editions or required constructs outside KaTeX’s supported subset. Keep the TeX source with the project and use rendered text or vector output where supported. Render before final pagination and verify symbols, alignment, clipping, and readability in each delivered edition.

Use images as part of the design where they serve the reader. Choose cover imagery that reflects the book's genre and subject. Test the crop against title placement, trim, spine, and small ebook thumbnails. Prefer supplied or approved artwork, use image generation for original concept or narrative art, and source licensed photographs or archival images when authenticity matters. Preserve credits and permissions. Place images with HTML and CSS, include appropriate alt text and captions, and verify crop, resolution at final size, and print or ebook rendering. Keep photos and painted artwork in their native raster formats and use SVG for diagrams and other vector graphics.

For editable covers and wraps, compose a sized HTML/CSS proof with SVG for vector geometry and graphic elements. Keep cover text editable and use the printer template for final dimensions. Preserve photographs and generated artwork as linked assets.

Read legacy Markdown as an import source. When continuing a Markdown book in this workflow, preserve its original file and all accepted content, convert structurally to HTML, and verify chapter order, notes, citations, equations, tables, and figures before adding material. Follow an explicitly requested source or delivery format. Treat PDF, EPUB, and publishing-platform submissions as exports and verify each requested target.

## Route the request and load only useful references

- For concept, typography, series, genre, or multilingual decisions, read [creative-direction.md](references/creative-direction.md).
- For a print wrap, hardcover, jacket, barcode, finishing, or production audit, read the relevant sections of [production.md](references/production.md).
- For generated artwork, direct image requests, or 1:1 book mockups, read [artwork-and-mockups.md](references/artwork-and-mockups.md).
- Use [the brief template](BOOK_COVER_BRIEF_TEMPLATE.md) for complex intake and [the preflight checklist](BOOK_COVER_PREFLIGHT_CHECKLIST.md) for final print delivery. Apply only fields relevant to the requested format.

Do the requested work. “Book cover” after writing/designing a book means create a cover for that current book; do not respond with prompts alone unless prompts were requested. “Books mockup, 1:1” means make a square promotional image using the established cover. A front-cover request does not require completing a spine and back cover first.

## Notion Press editions

Read [Notion Press production](references/notion-press.md) for a Notion Press destination or conversion. Keep the current manuscript identity and approved design; verify the selected platform template before final export. Keep KDP and Notion Press outputs and readiness checks separate.

## Recover identity and scope

Inspect the current manuscript, metadata, final interior, or approved cover as applicable. Resolve the latest exact title, subtitle, author/contributors, series/volume, language, and revision from the current project. Do not borrow another book's details or assume a generic title from the topic. Preserve approved spellings and casing unless the user changes them.

Determine whether the request is a front image, full wrap, mockup, critique, or editable production package. Carry forward supplied trim, binding, style, and authorization. Infer routine design choices and proceed. Ask only for a missing detail that materially prevents the requested output; lack of final page count need not prevent front-cover artwork or concept work.

## Develop and execute the design

Choose one strong reader promise and a clear title/image hierarchy. Use genre cues without copying another cover's composition, proprietary imagery, or distinctive identity. Research actual comparables when useful to positioning; do not require a market study for a small approved-cover correction.

For direct creation, select and execute the strongest suitable route. Offer distinct alternatives when requested or when a consequential creative choice remains. Do not force three concepts, scoring tables, or another approval round for every task.

Match typography to the content and audience. Keep title and author legible at storefront size. Use controlled line breaks, optical alignment, restrained effects, and enough negative space. Test complex-script shaping with real Unicode text. Keep live editable typography in a production master; outline only a delivery copy when the printer requires it.

Use the available image-generation/editing tool for requested generated cover art and mockups. For production files, always generate individual artwork without lettering and add exact editable text in the HTML/CSS composition. A requested raster cover concept can include text, but inspect the result and correct misspellings or deformed lettering before presenting it as a finished concept. Do not call it an editable or print-verified master.

## Engineer the requested edition

Use this precedence: explicit user constraints, applicable platform/printer template and written specifications, measured production data, then provisional design defaults. If a requested configuration conflicts with the destination's requirements, explain the conflict and preserve the useful work rather than silently changing the book.

- **Front-only digital cover:** Supply a flat front image without spine, back, barcode, crop marks, or 3D perspective. Verify current platform format, dimensions, ratio, color mode, and file limit before claiming upload readiness.
- **Paperback wrap:** Use final interior extent, trim, paper/ink choice, binding, and current printer template. Build back, spine, and front in the required order, with bleed and safe areas. Rebuild when page count or paper changes.
- **Hardcover/jacket:** Use its own exact case/jacket template, including hinges, joints, wraps, or flaps. Do not enlarge a paperback wrap to approximate it.
- **Local commercial print:** Confirm actual paper bulk, binding and finishing requirements; use a measured dummy where useful. Keep any imposed press file separate from the clean cover master.

Do not infer spine width from GSM or an estimated manuscript page count. If final geometry is unavailable, finish the front or provisional concept as useful and identify the exact missing specification for the wrap. Never label guessed dimensions print-ready.

Use a real assigned ISBN and valid barcode only when that workflow requires one. For a platform-supplied barcode, reserve its template area; a missing user-supplied barcode does not block a valid platform-placement workflow. Do not add dummy barcodes, prices, endorsements, publisher marks, or claims.

## Verify and deliver

Inspect exact title/author/volume text, thumbnail readability, hierarchy, crops, factual imagery, glyphs, and matching identity across variants. For print, check full-spread dimensions, final spine, bleed, safety, template removal, fonts, effective image resolution, color/output condition, and applicable identifiers. Use the printer's accepted PDF specification and record actual validation; a filename or visual mockup does not prove PDF/X conformance or manufacturing accuracy.

Deliver the requested cover image, print PDF, editable source, or mockup. Do not make every simple image request produce an unsolicited full publishing package. Report remaining checks only when they materially affect the requested deliverable. Keep generated-image display/saving behavior consistent with the environment; save separate requested files using its persistent-file workflow.

For a production package, keep a concise specification and version record with the source. Distinguish a concept, locally checked production file, and a file awaiting platform/physical proof. Do not claim a test was performed when its tool or proof was unavailable.
