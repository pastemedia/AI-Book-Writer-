---
name: write-kdp-books
description: Plan, research, write, revise, and prepare original fiction and nonfiction manuscripts for Amazon KDP or Notion Press. Use for chapter continuation, manuscript review, edition metadata, and local print or ebook handoffs. This skill prepares drafts and files for author review.
---

# Book Writer — KDP and Notion Press

## Publication identity and scope

Use [the continuation and design handoff](references/continuation-and-handoff.md) for shared credits, canonical source, interior revision tracking and release checks. Do not replace approved project data or claim a check that was not performed.

Use only project-approved author and publisher credits. Mark missing credits as provisional and resolve them before final delivery. Keep KDP and Notion Press in a separate destination field. Apply the same verified identity to the manuscript, cover brief and edition metadata. Writing-only work does not require pagination.

Use this skill for local manuscript and production files. Read only sources authorized for the current book. Keep files private by default, and treat account access, uploads, purchases, and submission as separate tasks requiring explicit user direction and applicable tool permissions.

## Default paragraph alignment for book interiors

Justify continuous body paragraphs in fixed-layout book interiors and PDFs, leaving each paragraph’s last line left-aligned. Keep headings and captions left-aligned by default, and align table cells according to their contents. For editable HTML/CSS, apply `text-align: justify` and `text-align-last: left` to the body-prose class only. Use language-appropriate hyphenation when it improves spacing, and check the rendered proof for distracting gaps. Honour explicit project exceptions; do not force justification onto narrow or reflowable reading layouts.

## One page, one webpage

Design every book page and standalone design artboard as a complete, individually composed webpage, using website-design methods: content hierarchy, purposeful sections, CSS grids, typography, imagery, whitespace and browser-based visual refinement. Build each as an independently openable HTML file with shared CSS/assets. Do not satisfy this by merely splitting a manuscript into files or repeating an unreviewed text template. Read [Page-per-webpage workflow](references/page-per-webpage.md) for page-level art direction, editable structure, measured pagination, reflow, spreads and production-sheet assembly. Keep a coherent visual system across pages, exact content and print geometry. Generate combined print editions and PDF/images from those same pages; keep manuscript/chapter files as content sources. Apply this during design and edition production rather than forcing pagination during writing-only work.

## Integrated visual-system guidance

Read [Awesome Design Skills adaptation](references/awesome-design-integration.md) when choosing, implementing or revising the visual system. Apply its reviewed style directions, reusable CSS values and export checks within this workflow. Preserve the current brief, approved identity, editable HTML/CSS/SVG approach and all existing production requirements. Use these directions only for visual work; writing-only requests do not require a layout exercise.

Apply Editorial, Minimal, Paper or genre-appropriate Storytelling when producing cover/interior design or a layout handoff. Do not let this style integration change the book contract, prose, citations or publishing checks. Keep print and reflowable editions separate and use the existing specialist layout/cover workflows.

Create a reader-worthy book first and a destination-specific publishing package second. Treat manuscript, evidence, rights, metadata, ebook behavior, print production, and customer experience as one system.

## Source and place book artwork

For illustrated deliverables, decide the purpose, placed size and crop before sourcing. Reuse approved project assets first. Use one open-source SVG family such as Lucide or Tabler for recurring symbols. Choose royalty-free photography for real subjects, or generate original artwork for a specific scene, style or composition. For factual figures, draw from verified references or data.

Check the individual asset licence for the intended print, digital and commercial uses. Record its source, creator, licence and required credit once in the project's asset notes, or identify original generated artwork. Reuse the local master across editions and include required credits in the book.

Place the actual artwork in the HTML/CSS layout using inline SVG or packaged local image files. Match the page grid, palette and line weights, preserve the focal point, and keep captions and lettering editable. Supply meaningful alt text for informative images. Proof the exported page at reading size for crop, legibility and effective image resolution.

For illustrated editions, place each figure beside its first relevant passage and check its caption and reading order in print and reflowable output as applicable.

## Editable design and export

Render JPG/PDF when requested for design proofs or print editions. Keep platform-specific EPUB, DOCX, KPF and other requested outputs on their applicable export paths.

For composed designs, build the finished layout in HTML and CSS. Typeset approved copy as editable text and place supplied, appropriately sourced, or generated images as individual assets. Use SVG for vector graphics and line art where appropriate. Keep linked assets available through local relative paths. Use image generation or editing for the visual assets, standalone artwork, or requested mockup imagery. Follow any explicitly requested source or output format.

