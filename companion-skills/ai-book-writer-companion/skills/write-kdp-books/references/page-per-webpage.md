# One page, one webpage

Apply this structure to designed book editions and all composed design work. Treat each final physical page or independently designed artboard as one independently openable HTML webpage. A chapter is not a page. A long scrolling HTML book, multiple page divs in one file, or a screenshot of a page does not by itself satisfy this source requirement.

## Design every page as a website

Treat each page as a complete, individually art-directed web composition, not merely a file containing text. Use the same deliberate process as designing a good website: understand the content, establish hierarchy, choose a layout, build real HTML/CSS components, place purposeful visuals, render, inspect and refine.

1. Give the page a purpose and reading path. Identify its main message, entry point, supporting content and visual focus. For continuous prose, let readable text be the main content; do not invent headlines or repeat a hero on every page.
2. Plan the composition before coding: choose a grid, column spans, content zones, image/text relationships, whitespace and alignment appropriate to this page. Use CSS Grid/Flexbox, semantic HTML and layered SVG/images where helpful. Give chapter openers, normal reading pages, tables, worked examples, visual spreads and summary pages their own suitable structures.
3. Build meaningful components such as a title block, reading column, figure with caption, quotation, worked-example panel, sidebar or diagram. Choose components because of the actual content. Do not turn every paragraph into a card or add menu bars, fake buttons, forms, dashboards or calls to action to printed pages without a content need.
4. Apply shared fonts, palette, spacing tokens, folio conventions and component styles across the book or series. Individually adjust composition, density, image crop, emphasis and pacing within that system; do not give every page unrelated typography or decorative styles. Preserve the user's Swiss/editorial minimalist preference unless the brief requests another direction.
5. Place real supplied, properly licensed or generated visual assets where they help communicate. Keep text, equations and exact diagrams editable and accurate. Preserve original logos and character identity. Do not fabricate quotes, facts or extra copy to fill a layout.
6. Design to the actual fixed page or artboard ratio. Use a responsive preview shell to view it on different screens; keep print geometry stable. Avoid viewport-height sections, endless scroll, sticky elements and animation-dependent content in print artwork. If a separate interactive web edition is requested, implement its behavior independently of the print composition.
7. Render each completed page in the browser, capture the actual artwork and inspect it visually at full-page and reading size. Refine hierarchy, alignment, contrast, spacing, balance, cropping and legibility before considering that page designed. Check the page alongside its neighbours for rhythm and continuity. A successful HTML build or text-only audit is insufficient visual proof; report any unperformed inspection accurately.

Use reusable templates/components to accelerate work, but review and tune each page using its actual content. Do not deliver a long manuscript sliced into identical unreviewed boxes. This design pass applies to every requested completed page, not just a sample or cover.

## Files and shared resources

- Put each book page in a complete UTF-8 document such as `pages/page-0001.html`, `pages/page-0002.html`, and so on. Include a doctype, language, charset, meaningful title, linked styles and one main page/artboard. Preserve semantic, selectable content.
- For other designs use one HTML document per finished artboard, side, size or variant, such as `designs/poster-a3.html`, `designs/flex-16x6.html`, `designs/card-front.html` and `designs/card-back.html`.
- Share project CSS, fonts, SVGs, images and scripts through correct local relative paths. Keep page-specific adjustments scoped by a stable page ID. Do not duplicate all assets or a separate copy of the design system in every file.
- Provide an `index.html` with links or thumbnails for multipage projects. Optional previous/next links belong to the screen preview outside the artwork; exclude them from print and image captures.
- Maintain an ordered manifest such as `pages.json` recording stable page IDs, filenames, order, visible folios, role, dimensions and source-content IDs. Distinguish physical order from printed Roman/Arabic folios and intentionally unnumbered pages. A single design needs no elaborate manifest.
- Treat each HTML page as an authored layout with hierarchy, grid, text and visual assets. Keep page artwork editable; do not turn complete pages into flattened images. Native SVG masters, exact dielines and other requested specialist files remain available alongside the HTML presentation.

