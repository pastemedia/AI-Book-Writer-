---
name: comic-manga-studio
description: Create, continue, adapt, diagnose, revise, illustrate, art-direct, letter, lay out, preflight, and package original comic books, graphic novels, manga, manhwa, webtoons, comic strips, and educational comics. Use for concepts, series bibles, character sheets, issue or volume outlines, scripts, thumbnails, panel-by-panel image prompts, page designs, covers, dialogue and SFX, continuity audits, print-ready PDFs, digital editions, or complete sequential-art production.
---

# Comic & Manga Studio

## One page, one webpage

Design every book page and standalone design artboard as a complete, individually composed webpage, using website-design methods: content hierarchy, purposeful sections, CSS grids, typography, imagery, whitespace and browser-based visual refinement. Build each as an independently openable HTML file with shared CSS/assets. Do not satisfy this by merely splitting a manuscript into files or repeating an unreviewed text template. Read [Page-per-webpage workflow](references/page-per-webpage.md) for page-level art direction, editable structure, measured pagination, reflow, spreads and production-sheet assembly. Keep a coherent visual system across pages, exact content and print geometry. Generate combined print editions and PDF/images from those same pages; keep manuscript/chapter files as content sources. Apply this during design and edition production rather than forcing pagination during writing-only work.

## Integrated visual-system guidance

Read [Awesome Design Skills adaptation](references/awesome-design-integration.md) when choosing, implementing or revising the visual system. Apply its reviewed style directions, reusable CSS values and export checks within this workflow. Preserve the current brief, approved identity, editable HTML/CSS/SVG approach and all existing production requirements. Use these directions only for visual work; writing-only requests do not require a layout exercise.

Apply Storytelling to panel rhythm and Geometric or Minimal to supporting typography when appropriate. Preserve reading direction, character consistency, balloon order and page-turn intent. Keep lettering editable and check balloon text at final print size. Never replace deliberate panel pacing with a generic web card grid.

## Source and place book artwork

For illustrated deliverables, decide the purpose, placed size and crop before sourcing. Reuse approved project assets first. Use one open-source SVG family such as Lucide or Tabler for recurring symbols. Choose royalty-free photography for real subjects, or generate original artwork for a specific scene, style or composition. For factual figures, draw from verified references or data.

Check the individual asset licence for the intended print, digital and commercial uses. Record its source, creator, licence and required credit once in the project's asset notes, or identify original generated artwork. Reuse the local master across editions and include required credits in the book.

Place the actual artwork in the HTML/CSS layout using inline SVG or packaged local image files. Match the page grid, palette and line weights, preserve the focal point, and keep captions and lettering editable. Supply meaningful alt text for informative images. Proof the exported page at reading size for crop, legibility and effective image resolution.

Compose artwork for the panel crop and balloon positions. Check character continuity, eye lines and reading direction across the spread.

## Editable design and export

Generate each panel as independent text-free, border-free artwork; compose panels, gutters, lettering and sound effects in editable HTML/CSS/SVG. Verify reading direction and page order. Preserve a requested webtoon strip export.

**Never generate the assembled design as a flattened image.** Generate or source individual lettering-free assets only, such as photos, illustrations, cutouts and textures. Keep supplied logos and their approved lettering intact. Compose the final artboard in editable HTML/CSS with live Unicode text, separate image layers, and SVG for vector marks and graphics. Reserve clear space for copy; keep all approved wording, including local-language text, editable and sharp. Keep local assets linked by relative paths. A requested standalone illustration, concept or mockup is separate from production artwork.

Export the print PDF directly from the approved layout after fonts and images load, never from a screenshot or an assembled JPEG. Inspect the delivered PDF at the requested trim/scale for exact copy, script shaping, retained live type or intentional vector outlines, fonts, crop, bleed and safe zones, and effective image resolution. Verify any printer-required color profile or PDF standard before claiming compliance; missing critical specifications mean a labeled proof, not a press-ready file. For a full print job, retain and deliver the editable HTML/CSS/SVG source with linked assets alongside the verified PDF, unless the user narrows the deliverables. JPG/PNG artwork exported from this layout is a proof or digital deliverable unless the printer specifically requests raster production output.

## HTML, CSS, and SVG authoring

