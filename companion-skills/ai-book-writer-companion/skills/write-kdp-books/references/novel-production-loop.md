# Sustained novel drafting and revision

Use for a long fiction project or a whole-novel revision. This is an editorial workflow informed by [NousResearch AutoNovel](https://github.com/NousResearch/autonovel), adapted to the available assistant and existing book files. It does not install or run that application's external-service pipeline. Continue using the project's storage, author, scope, and edition decisions.

## Keep the project recoverable

Extend the existing project state rather than create a second tracker. Record the canonical manuscript revision, current stage, next unfinished chapter, accepted changes, unresolved contradictions, and requested exports. Update status after the manuscript is saved and verified. Never infer acceptance from a generated file's existence or a stale score.

Use either one canonical HTML manuscript or canonical chapter files with a generated combined manuscript. Declare which owns the text and never edit both independently. Recover from actual saved passages after interruption; summaries are navigation aids, not replacement prose.

## Connect the story records

Maintain only records needed by the project: world rules, character states, outline, voice samples, established facts, and setup/payoff entries. Attach consequential facts to chapter/scene evidence and distinguish author-known truth, character knowledge, and reader knowledge. Record proposed changes separately until accepted. The approach builds on AutoNovel's [linked story layers](https://github.com/NousResearch/autonovel/blob/master/program.md).

When a rule, fact, character decision, or chapter changes, record:

| Change | Source scene/revision | Dependent scenes or records | Required correction | Status |
|---|---|---|---|---|

Trace both earlier setups and later consequences. Resolve contradictions needed by the next chapter before drafting it; other repairs may remain tracked through the draft. For example, moving a journey from two days to five may affect departure dates, witnesses, supplies, and the arrival scene. Do not quietly rewrite the outline to disguise an unresolved mismatch.

## Draft toward the agreed ending

Before each chapter, retrieve its purpose, relevant canon, viewpoint knowledge, voice sample, previous ending, and linked setups/payoffs. Look ahead at the planned consequence without revealing information too early. Write chapters sequentially where their outcomes depend on one another.

Check scene causality, meaningful change, intended beats, voice, and newly established facts. Save substantive progress and carry ordinary polishing issues into revision. Fix a blocking continuity error now; do not repeatedly regenerate an otherwise workable chapter to chase a numeric grade. Advance stages from evidence of coverage. AutoNovel's [phase specification](https://github.com/NousResearch/autonovel/blob/master/PIPELINE.md) is inspiration, not a requirement for its fixed scores, chapter lengths, or planning-entry counts.

## Review the actual manuscript

Use separate passes for reader engagement and editorial craft. Identify where attention falls, choices lack consequences, a relationship feels thin, or a payoff is unearned; support each actionable finding with a chapter/scene and reader consequence. Review the full text for prose claims. Summaries can support an arc review but cannot establish line-editing coverage.

Describe role-based checks as simulated review perspectives, never as real reader feedback or independent consensus. Conduct them with the available assistant; this workflow does not itself request subagents or another model. Treat a reviewer's disagreement or confidence as evidence to examine, not a vote that settles the author's intent. This adapts the perspective-based review idea in AutoNovel's [reader-panel component](https://github.com/NousResearch/autonovel/blob/master/reader_panel.py).

## Make a focused revision brief

Before a substantial revision, record:

- the specific defect, location, and intended reader improvement;
- effective lines, beats, clues, relationships, and voice traits to retain;
- the smallest scene-level change likely to solve the defect;
- affected continuity and setup/payoff links;
- acceptance evidence and the authorized length/scope constraints.

Revise a recoverable candidate, compare it with the prior text, and retain it only when the targeted improvement survives checks for lost meaning, voice, and continuity. Update dependent records after accepting the revision. The preservation-first brief is informed by [gen_brief.py](https://github.com/NousResearch/autonovel/blob/master/gen_brief.py); use project needs rather than its score-based rewrite categories.

## Use diagnostics without flattening the voice

When voice drifts, compare representative passages for viewpoint distance, imagery, rhythm, and dialogue behavior. Use examples from the user's manuscript or new original trials. Sentence statistics, repeated phrases, and vocabulary patterns can locate passages to inspect; they do not prove poor writing or AI authorship. AutoNovel's [voice analysis](https://github.com/NousResearch/autonovel/blob/master/voice_fingerprint.py) contains project-specific vocabulary and chapter assumptions, so do not import its thresholds or word lists as universal rules.

Cut a passage because its function is redundant, not because it contains a flagged word or punctuation mark. Preserve intentional refrains and genre conventions. For automated text replacement, require the expected source revision and a unique contextual match, inspect the diff, and leave ambiguous matches for direct editing. Never reset unrelated work to discard a candidate.

## Stop on evidence and deliver the requested work

Set a finite revision budget proportional to the task; a practical starting point for an unspecified polish is diagnosis, one focused repair pass, then verification. Extend only for a concrete remaining defect within scope. Stop exploratory rewriting when no substantive supported issue remains or successive comparisons produce no meaningful gain. A plateau does not make a known contradiction acceptable: record any unresolved defect and avoid a completion claim that conceals it.

Treat scores as optional diagnostics. Missing, failed, or stale evaluation is not a passing result. Preserve completed prose and the precise next action if the execution budget is exhausted. These safeguards adapt the bounded loops in [run_pipeline.py](https://github.com/NousResearch/autonovel/blob/master/run_pipeline.py), rather than adopting indefinite revision or score-only acceptance.

Reconcile the final chapter inventory, story records, and references before handing the verified revision to layout. Keep the KaTeX/Mermaid source and rendering checks when applicable. Produce only requested editions and supplementary assets; manuscript completion does not imply PDF, EPUB, cover, audiobook, or storefront completion. Report the actual files and checks performed.
