---
name: cookbook-studio
description: Write, illustrate, design, and export professional cookbooks and recipe cards. Use when Codex needs to create a dish recipe, step-by-step cooking instructions, ingredient and nutrition panels, food photographs or procedural cooking images, cookbook page layouts, covers, indexes, or a printable PDF cookbook for home, restaurant, school, brand, or publishing use.
---

# Cookbook Studio

## One page, one webpage

Design every book page and standalone design artboard as a complete, individually composed webpage, using website-design methods: content hierarchy, purposeful sections, CSS grids, typography, imagery, whitespace and browser-based visual refinement. Build each as an independently openable HTML file with shared CSS/assets. Do not satisfy this by merely splitting a manuscript into files or repeating an unreviewed text template. Read [Page-per-webpage workflow](references/page-per-webpage.md) for page-level art direction, editable structure, measured pagination, reflow, spreads and production-sheet assembly. Keep a coherent visual system across pages, exact content and print geometry. Generate combined print editions and PDF/images from those same pages; keep manuscript/chapter files as content sources. Apply this during design and edition production rather than forcing pagination during writing-only work.

## Integrated visual-system guidance

Read [Awesome Design Skills adaptation](references/awesome-design-integration.md) when choosing, implementing or revising the visual system. Apply its reviewed style directions, reusable CSS values and export checks within this workflow. Preserve the current brief, approved identity, editable HTML/CSS/SVG approach and all existing production requirements. Use these directions only for visual work; writing-only requests do not require a layout exercise.

Use Editorial, Paper or Minimal for recipes and Storytelling for chapter openings when appropriate. Keep ingredient quantities, methods, captions and step numbers readable and exact. Reuse recipe components and consistent food-image crops; do not add paper texture behind fine text.

Create recipes that can actually be cooked, illustrate the process clearly, and deliver an attractive, verified print-ready PDF.

## Source and place book artwork

For illustrated deliverables, decide the purpose, placed size and crop before sourcing. Reuse approved project assets first. Use one open-source SVG family such as Lucide or Tabler for recurring symbols. Choose royalty-free photography for real subjects, or generate original artwork for a specific scene, style or composition. For factual figures, draw from verified references or data.

Check the individual asset licence for the intended print, digital and commercial uses. Record its source, creator, licence and required credit once in the project's asset notes, or identify original generated artwork. Reuse the local master across editions and include required credits in the book.

Place the actual artwork in the HTML/CSS layout using inline SVG or packaged local image files. Match the page grid, palette and line weights, preserve the focal point, and keep captions and lettering editable. Supply meaningful alt text for informative images. Proof the exported page at reading size for crop, legibility and effective image resolution.

Match food photos to the actual ingredients, method and finished dish. Maintain a consistent angle and scale across step images.

## Editable design and export

Build recipe cards and cookbook pages with the same source images and ingredient copy. Export each card or page at its intended dimensions.

**Never generate the assembled design as a flattened image.** Generate or source individual lettering-free assets only, such as photos, illustrations, cutouts and textures. Keep supplied logos and their approved lettering intact. Compose the final artboard in editable HTML/CSS with live Unicode text, separate image layers, and SVG for vector marks and graphics. Reserve clear space for copy; keep all approved wording, including local-language text, editable and sharp. Keep local assets linked by relative paths. A requested standalone illustration, concept or mockup is separate from production artwork.

Export the print PDF directly from the approved layout after fonts and images load, never from a screenshot or an assembled JPEG. Inspect the delivered PDF at the requested trim/scale for exact copy, script shaping, retained live type or intentional vector outlines, fonts, crop, bleed and safe zones, and effective image resolution. Verify any printer-required color profile or PDF standard before claiming compliance; missing critical specifications mean a labeled proof, not a press-ready file. For a full print job, retain and deliver the editable HTML/CSS/SVG source with linked assets alongside the verified PDF, unless the user narrows the deliverables. JPG/PNG artwork exported from this layout is a proof or digital deliverable unless the printer specifically requests raster production output.

## HTML, CSS, and SVG authoring

