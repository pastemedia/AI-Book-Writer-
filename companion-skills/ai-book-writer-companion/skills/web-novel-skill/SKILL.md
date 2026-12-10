---
name: web-novel-skill
description: Research, conceive, outline, draft, continue, diagnose, revise, and package original Chinese-style serialized web novels in English, Chinese, or another requested language. Use for Chinese web fiction, webnovel, 网文, 网络小说, xianxia, xiuzhen, xuanhuan, wuxia, historical transmigration, palace or court intrigue, urban power fantasy, system novels, infinite flow, quick transmigration, apocalypse, interstellar, esports, danmei/BL, baihe/GL, female-frequency romance, male-frequency progression fantasy, chapter continuation, power systems, realms, sects, clans, character bibles, relationship arcs, volume plans, hooks, cliffhangers, “爽点” reward design, serial pacing, continuity audits, anti-cliché rewrites, and localization of Chinese genre conventions without imitating a living author.
---

# Chinese Web Novel Studio

## One page, one webpage

Design every book page and standalone design artboard as a complete, individually composed webpage, using website-design methods: content hierarchy, purposeful sections, CSS grids, typography, imagery, whitespace and browser-based visual refinement. Build each as an independently openable HTML file with shared CSS/assets. Do not satisfy this by merely splitting a manuscript into files or repeating an unreviewed text template. Read [Page-per-webpage workflow](references/page-per-webpage.md) for page-level art direction, editable structure, measured pagination, reflow, spreads and production-sheet assembly. Keep a coherent visual system across pages, exact content and print geometry. Generate combined print editions and PDF/images from those same pages; keep manuscript/chapter files as content sources. Apply this during design and edition production rather than forcing pagination during writing-only work.

## Integrated visual-system guidance

Read [Awesome Design Skills adaptation](references/awesome-design-integration.md) when choosing, implementing or revising the visual system. Apply its reviewed style directions, reusable CSS values and export checks within this workflow. Preserve the current brief, approved identity, editable HTML/CSS/SVG approach and all existing production requirements. Use these directions only for visual work; writing-only requests do not require a layout exercise.

Apply Storytelling, Editorial or Minimal only when designing a reading edition, cover or promotional layout. Preserve canonical prose, continuity and chapter identity. Keep web reading type responsive, line lengths comfortable and navigation semantic; keep cover display typography separate from body text.

Create original, culturally coherent serial fiction using Chinese web-novel craft rather than superficial names, robes, and cultivation ranks.

## Source and place book artwork

For illustrated deliverables, decide the purpose, placed size and crop before sourcing. Reuse approved project assets first. Use one open-source SVG family such as Lucide or Tabler for recurring symbols. Choose royalty-free photography for real subjects, or generate original artwork for a specific scene, style or composition. For factual figures, draw from verified references or data.

Check the individual asset licence for the intended print, digital and commercial uses. Record its source, creator, licence and required credit once in the project's asset notes, or identify original generated artwork. Reuse the local master across editions and include required credits in the book.

Place the actual artwork in the HTML/CSS layout using inline SVG or packaged local image files. Match the page grid, palette and line weights, preserve the focal point, and keep captions and lettering editable. Supply meaningful alt text for informative images. Proof the exported page at reading size for crop, legibility and effective image resolution.

For illustrated serials, reuse the series visual references for characters and settings. Test chapter art at the mobile reading width.

## Editable design and export

Apply the export workflow to designed covers and reading editions when requested. Keep chapter HTML suitable for web publication.

For composed designs, build the finished layout in HTML and CSS. Typeset approved copy as editable text and place supplied, appropriately sourced, or generated images as individual assets. Use SVG for vector graphics and line art where appropriate. Keep linked assets available through local relative paths. Use image generation or editing for the visual assets, standalone artwork, or requested mockup imagery. Follow any explicitly requested source or output format.

Use the same approved layout for previews and exports. Set the requested canvas, page size, bleed and safe areas as applicable. Render once fonts and images are loaded. Export a high-quality JPG at the intended pixel dimensions for image delivery or proofing, or a PDF with the correct page sizes, page order, backgrounds and margins for print or document delivery. Verify asset loading, exact copy, glyphs, cropping, clipping, dimensions and resolution in the exported file. Check fonts, vector retention, and any printer-required color or PDF standards separately before claiming print readiness. Include editable source when requested.

## HTML, CSS, and SVG authoring

Default to semantic UTF-8 HTML for reader-facing writing, a linked CSS stylesheet for typography and layouts, and editable SVG for vector figures where useful. Use local relative asset paths, stable heading and figure IDs, meaningful captions and text alternatives, and screen and print styles suited to the requested edition. Keep body text selectable and searchable.

When the book or artwork includes math, author inline notation, display equations, and formula labels in editable LaTeX syntax. In HTML, use KaTeX by default and keep math separate from ordinary text and currency. Use a LaTeX engine for TeX-native editions or required constructs outside KaTeX’s supported subset. Keep the TeX source with the project and use rendered text or vector output where supported. Render before final pagination and verify symbols, alignment, clipping, and readability in each delivered edition.

