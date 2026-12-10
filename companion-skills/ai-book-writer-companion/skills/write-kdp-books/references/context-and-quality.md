# Context and quality across book stages

Use for long or research-heavy books where information must survive several writing and production stages. This guidance adapts selected ideas from [Libriscribe](https://github.com/guerra2fernando/libriscribe) into the existing workflow. It is not an installation of that application. Treat specialist roles as focused passes by the available assistant; use separate agents only when delegation is authorized for the current task.

## Preserve the original brief through each stage

Retain the user's source description and explicit corrections separately from generated summaries, outlines, and promotional copy. Carry the relevant audience, language, tone, research question, reader takeaways, and scope into each task. A convenient summary must not replace or silently narrow the brief. Build a compact style profile from approved or original sample passages; describe transferable traits without copying an author's distinctive expression. Reuse a valid approved profile when resuming. These ideas follow Libriscribe's [project knowledge model](https://github.com/guerra2fernando/libriscribe/blob/main/src/libriscribe/knowledge_base.py).

For each pass, specify its input revision, permitted change, output, and completion evidence:

| Pass | Required evidence |
|---|---|
| Plan | Chapter purposes cover the brief and intended ending or outcome |
| Research | Important claims map to sources actually inspected, with uncertainty retained |
| Draft | Substantive text fulfills the chapter purpose and respects established facts |
| Review/edit | Located findings lead to verified corrections without losing effective material |
| Assemble | The accepted text and assets appear in the intended order and edition |

Skip irrelevant passes. Do not force character/world creation onto nonfiction or invent research results to fill a schema.

## Retrieve focused, current evidence

Start with `rg` or the project's existing search facility. Retrieve passages by exact entity, chapter, concept, or source ID, including surrounding context and provenance. Resolve aliases explicitly; a partial name match or co-occurrence does not prove identity or a relationship.

If the project has an index, associate its entries with source revision/checksum and refresh after edits, deletions, or chapter merges. Open the authoritative passage before using a retrieved assertion. A search miss is not evidence of absence; broaden to the relevant section. Keep summaries useful for navigation without substituting them for full-text editorial coverage. Libriscribe's [index manager](https://github.com/guerra2fernando/libriscribe/blob/main/src/libriscribe/retrieval/index_manager.py) illustrates revision-aware retrieval; ordinary file search remains sufficient for smaller projects.

## Check facts before writing

For fiction, check the planned scene against established character condition, location state, possessions, knowledge, and world rules. Use a compact record containing entity, assertion, source scene, story time, confidence, and any later change. Verify extracted facts against prose before accepting them as canon; retain contradictions for resolution rather than allowing the latest extraction to win automatically.

Distinguish a definite contradiction from a question needing context. A death does not forbid an earlier flashback; an injured character may act with a supported limitation. Check story time and viewpoint, not just chapter order. This adapts Libriscribe's [scene invariant checks](https://github.com/guerra2fernando/libriscribe/blob/main/src/libriscribe/narrative/invariant_checker.py) with explicit handling for narrative exceptions.

For nonfiction, use equivalent checks for source support, definitions, units, dates, and prerequisites. Separate real-world evidence from illustrative examples. A model-generated claim record is not a verified citation.

## Separate local quality from book-wide progression

Inspect prose for avoidable repetition, appropriate scene/summary balance, character voice where applicable, sentence rhythm, and section purpose. Record the actual passage, consequence for the reader, and proposed repair. Carry only unresolved, relevant findings into the next chapter's brief; remove resolved flags. Missing evidence or malformed structured feedback is an incomplete check, not a passing score. This adapts Libriscribe's [content-quality component](https://github.com/guerra2fernando/libriscribe/blob/main/src/libriscribe/agents/content_quality.py).

At arc or book level, review tension and recovery, emotional variety, structural proportion, and forward movement. For nonfiction, examine prerequisite order, explanatory load, example variety, and cumulative understanding. Evaluate chapter length against its function rather than enforce uniform lengths or fixed act percentages. Feed supported findings into the existing bounded revision process. See the source [pacing component](https://github.com/guerra2fernando/libriscribe/blob/main/src/libriscribe/agents/pacing_agent.py); its numerical thresholds are not universal standards.

## Verify handoffs and final assembly

Tie every report to the manuscript revision and coverage actually reviewed. Validate required fields and quoted evidence in machine-readable records; do not fabricate missing data to make JSON valid. Resume from the first genuinely unfinished task after checking saved content, not from a stale completion flag.

Assemble accepted chapter versions through a deterministic document build. Use an explicit ordered chapter manifest, preserve matter and assets, and report missing or duplicate sections. Do not ask a language model to regenerate finished prose merely to concatenate it. Retain the existing KaTeX/Mermaid and edition-specific preflight. Local compilation is illustrated by Libriscribe's [formatting component](https://github.com/guerra2fernando/libriscribe/blob/main/src/libriscribe/agents/formatting_optimized.py); verify actual output capabilities rather than infer a PDF from an intended filename.
