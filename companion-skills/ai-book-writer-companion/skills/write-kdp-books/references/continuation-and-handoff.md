# Continuation and design handoff

## Recover the correct book

Use the current attachment or explicitly identified project first. Otherwise retrieve the latest saved project and inspect the files. A conversation summary helps locate the work; it is not the manuscript. Where several versions exist, compare title, author, chapter sequence, ending, revision information, and stored versions rather than trusting “final” in a filename. If two materially different books remain equally plausible, ask which book after inspecting the available candidates.

Read the outline, last completed section, state record, and earlier material needed for continuity. If the actual manuscript cannot be recovered, say so and request the source; do not manufacture its missing contents. Keep the original objective active when the latest user message supplies a correction such as an author name or trim size.

## Maintain useful state outside the manuscript

Use a small `project-state.md`, or the project's existing equivalent. Record:

- canonical manuscript path or persistent file identity and revision;
- exact title, subtitle, author, volume, language, and current stage;
- completed chapters/sections and the exact resume heading;
- counts measured from the file, with scope and counting method;
- planned work still outstanding, open continuity/evidence issues, and next action;
- requested editions, trim, and deliverables;
- last delivered versions of manuscript, interior, cover, and metadata.

Preserve the approved author spelling and capitalization. Use provisional labels for missing credits until the author confirms them. Keep those credits separate from the destination and preserve approved project-specific overrides. Do not make A5 trim or an earlier book's length universal defaults.

For multilingual writing, label counts appropriately: whitespace-based counts are not reliable word counts for every script. Never report a target or rough estimate as a measured result.

## Execute continuation

For focused retrieval and checks between stages, apply [context-and-quality.md](context-and-quality.md). Keep the original brief and corrections authoritative, refresh derived indexes after source edits, and attach review results to the revision actually inspected.

1. Reconcile the state record with the actual manuscript; the saved text determines what exists.
2. Resume the next unfinished planned section without repeating the previous chapter's content.
3. Maintain terms, characters, examples, chronology, viewpoint, citation style, numbering, and deliberate cross-chapter callbacks.
4. Work through the authorized scope. If the user specified an installment, respect that boundary. Otherwise use multiple substantive units as useful checkpoints without imposing a fixed installment quota.
5. Save, reopen, and confirm the new material is present and the previous material remains intact. Update state only after successful writing.

For fiction, distinguish unresolved story questions from accidentally abandoned plot threads. For nonfiction, carry prerequisites forward without reteaching the same lesson. For instructional books, track exercise and answer IDs together.

## Determine completion from coverage

Compare the file with the latest agreed outline. Chapter headings alone do not prove complete chapters. Check substantive content, ending, appropriate front/back matter, cited sources, promised illustrations, examples, exercises and answers, and unresolved markers.

Report only one current phase, with the actual state of deliverables as needed:

| Phase | Completion evidence |
|---|---|
| Brief | Scope, reader, outline and requested outputs are defined. |
| Manuscript | The full authorized text is written and corrected; significant editorial issues are stated. |
| Design and delivery | Requested interior, cover, or edition files are version-matched and verified; printer or platform checks not performed are stated. |

Draft, editorial, interior, cover, and upload states may be kept as internal checks. Do not convert any of them into user-facing approval gates unless explicitly requested.

Do not create additional chapters merely because the user asks to continue after the plan is complete. Finish outstanding work within scope, or state completion and identify the actual next stage.

## Hand off to design

Supply the canonical revision, exact metadata, chapter/matter inventory, semantic hierarchy, tables/figures/notes and asset locations, script/font needs, citations, approved trim and editions, and unresolved issues. Keep planning comments and progress tables out of the publication.

Record the canonical source revision and approved book identity once. Keep the destination separate. Use editable chapter HTML as the default canonical master, produce individually openable page HTML with shared CSS and local assets for print, and build reflowable editions from the semantic manuscript.

For print, record the final interior PDF, immutable revision or hash, physical page count, trim, bleed, binding, paper/caliper, and printer template as applicable. Derive folios, TOC, and index locators from the exported pagination. Mark a wrap stale and revalidate it when the interior revision or geometry inputs change. Check the delivered PDF for dimensions, fonts, rendering, reading order, links, image quality, and content preservation as appropriate. Match the exact credits across cover, interior, and metadata. Give the user one concise verification summary, including any checks not possible. Keep editable files and print PDF distinct from any preview or reflowable ebook.