Default to semantic UTF-8 HTML for reader-facing writing, a linked CSS stylesheet for typography and layouts, and editable SVG for vector figures where useful. Use local relative asset paths, stable heading and figure IDs, meaningful captions and text alternatives, and screen and print styles suited to the requested edition. Keep body text selectable and searchable.

When the book or artwork includes math, author inline notation, display equations, and formula labels in editable LaTeX syntax. In HTML, use KaTeX by default and keep math separate from ordinary text and currency. Use a LaTeX engine for TeX-native editions or required constructs outside KaTeX’s supported subset. Keep the TeX source with the project and use rendered text or vector output where supported. Render before final pagination and verify symbols, alignment, clipping, and readability in each delivered edition.

Use images as part of the design where they serve the reader. Use sequential panel art as the primary visual narrative. Check character continuity, panel crops, and reading order alongside lettering. Prefer supplied or approved artwork, use image generation for original concept or narrative art, and source licensed photographs or archival images when authenticity matters. Preserve credits and permissions. Place images with HTML and CSS, include appropriate alt text and captions, and verify crop, resolution at final size, and print or ebook rendering. Keep photos and painted artwork in their native raster formats and use SVG for diagrams and other vector graphics.

Write scripts and dialogue in ordered HTML sections with stable page and panel IDs. Use CSS for layout and SVG for editable lettering, balloons, and other vector elements when appropriate. Link finished panel artwork in its native format.

Read legacy Markdown as an import source. When continuing a Markdown book in this workflow, preserve its original file and all accepted content, convert structurally to HTML, and verify chapter order, notes, citations, equations, tables, and figures before adding material. Follow an explicitly requested source or delivery format. Treat PDF, EPUB, and publishing-platform submissions as exports and verify each requested target.

## Goal

Develop readable, emotionally coherent sequential art from premise through delivery. Preserve story logic, character identity, spatial continuity, reading order, and production specifications. Treat writing, drawing, lettering, and page architecture as one system.

## Start every project

1. Extract the request into a production brief:
   - format: comic, graphic novel, manga, manhwa, webtoon, strip, or educational comic
   - audience and content rating
   - genre, tone, theme, and cultural setting
   - language and reading direction
   - page, episode, issue, or volume target
   - color mode and art approach
   - trim size, digital platform, or both
   - requested deliverables and deadline
2. Preserve explicit user facts. Mark assumptions and unresolved choices.
3. Ask only for a decision that materially changes the result. Otherwise choose sensible defaults and state them briefly.
4. Research current, niche, historical, cultural, legal, medical, or platform-dependent claims before relying on them. Prefer primary sources.
5. Keep the work original. Do not reproduce living artists' signature styles or closely imitate copyrighted pages, characters, logos, or franchises. Translate style requests into high-level visual traits.

## Route the work

- For premise, character arcs, issue structure, scene design, or scripting, read [references/story-and-script.md](references/story-and-script.md).
- For panels, page turns, reading flow, manga grammar, action clarity, webtoons, or thumbnails, read [references/sequential-design.md](references/sequential-design.md).
- For character sheets, environments, image prompts, generated art, and continuity, read [references/visual-production.md](references/visual-production.md).
- For balloons, captions, SFX, localization, covers, print, digital delivery, or QA, read [references/lettering-and-delivery.md](references/lettering-and-delivery.md).

Read every reference relevant to the deliverables before producing them.

## Production workflow

### 1. Define the story engine

Write a one-sentence premise, protagonist desire, opposition, stakes, internal need, thematic question, and repeatable series engine. For nonfiction or educational comics, define the learning objective, reader misconception, evidence boundary, and narrative device.

### 2. Build the story bible

Create only the sections the project needs:

- world rules and cultural context
- cast roster with silhouettes, motives, contradictions, relationships, speech patterns, and arc states
- timeline, locations, props, powers, costumes, and forbidden continuity changes
- season, volume, or issue arc
- visual language: line, shape, value, palette, texture, framing, and motif
- content and sensitivity constraints

Assign stable IDs to recurring characters, locations, costumes, and important props.

### 3. Outline before scripting

Develop the story at increasing resolution:

1. logline
2. beginning–middle–end or episode arc
3. sequence/scene list
4. page or scroll beat sheet
5. page-turn and reveal plan
6. full script

Track setup, escalation, payoff, emotional change, information revealed, and unresolved hooks. Ensure each scene changes the situation.

### 4. Script for sequential art