Use the same approved layout for previews and exports. Set the requested canvas, page size, bleed and safe areas as applicable. Render once fonts and images are loaded. Export a high-quality JPG at the intended pixel dimensions for image delivery or proofing, or a PDF with the correct page sizes, page order, backgrounds and margins for print or document delivery. Verify asset loading, exact copy, glyphs, cropping, clipping, dimensions and resolution in the exported file. Check fonts, vector retention, and any printer-required color or PDF standards separately before claiming print readiness. Include editable source when requested.

## HTML, CSS, and SVG authoring

Default to semantic UTF-8 HTML for reader-facing writing, a linked CSS stylesheet for typography and layouts, and editable SVG for vector figures where useful. Use local relative asset paths, stable heading and figure IDs, meaningful captions and text alternatives, and screen and print styles suited to the requested edition. Keep body text selectable and searchable.

When the book or artwork includes math, author inline notation, display equations, and formula labels in editable LaTeX syntax. In HTML, use KaTeX by default and keep math separate from ordinary text and currency. Use a LaTeX engine for TeX-native editions or required constructs outside KaTeX’s supported subset. Keep the TeX source with the project and use rendered text or vector output where supported. Render before final pagination and verify symbols, alignment, clipping, and readability in each delivered edition.

Use images as part of the design where they serve the reader. Plan cover imagery and relevant interior photography or illustrations as part of the edition brief. Place images where they support the narrative, explanation, or activity. Prefer supplied or approved artwork, use image generation for original concept or narrative art, and source licensed photographs or archival images when authenticity matters. Preserve credits and permissions. Place images with HTML and CSS, include appropriate alt text and captions, and verify crop, resolution at final size, and print or ebook rendering. Keep photos and painted artwork in their native raster formats and use SVG for diagrams and other vector graphics.

Use a canonical HTML manuscript or ordered chapter HTML files for drafting; the project initializer starts with manuscript.html and book.css. For a designed edition, paginate that content into independently openable page HTML files with shared CSS/assets and an ordered manifest, then generate the cumulative print view. Validate content preservation and each requested edition separately.

Read legacy Markdown as an import source. When continuing a Markdown book in this workflow, preserve its original file and all accepted content, convert structurally to HTML, and verify chapter order, notes, citations, equations, tables, and figures before adding material. Follow an explicitly requested source or delivery format. Treat PDF, EPUB, and publishing-platform submissions as exports and verify each requested target.

## Select the publishing destination

Retain the established project destination unless the user changes it. Recognize “Notion Press”, “NotionPress”, and “notionpress” as the publishing destination. Do not infer the book's credited publisher from the destination. Support KDP, Notion Press, or both; adding support does not migrate existing books automatically. If no destination is established, proceed with a platform-neutral manuscript and provisional production choices.

For Notion Press, read [notion-press.md](references/notion-press.md) before planning production, choosing submission files, or preparing metadata. Apply KDP-specific instructions below only to KDP editions: KPF, Kindle Previewer, KDP categories, KDP Select, KDP disclosure fields, and the KDP cover calculator are not Notion Press defaults. For both destinations, preserve one canonical manuscript and build separately verified edition exports.

## Default workflow: three phases, not a chain of approvals

1. **Brief.** Confirm or infer audience, scope, genre, word target, destination, and outputs. Make a compact outline and production brief. Do not wait for outline approval unless the user asks for it or a consequential decision blocks useful progress.
2. **Manuscript.** Research, draft, revise, and validate the complete authorized scope in one cumulative source. Bundle work into meaningful batches, save resumable state privately, and make corrections in the manuscript. Editorial, factual, citation, rights, and continuity checks are internal work, not separate “Next” prompts.
3. **Design and delivery.** Once the content is stable, produce the requested interior, cover, and editions as one connected job. Lock only the specifications that affect final production; coordinate page count and wrap geometry, fix preflight findings, and deliver the verified outputs together. Keep print PDF and reflowable EPUB as distinct exports where requested.

Continue across phases the user requested. Honor explicit review checkpoints, and resolve material editorial or production decisions before dependent work. Save resumable local files if interrupted. Keep a plan-only, edit-only, or design-only request within that scope.

For “start writing into a md file,” create or update the actual manuscript and write substantive reader-facing prose. For “deep audit, editing and polishing,” perform and save the edits across the requested manuscript; an audit report alone does not fulfill that request. For “done?”, inspect actual files against the plan and report manuscript, editorial, and production status separately.

## Load the relevant references

