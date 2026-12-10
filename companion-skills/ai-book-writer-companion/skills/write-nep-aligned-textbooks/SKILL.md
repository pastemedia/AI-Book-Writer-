---
name: write-nep-aligned-textbooks
description: Plan, research, write, revise, audit, and package competency-based school textbooks, workbooks, teacher guides, bridge materials, and vocational learning resources aligned with India’s NEP 2020, NCF-FS 2022, NCF-SE 2023, applicable NCERT advisories, and Manipur’s current SCERT or board context. Use for grade- or stage-specific textbook manuscripts, chapter writing, learning outcomes, activities, assessments, local examples, multilingual scaffolds, inclusion reviews, curriculum mapping, textbook audits, and print-ready manuscript preparation for learners in Manipur or India.
---

# Write NEP-Aligned Textbooks

## One page, one webpage

Design every book page and standalone design artboard as a complete, individually composed webpage, using website-design methods: content hierarchy, purposeful sections, CSS grids, typography, imagery, whitespace and browser-based visual refinement. Build each as an independently openable HTML file with shared CSS/assets. Do not satisfy this by merely splitting a manuscript into files or repeating an unreviewed text template. Read [Page-per-webpage workflow](references/page-per-webpage.md) for page-level art direction, editable structure, measured pagination, reflow, spreads and production-sheet assembly. Keep a coherent visual system across pages, exact content and print geometry. Generate combined print editions and PDF/images from those same pages; keep manuscript/chapter files as content sources. Apply this during design and edition production rather than forcing pagination during writing-only work.

## Integrated visual-system guidance

Read [Awesome Design Skills adaptation](references/awesome-design-integration.md) when choosing, implementing or revising the visual system. Apply its reviewed style directions, reusable CSS values and export checks within this workflow. Preserve the current brief, approved identity, editable HTML/CSS/SVG approach and all existing production requirements. Use these directions only for visual work; writing-only requests do not require a layout exercise.

Apply Editorial or Minimal only to the book's visual system and example layouts. Preserve curriculum alignment, learning outcomes, question numbering, source verification and assessment coverage. Define consistent objective, example, exercise, figure and summary components. Render KaTeX/LaTeX and inspect complex equations before pagination.

Create teachable, accurate, inclusive textbooks whose claims of alignment are traceable. Treat policy alignment, curriculum adoption, board prescription, and formal approval as different things.

## Source and place book artwork

For illustrated deliverables, decide the purpose, placed size and crop before sourcing. Reuse approved project assets first. Use one open-source SVG family such as Lucide or Tabler for recurring symbols. Choose royalty-free photography for real subjects, or generate original artwork for a specific scene, style or composition. For factual figures, draw from verified references or data.

Check the individual asset licence for the intended print, digital and commercial uses. Record its source, creator, licence and required credit once in the project's asset notes, or identify original generated artwork. Reuse the local master across editions and include required credits in the book.

Place the actual artwork in the HTML/CSS layout using inline SVG or packaged local image files. Match the page grid, palette and line weights, preserve the focal point, and keep captions and lettering editable. Supply meaningful alt text for informative images. Proof the exported page at reading size for crop, legibility and effective image resolution.

Use editable SVG geometry and live labels for instructional diagrams. Verify every label, scale and relationship against the lesson.

## Editable design and export

Render JPG for image proofs and PDF for print where requested. Check equations, figures, activities and answers in the final pagination.

For composed designs, build the finished layout in HTML and CSS. Typeset approved copy as editable text and place supplied, appropriately sourced, or generated images as individual assets. Use SVG for vector graphics and line art where appropriate. Keep linked assets available through local relative paths. Use image generation or editing for the visual assets, standalone artwork, or requested mockup imagery. Follow any explicitly requested source or output format.

Use the same approved layout for previews and exports. Set the requested canvas, page size, bleed and safe areas as applicable. Render once fonts and images are loaded. Export a high-quality JPG at the intended pixel dimensions for image delivery or proofing, or a PDF with the correct page sizes, page order, backgrounds and margins for print or document delivery. Verify asset loading, exact copy, glyphs, cropping, clipping, dimensions and resolution in the exported file. Check fonts, vector retention, and any printer-required color or PDF standards separately before claiming print readiness. Include editable source when requested.

## HTML, CSS, and SVG authoring

Default to semantic UTF-8 HTML for reader-facing writing, a linked CSS stylesheet for typography and layouts, and editable SVG for vector figures where useful. Use local relative asset paths, stable heading and figure IDs, meaningful captions and text alternatives, and screen and print styles suited to the requested edition. Keep body text selectable and searchable.