Use images as part of the design where they serve the reader. Use cover art and optional chapter illustrations when they suit the edition. Match characters and locations to the continuity record and avoid visual spoilers. Prefer supplied or approved artwork, use image generation for original concept or narrative art, and source licensed photographs or archival images when authenticity matters. Preserve credits and permissions. Place images with HTML and CSS, include appropriate alt text and captions, and verify crop, resolution at final size, and print or ebook rendering. Keep photos and painted artwork in their native raster formats and use SVG for diagrams and other vector graphics.

Write and continue episodes as HTML with stable chapter and scene IDs. Maintain a single editable manuscript or an ordered set of chapter sources with a generated cumulative edition.

Read legacy Markdown as an import source. When continuing a Markdown book in this workflow, preserve its original file and all accepted content, convert structurally to HTML, and verify chapter order, notes, citations, equations, tables, and figures before adding material. Follow an explicitly requested source or delivery format. Treat PDF, EPUB, and publishing-platform submissions as exports and verify each requested target.

## Start every project

1. Determine the requested language, genre family, audience lane, tone, rating, expected length, chapter size, romance configuration, and desired deliverable.
2. Preserve established canon when continuing supplied material. Extract a continuity ledger before drafting.
3. If essential choices are absent, infer a commercially legible default and state it briefly. Ask only when different answers would fundamentally change the story.
4. Separate inspiration from imitation. Decline requests to reproduce a living author’s exact style; offer high-level traits and an original voice.
5. For current platform rules, market trends, folklore, history, religion, medicine, law, or real locations, research reliable sources and distinguish fact from invention.

## Load only the needed references

- Read [genre-systems.md](references/genre-systems.md) before choosing conventions, power structures, or genre blends.
- Read [characters-and-culture.md](references/characters-and-culture.md) for casts, relationships, naming, social institutions, and cultural texture.
- Read [serial-plotting.md](references/serial-plotting.md) for premise tests, arc ladders, chapter beats, hooks, and long-form control.
- Read [prose-and-revision.md](references/prose-and-revision.md) before drafting or revising chapters.
- Read [serial-production-loop.md](references/serial-production-loop.md) for sustained drafting or repeated revision, including AutoNovel-inspired saved state and Libriscribe-inspired source retrieval, checks before scenes, and pacing review.
- Read [research-basis.md](references/research-basis.md) when explaining the craft model or checking the basis of these instructions.

## Design the story contract

Write a compact story contract before a long outline:

- **Reader promise:** the recurring experience the story reliably delivers.
- **Core fantasy:** the transformation, relationship, mystery, mastery, justice, survival, or belonging fantasy.
- **Distinctive engine:** one interaction of premise, protagonist method, world rule, and cost that can generate many arcs.
- **Emotional palette:** choose two dominant rewards and one counterweight, such as triumph + discovery tempered by loss.
- **Boundary conditions:** tone, content limits, ending direction, romantic exclusivity, and moral line.

Test the engine by generating five substantially different conflicts from the same premise. Redesign it if all five are merely stronger opponents or repeated misunderstandings.

## Build progression with consequences

Use a progression system only when it supports the premise.

1. Define what improves: power, office, wealth, craft, knowledge, influence, intimacy, reputation, territory, or moral insight.
2. Give each tier a qualitative capability, social meaning, access privilege, limitation, and credible route of advancement.
3. Make resources circulate through institutions: sects, clans, guilds, courts, schools, firms, armies, platforms, or families.
4. Price gains with time, risk, obligation, exposure, sacrifice, distortion, or opportunity cost.
5. Create counters and trade-offs. Never let numerical scale replace tactics, character choice, or social consequence.
6. Maintain a ceiling ledger. Do not casually introduce an ability that invalidates earlier dangers.

For game-like “systems,” define origin, interface, reward logic, failure logic, exploit surface, information limits, and narrative purpose. The system must complicate agency as well as assist it.

## Construct characters as conflict machines

For every major character define:

- public role and private need;
- concrete goal and feared loss;
- capability and blind spot;
- value they will defend and line they may cross;
- leverage over the protagonist and dependence on another character;
- characteristic decision pattern under pressure;
- arc direction: growth, corruption, revelation, steadfastness, tragedy, or cyclical relapse.

Make rivals competent and locally rational. Give allies goals that sometimes diverge. Make mentors limited, implicated, absent, or costly so they cannot solve the plot. Let antagonists alter strategy after observing the protagonist.

For romance, build attraction from attention, value conflict, vulnerability, earned trust, and consequential choice. Do not substitute possession, harassment, jealousy, or endless noncommunication for chemistry unless the narrative critically examines it.

## Outline at four scales

Use nested causality:

1. **Series:** irreversible transformation and final thematic question.
2. **Volume:** a distinct arena, objective, opponent structure, revelation, climax, and changed status quo.
3. **Arc:** desire → obstacle → plan → complications → crisis choice → consequence.
4. **Chapter:** immediate objective → friction → turn → changed information/status → forward pull.