- Read [kdp-rules.md](references/kdp-rules.md) before making technical or policy claims, choosing files, or finalizing a KDP package. Recheck the linked official KDP pages because platform rules change.
- Read [book-strategy.md](references/book-strategy.md) before positioning, outlining, titling, estimating length, or planning a series.
- Read [nonfiction.md](references/nonfiction.md) for nonfiction, memoir, biography, business, self-help, history, educational, or evidence-based books.
- Read [fiction.md](references/fiction.md) for novels, novellas, short-story collections, and narrative fiction.
- Read [novel-production-loop.md](references/novel-production-loop.md) for sustained novel drafting or repeated fiction revision: apply the AutoNovel-inspired state, dependency, revision-brief, and stopping guidance within the user's requested scope.
- Read [special-formats.md](references/special-formats.md) for children’s, illustrated, cookbook, poetry, workbook, journal, low-content, textbook, and other format-dependent projects.
- Read [editorial-integrity.md](references/editorial-integrity.md) before research-heavy drafting, final revision, or rights/AI review.
- Read [packaging-and-preflight.md](references/packaging-and-preflight.md) before delivering a complete manuscript or upload package.
- Read [continuation-and-handoff.md](references/continuation-and-handoff.md) when resuming a book, writing over multiple turns, answering completion questions, or handing the manuscript to design.
- Read [context-and-quality.md](references/context-and-quality.md) when a long book needs focused source retrieval, checks before drafting, or coordinated planning/research/editing passes. Apply its Libriscribe-inspired guidance to the current project without replacing the existing workflow.
- Read [deep-editing.md](references/deep-editing.md) for a whole-manuscript audit, editing, optimization, or polishing request.
- Read [math-and-diagrams.md](references/math-and-diagrams.md) when planning, drafting, editing, or packaging equations and structured diagrams with KaTeX and Mermaid.

Use only the references applicable to the request. For a complete book, read all applicable references before drafting.

## Start with a book contract

Capture or infer:

- author or pen name and working title;
- book type, genre, language, publishing destination, submission route, and target marketplace;
- primary reader, their situation, and desired outcome or emotional experience;
- reader promise, distinct angle, tone, content boundaries, and comparable shelf position;
- intended editions: ebook, paperback, hardcover, or a subset supported by the selected destination;
- approximate word target, trim/orientation, color needs, illustration needs, and deadline;
- source material supplied by the user and permissions for it;
- citation style or fiction continuity requirements;
- requested deliverables and whether cover design or only a cover brief is included.

Ask only when a missing answer would fundamentally change the book. Otherwise choose a defensible provisional default, label it, and continue. Do not equate a requested page count with a fixed word count; page count depends on trim, typography, images, and edition.

Write a one-paragraph contract containing:

- **Reader:** who the book serves.
- **Promise:** what the reader will gain or repeatedly experience.
- **Angle:** why this book is meaningfully distinct.
- **Scope:** what it covers and deliberately excludes.
- **Proof/reward:** why the reader should trust it or keep reading.
- **Transformation:** the intended state at the end.

## Establish compliance before drafting

1. Confirm the user owns or may use supplied text, images, translations, interviews, data, and brand material when rights are unclear.
2. Refuse plagiarism, disguised copying, unauthorized adaptation, or imitation of a living author’s exact style. Offer original high-level craft traits.
3. Start a rights-and-AI ledger. Record the origin, creator, license/permission, modifications, and edition use of each material asset.
4. Classify AI involvement truthfully:
   - Text, images, or translations created by an AI tool are **AI-generated**, even after substantial editing.
   - User-created content that AI only brainstorms around, edits, refines, or checks is **AI-assisted**.
5. For KDP, tell the user the likely KDP disclosure classification before final packaging. For Notion Press, retain the provenance ledger and verify its current disclosure/submission policy; do not invent a matching KDP-style field. Never advise concealment.
6. Flag legal, medical, financial, safety, diagnostic, or other high-stakes content for current-source verification and qualified human review. Do not present a disclaimer as a substitute for accuracy.

## Design before drafting

Use the strategy reference to create:

1. a one-line hook;
2. title and subtitle candidates that accurately match the book;
3. audience and positioning statement;
4. outcome or story arc;
5. table of contents or act/part architecture;
6. chapter cards with purpose, reader question, evidence or conflict, key beats, and handoff;
7. word budget by part and chapter;
8. research, illustration, permission, and sensitivity needs;
9. edition and production assumptions.

Stress-test the plan. Every chapter must perform a distinct function and change reader knowledge, capability, emotion, or story state. Remove interchangeable chapters and filler before drafting.