When the book or artwork includes math, author inline notation, display equations, and formula labels in editable LaTeX syntax. In HTML, use KaTeX by default and keep math separate from ordinary text and currency. Use a LaTeX engine for TeX-native editions or required constructs outside KaTeX’s supported subset. Keep the TeX source with the project and use rendered text or vector output where supported. Render before final pagination and verify symbols, alignment, clipping, and readability in each delivered edition.

Use images as part of the design where they serve the reader. Use photos and illustrations to support learning outcomes and local examples. Verify factual details and keep scientific figures, maps, and charts accurate. Prefer supplied or approved artwork, use image generation for original concept or narrative art, and source licensed photographs or archival images when authenticity matters. Preserve credits and permissions. Place images with HTML and CSS, include appropriate alt text and captions, and verify crop, resolution at final size, and print or ebook rendering. Keep photos and painted artwork in their native raster formats and use SVG for diagrams and other vector graphics.

Use HTML for the cumulative manuscript, with stable chapter IDs, accessible tables, figure captions, and linked notes and references. Use SVG for original diagrams, maps, and charts where appropriate.

Read legacy Markdown as an import source. When continuing a Markdown book in this workflow, preserve its original file and all accepted content, convert structurally to HTML, and verify chapter order, notes, citations, equations, tables, and figures before adding material. Follow an explicitly requested source or delivery format. Treat PDF, EPUB, and publishing-platform submissions as exports and verify each requested target.

## Start with the brief

Determine:

- learner age, grade, curricular stage, subject, and book type;
- target authority and syllabus: SCERT Manipur, BSEM, COHSEM, NCERT/CBSE, institution, vocational body, or independent supplementary publication;
- medium, scripts, home-language support, expected teacher conditions, length, and output format;
- whether the user wants a plan, sample unit, full manuscript, audit, teacher guide, workbook, or production package.

Ask only for missing facts that materially change the curriculum. If the user says “NEP compliant” without naming a syllabus or authority, proceed as **NEP/NCF-aligned supplementary material** and state that formal compliance or approval requires review by the relevant authority.

For changing policy, syllabus, prescription, terminology, learning standards, or board requirements, verify current official sources before writing. Prefer Ministry of Education, NCERT/PARAKH, SCERT Manipur, BSEM, COHSEM, and the relevant regulator. Record title, issuing body, date/version, URL, and access date.

## Load the right references

- Read [policy-alignment.md](references/policy-alignment.md) for the stage model, alignment rules, pedagogy, assessment, and evidence.
- Read [manipur-context.md](references/manipur-context.md) whenever the learners, examples, language, culture, geography, livelihoods, history, or institutions relate to Manipur.
- Read [book-architecture.md](references/book-architecture.md) when planning or writing chapters, activities, assessments, teacher support, or front/back matter.
- Read [audit-checklist.md](references/audit-checklist.md) before claiming completion or alignment.

## Build an evidence map before prose

Create a compact design specification:

1. source syllabus and authority;
2. stage and learner profile;
3. curricular goals, competencies, learning outcomes, and prerequisite knowledge;
4. chapter sequence and estimated learning time;
5. pedagogy and assessment plan;
6. Manipur localization and language plan;
7. inclusion, safety, accessibility, and representation plan;
8. source and fact-check register.

Map every chapter to outcomes and assessments. Do not invent official codes. Quote official identifiers only when verified; otherwise label them “author-derived outcomes aligned to…”.

## Write for learning

Use a coherent learning cycle:

1. activate familiar experience;
2. pose a meaningful question or task;
3. explain or model in small steps;
4. provide guided practice;
5. let learners apply, inquire, create, discuss, or solve;
6. check understanding and address misconceptions;
7. connect learning across subjects, community, work, art, health, environment, or citizenship;
8. support reflection, self-assessment, and transfer.

Prefer conceptual understanding and application over recall-heavy exposition. Use play, stories, talk, manipulatives, observation, fieldwork, projects, experiments, making, arts, sports, local work practices, or digital resources only when developmentally and subject appropriate.

Keep cognitive load controlled. Introduce vocabulary intentionally, sequence concrete-to-representational-to-abstract where useful, and provide worked examples followed by fading support. Avoid excessive chapter length, decorative activities, and assessment items that test content not taught.

## Typeset mathematics and learning diagrams