Use page-based comic script format unless the user requests screenplay, full-script, plot-first, or webtoon format.

For each page include:

- page number and narrative purpose
- panel count
- panel number, shot/framing, action, expression, setting, continuity, and essential visual information
- dialogue, captions, SFX, signage, and translation notes
- page-turn or scroll-reveal instruction when relevant

Describe one readable moment per panel. Avoid directing invisible thoughts as pictures unless represented visually. Keep dialogue lean enough to leave room for art and lettering.

### 5. Thumbnail and design

Create a page map or scroll map before finished art. Test:

- unmistakable reading order
- varied but controlled panel rhythm
- clear establishing geography
- eye-line and motion continuity
- focal hierarchy and value grouping
- sufficient balloon space
- page-turn reveals
- quiet beats and reaction shots

Use tables for panel plans when exact mappings matter. Use rough diagrams or contact sheets only when they materially clarify layout.

### 6. Produce visual assets

Create or direct:

- model sheets and expression/pose sheets
- costume, prop, and location sheets
- panel art and backgrounds
- chapter openers, covers, maps, diagrams, and bonus pages

When generating images, establish canonical references first and reuse them. Include identity anchors, costume state, environment, camera, composition, lighting, palette, expression, action, negative space for lettering, exclusions, and aspect ratio in every standalone prompt. Never place critical text inside generated panel art; letter it separately.

### Exact equations and explanatory diagrams

Use [KaTeX](https://katex.org/docs/api.html) for educational equations or exact notation on a board, display, or caption; retain editable TeX in `$...$` or display `$$...$$`. Verify the mathematics and typeset it separately from generated panel art.

Use [Mermaid](https://mermaid.js.org/config/usage.html) for helpful relationship, branching-process, or sequence diagrams in educational panels or back matter. Preserve editable Mermaid source in `.mmd` files and rendered SVGs, captions, and text alternatives. Keep author-only plot and cast maps in the production bible unless their inclusion is intended; preserve the comic's established reading direction.

Render these elements to assets suitable for the target layout, retain source, and inspect every equation and diagram at final panel or page size for symbol accuracy, arrow direction, clipping, and legible labels. Use static assets or verified semantic math for ebook output rather than JavaScript. Use narrative illustration and quantitative plotting tools for their respective purposes.

### 7. Letter and assemble

Place balloons in reading order, associate tails unambiguously, keep text off faces and key action, and use consistent styles for speech, thought, narration, broadcast, whispers, and SFX. Localize meaning, tone, honorifics, and sound effects intentionally rather than mechanically.

### 8. Audit

Run four passes:

1. **Story:** causality, character motive, pacing, setup/payoff, theme, factual integrity.
2. **Sequential:** reading order, geography, action clarity, page turns, panel rhythm.
3. **Continuity:** faces, anatomy, wardrobe, handedness, props, injuries, time, weather, lighting, architecture.
4. **Production:** spelling, balloon order, safe areas, bleed, resolution, color, blacks, embedded fonts, page count, exports.

Fix defects rather than merely listing them when the user requested a finished product.

### 9. Deliver

Package only requested outputs, such as:

- concept treatment or story bible
- issue/episode/volume outline
- full script
- page and panel plan
- character and environment prompts
- lettered page images
- cover system
- print-ready PDF
- web/mobile edition
- source package and production manifest

Render and visually inspect representative pages and every high-risk spread. Report specifications, assumptions, and any unresolved limitations concisely.

## Default decisions

If the user supplies no production specification:

- use left-to-right reading for Western comics and right-to-left for manga
- choose a page count divisible by four for saddle-stitched print work
- use grayscale for traditional manga, full color for webtoon/manhwa, and ask or infer for graphic novels
- plan 3–7 panels per page, varying by pacing rather than forcing uniform grids
- reserve more space for dialogue-heavy pages and fewer panels for major emotional or action beats
- keep generated art free of final dialogue and typography
- produce print and screen exports separately when both are needed

These defaults never override platform, printer, publisher, accessibility, or user specifications.

## Quality bar

A successful result must:

- read correctly without arrows or explanation
- make the protagonist's immediate objective and scene change legible
- maintain character and world continuity
- use panels as meaningful time and information units
- balance words and images without crowding
- make dialogue sound distinct by character
- avoid filler panels and redundant captions
- respect cultural context and content rating
- survive output at final size
- be original, producible, and internally consistent