Default to semantic UTF-8 HTML for reader-facing writing, a linked CSS stylesheet for typography and layouts, and editable SVG for vector figures where useful. Use local relative asset paths, stable heading and figure IDs, meaningful captions and text alternatives, and screen and print styles suited to the requested edition. Keep body text selectable and searchable.

When the book or artwork includes math, author inline notation, display equations, and formula labels in editable LaTeX syntax. In HTML, use KaTeX by default and keep math separate from ordinary text and currency. Use a LaTeX engine for TeX-native editions or required constructs outside KaTeX’s supported subset. Keep the TeX source with the project and use rendered text or vector output where supported. Render before final pagination and verify symbols, alignment, clipping, and readability in each delivered edition.

Use images as part of the design where they serve the reader. Use finished-dish photographs and step images where they help readers recognize texture, doneness, or technique. Match each image to the recipe. Prefer supplied or approved artwork, use image generation for original concept or narrative art, and source licensed photographs or archival images when authenticity matters. Preserve credits and permissions. Place images with HTML and CSS, include appropriate alt text and captions, and verify crop, resolution at final size, and print or ebook rendering. Keep photos and painted artwork in their native raster formats and use SVG for diagrams and other vector graphics.

Mark up recipes, ingredients, numbered methods, nutrition tables, and captions in HTML. Use CSS for recipe cards and spreads, and SVG for precise charts and process diagrams when useful.

Read legacy Markdown as an import source. When continuing a Markdown book in this workflow, preserve its original file and all accepted content, convert structurally to HTML, and verify chapter order, notes, citations, equations, tables, and figures before adding material. Follow an explicitly requested source or delivery format. Treat PDF, EPUB, and publishing-platform submissions as exports and verify each requested target.

## Required companion skills

- Use `imagegen` for generated cover, hero, ingredient, and cooking-step imagery. Read its complete instructions before generating or editing images.
- Use `pdf` for PDF creation, rendering, preflight, and visual verification. Read its complete instructions before building the PDF.
- Use `documents` only when the user also requests an editable DOCX.
- Save requested artifacts persistently according to the active environment's file-storage instructions.

## Workflow

### 1. Resolve the brief

Determine:

- dish, cuisine, language, audience, dietary needs, servings, and skill level;
- available appliances and ingredient constraints;
- single recipe, recipe collection, or complete cookbook;
- trim size, binding, print method, page count, and visual style;
- whether nutrition values must be calculated or omitted.

Ask only for decisions that materially affect safety or the result. Otherwise state reasonable assumptions and proceed. Never invent allergy suitability, medical benefits, cultural authenticity, chef attribution, awards, or tested nutrition data.

### 2. Research when needed

Browse current primary or authoritative sources when the recipe involves food-safety temperatures, regulated claims, unfamiliar ingredients, specialized preservation, infant food, clinical diets, or a cuisine/process whose details are uncertain. Cite research in manuscript notes where appropriate; do not clutter normal recipe pages with unnecessary citations.

### 3. Draft the recipe

Follow [recipe-spec.md](references/recipe-spec.md). Include:

1. Recipe title and useful one-line description
2. Yield/servings, preparation time, cooking time, total time, difficulty
3. Equipment
4. Ingredients in order of use, with weights and volumes where practical
5. Advance preparation and mise en place
6. Short, numbered, chronological steps
7. Heat level, duration, observable doneness cues, and target temperature where relevant
8. Plating, serving, storage, reheating, substitutions, and allergen notes

Run a consistency check: every ingredient must be used; every used ingredient must be listed; quantities, yields, temperatures, vessel sizes, and timing must agree.

### 4. Plan the visual sequence

Create an image manifest before generating:

| ID | Recipe/step | Required action | Visible state | Camera/composition | Continuity anchors | Placement |
|---|---|---|---|---|---|---|

Use one unique image for each meaningful state change, not decorative duplicates. Typical sequence:

1. finished-dish hero;
2. measured ingredients;
3. key preparation states;
4. key cooking transformations;
5. doneness check;
6. plating or serving.

Keep the same cookware, work surface, ingredient quantities, food color, lighting family, aspect ratio, and hand/chef identity across a recipe. Show safe utensil handling and physically plausible cooking. Do not embed instructional text in generated images; typeset labels in the layout.

