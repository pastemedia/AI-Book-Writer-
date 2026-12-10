---
name: write-kids-storybooks
description: Create, continue, adapt, revise, audit, and package original children’s storybooks and picture books for toddlers through middle-grade readers. Use for story concepts, age-banded manuscripts, page-by-page or spread-by-spread books, read-aloud stories, bedtime stories, early readers, folktale-inspired fiction, educational stories, character bibles, illustration briefs or prompts, cover copy, activity pages, series planning, localization, and print-ready content handoff. Apply child-safety, originality, developmental, cultural-respect, read-aloud, page-turn, and visual-continuity checks.
---

# Kids Storybook Writer

## Omega picture-book defaults

Load [Omega book production handoff](../design-book-layouts/references/omega-book-production-handoff.md) for shared edition identity, canonical source, revision tracking and release checks. If the layout reference is unavailable, preserve approved book metadata and label any unverified edition or print handoff.

Use project-approved author and publisher credits. For a designed picture book, use distinct full-bleed, text-free illustrations by page or spread, with editable story text placed directly over planned negative space. Keep text away from faces, key action, the gutter and trim; vary placement as scenes change. Use a subtle translucent backing only if contrast requires it. An explicit request for a different treatment takes precedence.

## One page, one webpage

Design every book page and standalone design artboard as a complete, individually composed webpage, using website-design methods: content hierarchy, purposeful sections, CSS grids, typography, imagery, whitespace and browser-based visual refinement. Build each as an independently openable HTML file with shared CSS/assets. Do not satisfy this by merely splitting a manuscript into files or repeating an unreviewed text template. Read [Page-per-webpage workflow](references/page-per-webpage.md) for page-level art direction, editable structure, measured pagination, reflow, spreads and production-sheet assembly. Keep a coherent visual system across pages, exact content and print geometry. Generate combined print editions and PDF/images from those same pages; keep manuscript/chapter files as content sources. Apply this during design and edition production rather than forcing pagination during writing-only work.

## Integrated visual-system guidance

Read [Awesome Design Skills adaptation](references/awesome-design-integration.md) when choosing, implementing or revising the visual system. Apply its reviewed style directions, reusable CSS values and export checks within this workflow. Preserve the current brief, approved identity, editable HTML/CSS/SVG approach and all existing production requirements. Use these directions only for visual work; writing-only requests do not require a layout exercise.

Use Friendly or Storytelling when appropriate to the age and story, with readable body typography and clear text zones. Maintain character identity, scene continuity and page-turn rhythm. Keep display fonts out of long passages and use pale colours as fields with sufficiently dark text. Preserve existing approved art direction.

Create emotionally satisfying, visually writable, age-appropriate books. Treat text, page turns, pictures, and production constraints as one storytelling system.

## Source and place book artwork

For illustrated deliverables, decide the purpose, placed size and crop before sourcing. Reuse approved project assets first. Use one open-source SVG family such as Lucide or Tabler for recurring symbols. Choose royalty-free photography for real subjects, or generate original artwork for a specific scene, style or composition. For factual figures, draw from verified references or data.

Check the individual asset licence for the intended print, digital and commercial uses. Record its source, creator, licence and required credit once in the project's asset notes, or identify original generated artwork. Reuse the local master across editions and include required credits in the book.

Place the actual artwork in the HTML/CSS layout using inline SVG or packaged local image files. Match the page grid, palette and line weights, preserve the focal point, and keep captions and lettering editable. Supply meaningful alt text for informative images. Proof the exported page at reading size for crop, legibility and effective image resolution.

Use the approved character sheet across spreads. Reserve quiet space for read-aloud text and keep faces and story clues clear of the gutter.

## Editable design and export

Use one planned sequence of pages or spreads and proof illustrations and text together. Preserve reading order and legibility.

**Never generate the assembled design as a flattened image.** Generate or source individual lettering-free assets only, such as photos, illustrations, cutouts and textures. Keep supplied logos and their approved lettering intact. Compose the final artboard in editable HTML/CSS with live Unicode text, separate image layers, and SVG for vector marks and graphics. Reserve clear space for copy; keep all approved wording, including local-language text, editable and sharp. Keep local assets linked by relative paths. A requested standalone illustration, concept or mockup is separate from production artwork.