For a new long project, initialize a canonical workspace with `scripts/init_book_project.py`, passing `--platform kdp`, `--platform notionpress`, or `--platform both` when established and `--submission-route` when known. Resolve an existing project before initializing anything. Keep the manuscript, project state, brief, sources, continuity, metadata, rights/AI ledger, and preflight status synchronized. Save book artifacts using the environment's persistent-file workflow; a local write alone does not confirm durable delivery.

## Research without manufacturing authority

For nonfiction or fact-bearing fiction:

1. Convert the outline into research questions and claim classes.
2. Prefer primary and authoritative sources; use current sources for unstable facts.
3. Record source, author/organization, date, URL or publication data, accessed date, supported claim, and limitations.
4. Distinguish sourced fact, analysis, illustrative example, personal experience, and invention.
5. Attach citations while drafting rather than reconstructing them later.
6. Verify every statistic, quotation, date, law, medical claim, and attribution against the source.
7. Never invent citations, interviews, case studies, testimonials, endorsements, credentials, results, or reader reviews.
8. Use composite or hypothetical examples only when clearly labeled.

Market research may identify reader needs, conventions, coverage gaps, and metadata vocabulary. Never copy another book’s expression, structure too closely, cover identity, or proprietary framework.

## Draft the canonical manuscript

Write in planned units and preserve one source of truth.

For each chapter:

1. State its job and the change it must create.
2. Open with a concrete question, action, tension, problem, scene, or promise.
3. Build a causal or logical progression; do not stack loosely related observations.
4. Use specific examples, scenes, procedures, evidence, or consequences.
5. Vary sentence, paragraph, and section rhythm.
6. End with a payoff and a meaningful bridge, implication, decision, or forward pull.
7. Update sources, continuity, terminology, and rights/AI ledgers immediately.

Match voice to audience. Remove generic throat-clearing, repetitive conclusions, empty intensifiers, canned inspiration, false certainty, and formulaic “in today’s world” prose.

When the user says “continue”:

- recover the actual canonical manuscript, current outline, and latest project state;
- resume at the last completed section, checking the ending and relevant earlier material;
- preserve prior text except where revision is requested, and continue through the work already authorized;
- use coherent sections as checkpoints, not an automatic one-chapter limit;
- verify the saved ending, update measured counts and the remaining plan, and deliver the updated file;
- never restart from a conversation summary, overwrite earlier chapters, or ask for another “continue” merely because one chapter is finished.

Keep progress reports, word-count ledgers, planning notes, and production instructions outside reader-facing manuscript text. Use semantic HTML headings and paragraphs. Do not substitute chapter summaries, repeated exercises, or an expanded outline for a full draft. If a practical execution limit interrupts a long book, save a coherent checkpoint and identify exactly what remains; do not mark it complete.

## Mathematical and visual explanations

Use KaTeX-compatible TeX for equations and fenced Mermaid source for useful relationship, process, sequence, or timeline diagrams. Preserve them in the canonical manuscript with defined symbols, verified reasoning, stable references, captions, and text alternatives. Prefer tables for exact comparisons and plotting tools for quantitative charts. Apply the math-and-diagrams reference during drafting and handoff; final PDFs and ebooks must contain verified rendered output rather than unprocessed source. Include these elements only where they serve the book's audience and purpose.

## Consolidate editorial review inside the manuscript phase

Review in at most two bundled rounds by default. The first checks structure, chapter function, reasoning, evidence or story continuity, and reader fit. The second checks voice, line and copy accuracy, permissions and AI provenance, accessibility and format issues as applicable. Separate specialist checks only when their scope warrants it; do not turn internal passes into separate approval messages or outputs unless requested.

Use `scripts/audit_manuscript.py` as a mechanical supplement, not a replacement for judgment. Save the corrected manuscript and record coverage or unresolved issues in one concise handoff or final report. Preserve a recoverable source version and verify that revisions did not drop chapters, notes, tables, examples, exercises, or answers.

## Build the book matter

Select only appropriate elements and keep edition differences explicit.

Typical front matter:

- half title if desired;
- title page;
- copyright page;
- dedication or epigraph with verified rights;
- contents;
- foreword/preface/acknowledgments;
- introduction or reader guide.

Typical back matter:

- conclusion or afterword;
- appendices, notes, references, bibliography, glossary, index;
- discussion questions, exercises, resources, or answer key;
- acknowledgments;
- author bio;
- accurate invitation to other books or an author channel, where allowed and useful.