## Plan and paginate books

1. Preserve the canonical content source, approved wording, citations, equations, figures and content order. Use the manuscript or chapter files for drafting and content tracking; use individual page HTML files for the designed edition. Existing single-file templates are input or assembly aids, not the sole final page-based source.
2. Define shared page styles, trim, bleed, inside/outside margins, safe areas and baseline rhythm. Paginate after actual fonts, shaping, equations and images have loaded. Generate the individual page files from measured pagination; never split by arbitrary word counts or force one chapter onto one page.
3. Keep stable content IDs across the source and page files. Use an explicit build/synchronization route so edits survive regeneration. Do not maintain two manually edited, drifting copies of the manuscript.
4. Resolve overset content by reflowing into following pages. Recheck downstream page order, folios, contents, index locators and cross-references. Preserve intentional recto starts and blank pages. Never hide overflow, shrink text indiscriminately, or omit content to force a fit.
5. Keep normal reading flow within text regions, with layered graphics where appropriate. Use fixed physical dimensions for print pages; make screen viewing fit the viewport without changing the print geometry. A separate accessible reflowable view or EPUB can be generated when requested; it does not replace the individual designed page files.
6. Keep facing-page spreads as paired previews of their component page files. For continuous spread art, use shared artwork with coordinated crops. Preserve one file per reader page; generate imposed spreads only when requested.

## Handle other designs

Treat one poster, flex banner, label or standalone design variant as one HTML page. Do not interpret every decorative layer, illustration or text block as a separate webpage. SVG and image assets can be reused inside a page.

For folded brochures, preserve individual reading-panel/page compositions where appropriate, and assemble the printer's front/back sheets as separate HTML artboards using the exact fold geometry. For invitations, keep card front, card back and envelope as distinct pages. For a cover wrap or packaging dieline, retain the required continuous production geometry; derive the wrap or flat-sheet HTML from its components without changing spine, folds, tabs or bleed. Reader pages and production sheets are distinct outputs.

For standalone SVG/logo/photographic assets, retain the requested native asset. Add its own HTML presentation page when supplying a composed design or design-source package; do not substitute an HTML wrapper for a requested SVG, PNG or other native file.

## Assemble and export

Generate a combined `print.html` or equivalent print build from the ordered individual pages. Reuse the actual page markup and shared styles; do not redesign, manually retype content or embed page screenshots. If combining DOM content, extract page bodies rather than nesting whole HTML documents, preserve unique IDs, fix relative asset URLs and cross-page anchors, and carry every page's scoped styles.

Prefer a verified assembly renderer with one explicit page break between artboards and correctly set page dimensions. Exclude index/navigation/preview controls. Do not rely on iframe printing. An alternative is to export each individual page to PDF and merge in manifest order; validate bookmarks, links, tags and fonts separately because merging may alter them. Use separate exports or a renderer verified for mixed page sizes when formats differ.

Deliver a complete ordered book PDF when requested, with individual HTML pages and shared assets in the source package. Export each poster/banner/design to its requested JPG, PNG or PDF from its own page. A request for a complete book still requires every page, not a few page samples. Opening HTML locally does not require publishing a website.

## Checks

- Open a standalone page and the combined edition; verify fonts, images, equations, relative links and absence of missing assets.
- Compare manifest count/order with actual designed pages and PDF pages, including intentional blanks; check final-size bounds and overset text on every page.
- Inspect each page as a distinct composition and follow the parent's visual-review scope. Verify spread continuity and reading order, not just isolated pages.
- Compare source-content IDs/text coverage against the canonical content; detect missing, duplicated or reordered text, notes, tables and figures.
- Verify export dimensions, page breaks, folios, edge safety, selectable text and requested colour/print standards. Do not label a ratio-only proof print-ready.
- Preserve the parent's branding, language, asset-licensing, image fidelity, KaTeX/LaTeX and prepress rules. Follow an explicitly requested alternative source format while keeping the one-page design model where applicable.