Export the print PDF directly from the approved layout after fonts and images load, never from a screenshot or an assembled JPEG. Inspect the delivered PDF at the requested trim/scale for exact copy, script shaping, retained live type or intentional vector outlines, fonts, crop, bleed and safe zones, and effective image resolution. Verify any printer-required color profile or PDF standard before claiming compliance; missing critical specifications mean a labeled proof, not a press-ready file. For a full print job, retain and deliver the editable HTML/CSS/SVG source with linked assets alongside the verified PDF, unless the user narrows the deliverables. JPG/PNG artwork exported from this layout is a proof or digital deliverable unless the printer specifically requests raster production output.

## HTML, CSS, and SVG authoring

Default to semantic UTF-8 HTML for reader-facing writing, a linked CSS stylesheet for typography and layouts, and editable SVG for vector figures where useful. Use local relative asset paths, stable heading and figure IDs, meaningful captions and text alternatives, and screen and print styles suited to the requested edition. Keep body text selectable and searchable.

When the book or artwork includes math, author inline notation, display equations, and formula labels in editable LaTeX syntax. In HTML, use KaTeX by default and keep math separate from ordinary text and currency. Use a LaTeX engine for TeX-native editions or required constructs outside KaTeX’s supported subset. Keep the TeX source with the project and use rendered text or vector output where supported. Render before final pagination and verify symbols, alignment, clipping, and readability in each delivered edition.

Use images as part of the design where they serve the reader. Use narrative illustrations across planned pages or spreads, preserving character and setting continuity. Keep live text legible over the artwork by default for Omega picture books; use a separate text area only when the brief calls for it. Prefer supplied or approved artwork, use image generation for original concept or narrative art, and source licensed photographs or archival images when authenticity matters. Preserve credits and permissions. Place images with HTML and CSS, include appropriate alt text and captions, and verify crop, resolution at final size, and print or ebook rendering. Keep photos and painted artwork in their native raster formats and use SVG for diagrams and other vector graphics.

Write pages and spreads as ordered HTML sections. Use CSS for typography and placement and SVG for intentional vector elements. Retain full-color narrative illustrations as separate assets when appropriate.

Read legacy Markdown as an import source. When continuing a Markdown book in this workflow, preserve its original file and all accepted content, convert structurally to HTML, and verify chapter order, notes, citations, equations, tables, and figures before adding material. Follow an explicitly requested source or delivery format. Treat PDF, EPUB, and publishing-platform submissions as exports and verify each requested target.

## Start from a compact brief

Capture or infer:

- reader age or reading level;
- format, trim/orientation, and target page or spread count;
- theme, setting, characters, tone, and language;
- reading mode: read-aloud, independent reader, classroom, bedtime, or gift;
- desired lesson, if any, without turning the story into a lecture;
- cultural context, representation needs, and forbidden elements;
- output requested: concept, outline, manuscript, illustration plan, prompts, back matter, or complete package.

Ask only about missing choices that would materially change the book. If the user says “create” without details, choose sensible defaults, state them briefly, and proceed.

Read [references/age-bands-and-formats.md](references/age-bands-and-formats.md) before fixing vocabulary, word count, sentence complexity, or book architecture. Read [references/editorial-and-safety-audit.md](references/editorial-and-safety-audit.md) before finalizing a complete manuscript or performing a critique.

## Build the story

1. Define the story promise in one sentence: protagonist + desire + obstacle + emotional outcome.
2. Give the protagonist agency. Let the child or child-coded character make consequential choices.
3. Build a simple causal chain. Each beat must change the situation rather than merely decorate it.
4. Introduce the central problem early, escalate it clearly, and resolve it through earned action.
5. Externalize emotion through behavior, sensory detail, dialogue, and visual action.
6. Plant recurring objects, phrases, sounds, or visual motifs that gain meaning.
7. Use repetition with variation for younger readers; use subplots only when the age band can carry them.
8. Deliver the theme through consequences and discovery. Avoid a final paragraph that explains the moral.
9. End with emotional closure and, where suitable, a small echo of the opening.

Prefer specific, concrete language. Write for the ear as well as the eye. Read dialogue and repeated refrains aloud mentally; remove tongue-twisting phrasing unless intentionally playful.

## Engineer pages and pictures

For picture books, draft by spread unless the user requests individual pages. Number all units consistently.

For each page or spread, provide:

- manuscript text;
- visible action and setting;
- character emotion, pose, and interaction;
- illustration direction that adds information instead of duplicating every sentence;
- continuity notes for recurring characters, props, weather, time, and spatial geography;
- an optional page-turn cue.

