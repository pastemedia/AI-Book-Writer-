# Manuscript to verified book PDF

## Source and build

Resolve the canonical manuscript and project state. Record the source revision or checksum in the production record. Work from the full text, not a chat excerpt. Keep a recoverable source before conversion. If the manuscript is incomplete and design is requested, produce an explicitly labeled partial proof rather than concealing the missing content.

Use semantic HTML and linked CSS as editable layout sources. Parse legacy Markdown structurally with a capable parser when needed. Preserve heading levels, lists, emphasis, tables, links, notes, code, equations, verse, and intentional scene breaks. Do not turn an arbitrary line-by-line text dump into a book or silently discard unsupported constructs. Treat YAML, HTML comments, progress records, and project-only labels as nonprinting when identified as such; do not remove reader-facing sections merely because their title resembles a workflow label.

Choose a renderer that supports the actual content and scripts. Use the available document/PDF skills for their corresponding formats. A programmatic typesetting engine, paged HTML/CSS, or a suitable publishing application can work; inspect its actual output. Preserve build source, styles, font references, and asset paths so revisions are reproducible. Avoid absolute references to temporary assets in the delivered source.

## Make the design concrete

When assembling chapter files, use a manifest that explicitly selects each accepted source revision and its reading order. Sort chapter IDs numerically where appropriate, include each intended chapter once, and stop final assembly on missing or duplicate entries. Do not select a file solely because its name contains “revised” or “final.” Preserve the accepted text through deterministic parsing and assembly; do not regenerate prose to combine files. This adapts the local-compilation idea in [Libriscribe's formatting component](https://github.com/guerra2fernando/libriscribe/blob/main/src/libriscribe/agents/formatting_optimized.py). Verify the requested export exists, opens, and contains the complete book; an HTML assembly step is not evidence of a finished PDF.

For mathematical or structured-diagram content, apply [KaTeX and Mermaid production](katex-and-mermaid.md). Inventory source blocks and captions, render before final pagination, retain editable sources, and inspect every resulting equation and diagram in the actual PDF. Mermaid source or unrendered TeX is authoring source, not a finished print figure.

Record exact page size, orientation, bleed, inside/outside/top/bottom margins, body family and licensed font files, type size/leading, paragraph spacing/indent, heading sizes, running matter, folios, and chapter-opening rules.

For a new adult prose A5 design, 10.5–11.5 pt body with roughly 14–16 pt leading can be a starting trial, not a universal specification. Choose readable measure and sufficient binding allowance from the actual font, reader, extent, and paper. Enlarge and reproof for young readers, low vision, or complex scripts. A5 means 148 × 210 mm; 6 × 9 inches means 152.4 × 228.6 mm.

Prefer restrained, consistent long-form typography. Use language-aware hyphenation for justification; if the renderer cannot control word spacing and hyphenation, use a well-shaped ragged-right setting. Keep headings with enough following content, avoid isolated last lines, repeat table headers, and preserve readable notes and captions. Treat textbook activities and workbook writing areas as functional elements, not decorations.

Test Meitei Mayek, Bengali, Devanagari, and mixed-script text with actual passages, punctuation, marks, and numerals before flowing the whole book. Font coverage alone does not prove shaping correctness. Check rendering and text extraction; do not rasterize all text to hide a shaping failure.

## Stabilize pagination

Generate contents from actual headings and final page labels. Distinguish PDF page index, physical leaf/page sequence, and displayed folio. Build as many passes as needed until contents and cross-references stop changing. Never type estimated page numbers into a supposedly final contents page. A real index needs locators derived from final pagination; a glossary is not an index.

Use recto starts only where the design requires them. Suppress running heads and folios on appropriate title, opener, and blank pages while still counting physical pages. Do not impose press signatures or pad to multiples of four for every binding. Deliver single reader pages unless imposition was requested.

After reflow, recheck extent-dependent inside margins and platform page limits. If that changes the text block, rebuild pagination. Final interior extent then feeds cover geometry; any subsequent extent change makes the old wrap provisional again.

## Prove that content survived

Compare source inventory to output: every chapter, front/back-matter section, table, figure, note, equation, exercise, and answer must appear in the right sequence. Check beginnings and endings of each chapter, note markers and bodies, and the end of the book. Resolve unsupported or missing content before delivery.

Use extracted PDF text as a diagnostic for missing or duplicated passages. Normalize line wraps, discretionary hyphens, ligatures, folios, and running heads before comparison. Equal word counts do not prove completeness, and unequal counts alone do not prove loss. Where extraction is unreliable for a script, equation, or image-led content, inspect the corresponding pages and source mapping directly. Do not let extraction failure become an automatic pass.

## Render and verify

1. Check file opens, exact page dimensions/boxes, consistent page sizes, page count, font embedding, metadata, and effective image resolution. Investigate missing-glyph or renderer warnings.
2. Render every page and scan contact sheets for missing sections, blank or near-blank pages, uneven density, unexpected size changes, and layout drift.
3. Inspect all front matter, chapter openers, dense tables, multilingual passages, notes, references, index pages, final pages, and flagged pages at readable scale. For a long book also inspect ordinary pages from every section. For a short book inspect each page.
4. Correct failures at the source/style level, regenerate, then recheck changed pages and downstream contents/index/cover effects. Expand checks only to resolve a remaining risk.
5. Record which pages and automated checks were reviewed. Keep PDF/X validation, accessible structure, Kindle/KDP preview, and physical proof as distinct results; report unavailable checks as not performed.

Never infer tagged-PDF accessibility from selectable text, infer CMYK separation from a grayscale-looking screenshot, or claim PDF/X conformance merely because the export was named PDFX. Use the printer's actual requested output condition and a suitable validator for any promised conformance.

## Deliver the correct edition

Provide the requested finished interior PDF and editable production source. Include a concise specification and known limitations. Supply cover files separately when requested. Keep a screen-reading PDF or reflowable EPUB separate when those editions are in scope. Name files by book and edition with a clear revision, confirm the saved files can be opened, and ensure all links point to the delivered revision.