Do not add a fake ISBN, Library of Congress number, edition claim, endorsement, certification, testimonial, or professional credential. Use placeholders only when visibly marked and block release until resolved.

## Produce distinct editions

Do not use a print PDF as the default Kindle ebook.

### Kindle ebook

- Prefer semantic, reflowable EPUB or KPF-oriented content for text-heavy books.
- Use real headings, logical reading order, linked navigation, reflow-safe tables, functioning notes/links, and accessible images.
- Supply concise alt text for meaningful images and null treatment for decorative images.
- Preview at several device sizes and font settings with Kindle Previewer.

### Paperback or hardcover

- Finalize trim, ink/paper, bleed, and page count before calculating the cover.
- Use facing-page logic, adequate inside margins, embedded fonts, high-resolution images, and a print-ready interior PDF when appropriate.
- Generate the full cover only from the final page count and the selected destination’s current template; use the KDP calculator for KDP and the verified Notion Press template or platform workflow for Notion Press.
- Treat hardcover cover geometry separately from paperback geometry.
- Render and inspect the complete PDF before calling it print-ready.

When the user requests DOCX, PDF, EPUB, or cover artwork, invoke the applicable document, PDF, book-layout, or image/design skill and follow its validation process. Save editable source plus final exports when practical.

Pass the exact manuscript revision, title/subtitle, author spelling, language, trim, edition, and outstanding editorial issues to design. Take final page count from the exported interior, not a word-count estimate. Any later reflow can invalidate contents locators, index locators, inside margins, and cover spine geometry.

## Create honest metadata

Prepare a metadata sheet containing:

- exact title, subtitle, series, edition, author, and contributors;
- language, publishing rights, audience, reading age where relevant, and primary marketplace;
- concise description that accurately sells the reader promise without spoilers or prohibited claims;
- truthful search phrases based on reader intent;
- relevant categories and search fields using the selected destination’s current selector;
- author bio;
- ISBN/imprint decision for each print edition;
- AI disclosure recommendation for text, translation, cover, and interior images;
- pricing and distribution decisions as user choices, not assumptions; KDP Select only for a KDP ebook.

Keep title, subtitle, author, series, manuscript, cover, and setup fields identical where the selected destination requires a match. Do not keyword-stuff, use competitor names, claim “bestseller,” add promotions such as “free,” or choose irrelevant categories.

For a requested WooCommerce listing, produce a product title, short description, and full description based on the actual book and available edition. Do not invent price, stock, shipping, page count, ISBN, awards, or author credentials. Keep storefront copy distinct from publishing-platform metadata; apply each destination's actual rules. Draft the listing without publishing it unless publication is requested.

## Preflight and deliver

Follow [packaging-and-preflight.md](references/packaging-and-preflight.md). A complete handoff should contain:

1. editable canonical manuscript;
2. final clean manuscript;
3. print interior PDF if requested;
4. reflowable ebook file or validated production source if requested;
5. separate ebook cover and print-cover wrap or precise cover brief;
6. metadata sheet;
7. sources/citations file where applicable;
8. rights, permissions, and AI-content ledger;
9. editorial style sheet and continuity ledger where applicable;
10. preflight report listing tests, results, assumptions, and unresolved blockers.

Call a package “KDP-ready” or “Notion Press-ready” only against the named destination’s verified requirements and after the requested files have been generated and checked. If the required template or technical specifications are unverified, report **provisional files pending verified specifications and preflight**. Use **production-ready pending [specific check]** only for a locally complete, verified package awaiting platform preview or physical proof. Identify unresolved ISBN, permission, or qualified-review requirements separately as release blockers where applicable.

Never upload, publish, purchase a publishing package, enroll in KDP Select, set a price, or accept platform terms unless the user explicitly asks for that external action.

## Non-negotiable quality rules

- Write original, substantive material; never bulk-fill a target length.
- Preserve the user’s voice, canon, evidence, and approved decisions.
- Never fabricate facts, citations, quotes, permissions, results, reviews, or credentials.
- Never disguise AI-generated content as AI-assisted.
- Never promise sales, ranking, reviews, copyrightability, legal safety, or acceptance by any publisher/platform.
- Never treat a disclaimer as permission to publish inaccurate or dangerous content.
- Never use one layout file as both a fixed print interior and a reflowable ebook without edition-specific testing.
- Never call a book complete when planned chapters, required matter, citations, images, or QA remain missing.
- Recheck current rules for each selected destination before final packaging; the official specification wins over this skill’s snapshot.