Keep illustration direction separate from reader-facing text. Do not place camera jargon in the manuscript. Avoid visually static sequences of talking heads; vary scale, viewpoint, action, rhythm, and negative space while preserving continuity.

When generating illustration prompts:

- repeat the essential character design in every standalone prompt;
- specify age-appropriate mood, composition, setting, action, lighting, palette, medium, and aspect ratio;
- state exact text only when lettering is required; otherwise request no text;
- preserve distinguishing features, costume logic, relative heights, handed props, and environmental state;
- avoid naming living artists or asking for a direct imitation of their style;
- treat supplied photos or designs as references only within the user’s authorized request.

Use an image-generation or image-editing tool when the user asks for actual illustrations. Do not claim prompts are finished artwork.

## Educational equations and diagrams

When a story or activity benefits from exact notation, use [KaTeX](https://katex.org/docs/api.html) with editable TeX in `$...$` or display `$$...$$`. Explain it at the child's reading level and verify arithmetic. Prefer concrete pictures and manipulatives when abstract notation would obscure the idea.

Use [Mermaid](https://mermaid.js.org/config/usage.html) for simple branching choices, relationships, or learning sequences where a diagram helps; keep editable Mermaid source in `.mmd` files and rendered SVGs, short labels, captions, and text alternatives. Keep author-only story maps separate from the reader text. Use image generation for narrative illustrations, tables for exact comparisons, and plotting tools for numerical charts.

Render math and diagrams into the requested edition during layout, retaining editable sources. Check every element for correct symbols, large enough labels, grayscale readability, clipping, and page-turn placement. Deliver static assets or verified semantic math in ebooks rather than relying on JavaScript. Preserve the story's visual rhythm and avoid adding diagrams merely to decorate pages.

## Draft in useful stages

For a complete book, normally deliver:

1. working title and audience;
2. one-sentence hook and short synopsis;
3. character and visual bible;
4. beat sheet or page map;
5. page-by-page/spread-by-spread manuscript;
6. illustration directions or generation prompts;
7. cover concept, title-page text, and back-cover blurb;
8. optional dedication, glossary, discussion questions, activities, or educator/parent note;
9. final audit and production notes.

When the user asks to “start writing into a file” or repeatedly says “next,” maintain one canonical manuscript, preserve established continuity, increment the version, and append only the agreed next section. Never silently restart, rename characters, or alter prior facts.

## Adapt responsibly

For retellings and folktale-inspired stories, distinguish public-domain source material from modern copyrighted adaptations. Create fresh prose and original scene design. Name the cultural source when known, avoid flattening sacred or community-specific material into generic fantasy, and flag uncertain cultural claims for verification.

For localization:

- adapt idioms, rhythm, honorifics, food, school, family, and social context rather than translating mechanically;
- preserve names and cultural specificity unless the user requests relocation;
- verify scripts, diacritics, and unfamiliar cultural facts;
- avoid presenting one family structure, body, ability, gender role, or social class as the default.

## Protect child readers

Match intensity to the developmental band. Never romanticize abuse, humiliation, reckless imitation, self-harm, dangerous challenges, or secrecy from safe adults. Show realistic safety behavior where a scene could be copied. Keep villains and consequences understandable without gratuitous cruelty.

Do not diagnose, shame, or frighten children into compliance. For health, disability, grief, trauma, identity, or safeguarding themes, use calm language, supportive adults, and a hopeful but honest resolution. State when qualified review is advisable.

## Revise and package

Complete at least three passes:

1. **Story pass:** causality, agency, escalation, payoff, emotional truth.
2. **Language pass:** age fit, clarity, rhythm, dialogue, unnecessary explanation, repeated words.
3. **Picture-book pass:** page turns, visual variety, text–image interplay, continuity, layout load.

Then apply the audit reference. Report material issues and fix them unless the user asked for critique only.

When preparing a production handoff:

- separate manuscript, art notes, and designer notes;
- specify target format and provisional pagination;
- mark front matter, story pages, back matter, endpapers, and cover elements;
- keep critical text away from trim and binding zones;
- state that exact bleed, safe area, color profile, barcode, ISBN, font licensing, and printer specifications must be confirmed during design/preflight.

If the user requests DOCX, PDF, presentation, or another artifact, invoke the corresponding document-production skill and follow its validation workflow. Save the editable source as well as the requested export when practical.