Track open loops in a ledger with setup, reader question, planned development, payoff window, and status. Pay off enough promises to earn new ones. Do not keep every mystery open.

Use emotional waveforms, not uninterrupted escalation. Alternate pressure, partial reward, consequence, recalibration, discovery, intimacy, humor, and renewed danger.

## Draft chapters for serial reading

1. Enter on movement, decision, anomaly, confrontation, or a charged aftermath.
2. Give the viewpoint character an immediate want.
3. Change at least one state by the end: knowledge, power, relationship, danger, resource, location, commitment, or public standing.
4. Deliver concrete sensory and procedural detail selectively; dramatize the detail that affects choice.
5. Use dialogue as bargaining, testing, concealing, seducing, teaching, threatening, or reframing.
6. End with a meaningful forward pull: consequential decision, reversal, revelation, arrival, deadline, victory cost, or newly sharpened question.
7. Vary hooks. Do not end every chapter with an interrupted attack or “little did they know.”

Treat “爽点” as earned emotional resolution, not constant wish fulfillment. A satisfying cycle normally requires legible pressure, constrained agency, intelligent action, reversal or recognition, and consequences that launch the next problem.

## Control long-form continuity

Maintain these living ledgers:

- character state, location, knowledge, injuries, promises, secrets, and relationships;
- timeline and travel time;
- progression level, abilities, items, debts, and cooldowns;
- factions, offices, ranks, resources, incentives, and alliances;
- planted clues, prophecies, disguises, names, and unresolved loops;
- terminology and spelling;
- chapter purpose, payoff, and repeated scene patterns.

Before continuing a manuscript, summarize the last three chapter endings, current active goals, unresolved immediate threats, and the protagonist’s available options. Continue from the actual state, not from a generic genre beat.

## Equations and relationship diagrams

Use [Mermaid](https://mermaid.js.org/config/usage.html) when a faction, family, dependency, state, or timeline diagram materially helps planning or requested reader back matter. Keep editable Mermaid source in `.mmd` files and render reader-facing figures as SVG and short labels. Keep author-only diagrams in the continuity files; reader diagrams must respect the reader's knowledge at their placement and avoid unintended spoilers.

Use [KaTeX](https://katex.org/docs/api.html) only when the story's engineering, economics, or system mechanics actually require mathematical notation. Preserve editable TeX in `$...$` or display `$$...$$`, explain it in context, and check arithmetic and established world rules. Do not let diagrams or formulae displace dramatized scenes.

When packaging a book, render these elements before final pagination, retain source, add captions and text alternatives, and inspect each for clipping, missing symbols, and label readability at final size. Use static assets or verified semantic math for ebook targets without JavaScript support. Prefer tables for exact system statistics and plotting tools for numerical charts.

## Revise in passes

Run separate passes:

1. **Promise:** Does the story deliver its declared experience?
2. **Causality:** Does each major turn arise from choice, prior setup, or credible external pressure?
3. **Agency:** Do important characters initiate and adapt?
4. **Progression:** Are gains legible, earned, limited, and consequential?
5. **Pacing:** Do scenes change state; are reward and recovery spaced well?
6. **Character:** Are voices, motives, knowledge, and relationships consistent?
7. **Culture/world:** Are institutions functional rather than decorative?
8. **Prose:** Remove repetition, redundant explanation, stock reactions, empty intensifiers, and viewpoint drift.
9. **Continuity:** Reconcile every ledger.
10. **Serial pull:** Strengthen title, synopsis, opening, arc transitions, and chapter endings without false promises.

Diagnose repetition by function. If several scenes perform the same function—humiliation, auction, breakthrough, rescue, misunderstanding—replace at least one with a different pressure, method, emotional outcome, or permanent consequence.

## Deliver useful artifacts

Match output to the request. For a new project, prefer:

1. title options and one-line hook;
2. story contract;
3. genre/tone/audience statement;
4. protagonist, central relationship, and antagonist;
5. world and progression rules;
6. series and volume architecture;
7. opening-arc chapter map;
8. continuity ledgers;
9. sample chapter or drafting plan.

For chapter requests, output clean story text first unless the user asks for notes. For critiques, cite specific passages and prioritize a small number of high-impact repairs. Never pad an outline with interchangeable chapter summaries.

## Non-negotiable quality rules

- Create original plots, terminology, scenes, and voices.
- Avoid treating all Chinese cultures, dynasties, philosophies, religions, or naming systems as interchangeable.
- Do not confuse wuxia, xianxia/xiuzhen, and xuanhuan.
- Do not use “face-slapping,” harems, domineering romance, or nationalism as automatic defaults.
- Do not equate length with depth or cliffhangers with arbitrary withholding.
- Do not romanticize coercion, abuse, slavery, or sexual violence without narrative awareness and user consent for such content.
- Do not rely on transliterated Chinese phrases where clear target-language prose would work better.
- Preserve ambiguity where it creates depth; remove confusion where it merely hides missing logic.