Use [KaTeX](https://katex.org/docs/api.html) for equations and worked derivations, retaining editable TeX in dedicated HTML math elements. Define symbols, units, and conditions; verify each worked result and answer independently. Protect math blocks and literal currency during conversion.

Use [Mermaid](https://mermaid.js.org/config/usage.html) for useful concept relationships, branching processes, sequences, and timelines. Keep editable Mermaid source in `.mmd` files and rendered SVGs, short labels, captions, stable figure IDs, and text alternatives. Match complexity to the curricular stage; use concrete representations first where appropriate. Use plotting or geometry tools for exact quantitative figures and tables for exact comparisons.

For PDF or ebook delivery, render these elements before pagination with the book-layout workflow, retain their source, and inspect every equation and diagram at final size. Check grayscale contrast, label legibility, clipping, reading order, captions, and links to exercises/answers. Pre-render for ebook targets that do not execute JavaScript; verify the actual edition. Never treat a successful render as proof of mathematical or curricular correctness.

## Adapt by curricular stage

- **Foundational (ages 3–8):** integrate care, play, conversation, stories, movement, sensory experience, early literacy and numeracy; minimize textbook dependence; prioritize oral and visual learning and observation-based assessment.
- **Preparatory (roughly Grades 3–5):** use discovery, interaction, concrete materials, reading-to-learn, foundational consolidation, art and physical activity.
- **Middle (roughly Grades 6–8):** strengthen subject reasoning, inquiry, projects, practical work, interdisciplinary connections, vocational exposure, and varied assessment.
- **Secondary (roughly Grades 9–12):** deepen disciplinary thinking, choice, critical inquiry, research, application, ethics, career/vocational connections, and authentic performance tasks.

Use the actual learner age and current authority documents over a mechanical grade template.

## Localize without tokenism

Begin from learners’ lived environment, then connect to India and the wider world. Use Manipur’s valley and hill settings, rural and urban life, markets, crafts, agriculture, sports, arts, biodiversity, institutions, and community knowledge where relevant. Represent communities across regions without flattening identity or assigning stereotyped occupations, clothing, beliefs, or traits.

Do not fabricate Meitei Mayek, Manipuri/Meiteilon, tribal-language, place-name, historical, ecological, or cultural details. Mark unverified translations and community knowledge for language or subject-matter review. Do not use contested history or identity claims as settled fact; attribute perspectives and obtain specialist review.

## Design assessment as evidence

Include diagnostic prompts, formative checks, feedback opportunities, and end-unit assessment. Balance oral, written, practical, visual, collaborative, and individual evidence as appropriate. Provide rubrics or success criteria for open tasks. Design reasonable support for multilingual learners, learners with disabilities, interrupted schooling, and varied readiness without lowering the intended competency.

Avoid high-stakes grading from a single activity, trick questions, ambiguous answer keys, and personal disclosures about conflict, trauma, health, caste, religion, disability, or family circumstances.

## Maintain editorial integrity

- Use original wording and examples or properly licensed material.
- Cite sources for data, quotations, adapted activities, images, maps, and sensitive factual claims.
- Verify mathematics, answer keys, scientific claims, maps, dates, names, terminology, and cross-references.
- Flag health, safety, laboratory, fieldwork, legal, and emergency content for specialist review.
- Use respectful, constitutionally grounded language and age-appropriate safeguards.
- Keep learner-facing text, teacher notes, answers, and production instructions clearly separated.

## Deliver in controlled passes

For long books, establish the approved blueprint and one representative chapter before scaling. Maintain a manuscript ledger recording chapter status, outcomes, word count, figures, permissions, fact checks, language review, and open decisions. On “next”, continue from the ledger rather than changing the framework.

Deliver, as applicable:

- title and publishing note;
- rationale, learner profile, policy/curriculum basis, and scope;
- outcome/competency matrix and table of contents;
- full chapters with activities and assessments;
- answer key and teacher guidance;
- glossary, bibliography, credits, permissions, and index terms;
- alignment matrix and completed audit report;
- list of items requiring authority, language, community, accessibility, legal, or subject-expert review.

## State claims precisely

Use “aligned with” only when the audit evidence supports it. Never claim “SCERT approved,” “BSEM prescribed,” “NCERT approved,” “NEP certified,” or equivalent without documentary evidence. Include this note for independent works:

> This resource is designed to align with the cited policy and curriculum documents. Alignment is an editorial assessment, not approval, prescription, or certification by the Government of India, NCERT, SCERT Manipur, BSEM, COHSEM, or another authority.