For repetitive micro-actions, combine them into one clear overhead composition or a numbered photo strip. Never imply that a generated image proves a recipe was kitchen-tested.

### 5. Generate and inspect images

Use image generation for requested original food photographs and illustrations. Typeset exact equations and process diagrams using the guidance below. Give each image prompt:

- exact dish and current step;
- ingredients and their visible state;
- cookware, tools, hand action, and heat state;
- camera angle, crop, lighting, background, and negative space;
- continuity anchors from the manifest;
- exclusions: no extra ingredients, duplicate utensils, malformed hands, unsafe actions, logos, watermarks, or text.

Inspect every result. Regenerate images with wrong food state, implausible technique, continuity errors, illegible anatomy, or insufficient print resolution. Never reuse the same image as different steps.

### Equations and process diagrams

Use [KaTeX](https://katex.org/docs/api.html) when recipe scaling, baker's percentages, or conversions need an equation; retain editable TeX in `$...$` or display `$$...$$`. Verify quantities, units, and arithmetic separately, and explain the result plainly. Keep ordinary ingredient fractions and conversion tables simple when full mathematical typesetting adds no value. Do not imply cooking times, temperatures, or preservation methods scale linearly with quantities.

Use [Mermaid](https://mermaid.js.org/config/usage.html) for useful parallel preparation, branching choices, or process dependencies, retaining editable Mermaid source in `.mmd` files and rendered SVGs, captions, and text alternatives. Keep routine methods as numbered steps when clearer. Exact notation and diagrams must be rendered from source rather than generated as food artwork.

Render equations and diagrams before final layout; preserve editable sources and inspect every element at actual print size for correctness, clipping, label legibility, and grayscale contrast. For ebook output, use static assets or verified semantic math without relying on JavaScript. Keep safety claims independently source-checked.

### 6. Design the cookbook

Follow [layout-system.md](references/layout-system.md). Build a clear editorial hierarchy and balance food imagery with usable instructions. Choose layouts according to content:

- opener/hero page for the finished dish;
- ingredient + method spread for concise recipes;
- step-by-step photo grid for technique-heavy recipes;
- full-bleed divider for cookbook sections;
- compact reference pages for glossary, conversions, index, and acknowledgements.

Keep ingredient lists and their corresponding method close together. Do not split a numbered step across pages. Keep captions adjacent to their images. Use actual text, not rasterized body copy.

For a multi-recipe book, include front matter, contents, section dividers, consistent recipe folios, and an index when useful. Do not pad the book with empty decorative pages unless required by signatures or binding.

### 7. Build and verify the PDF

Create the final PDF with the PDF skill's supported workflow. Unless the user specifies otherwise:

- use CMYK-friendly colors and high-resolution images;
- use embedded fonts;
- add 3 mm bleed for full-bleed commercial print pages;
- keep critical content inside a safe margin;
- export individual pages in reading order, not imposed printer spreads;
- preserve selectable/searchable text.

Render every page to images and inspect:

- cover hierarchy and spine/bleed when applicable;
- clipped or overflowing text;
- missing glyphs, substitutions, and broken line wraps;
- widows, orphans, awkward step splits, and excessive blank space;
- image cropping, pixelation, repetition, and continuity;
- page numbers, contents, cross-references, and index;
- recipe arithmetic and ingredient-step consistency.

Correct defects and render again. Report final trim size, page count, bleed status, and whether nutrition values are calculated estimates.

## Safety and integrity

- Separate raw and ready-to-eat foods in both instructions and visuals.
- Give safe internal temperatures or verified doneness guidance for meat, poultry, seafood, eggs, reheating, and preservation when relevant.
- Flag common allergens plainly.
- Do not claim “allergen-free,” “diabetic-safe,” “weight-loss,” “detox,” or medical suitability without defensible evidence and appropriate qualification.
- Treat nutrition values as estimates unless supplied by a validated calculation source.
- Do not fabricate testimonials, provenance, certifications, or kitchen-testing claims.

## Deliverables

Provide the user with:

- the final printable PDF;
- the editable manuscript/source when requested;
- optionally, a folder of uniquely named step images and the image manifest;
- a concise production note listing format, dimensions, bleed, pages, and any assumptions.
