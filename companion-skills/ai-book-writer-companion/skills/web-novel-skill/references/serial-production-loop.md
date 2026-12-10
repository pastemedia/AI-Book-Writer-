# Sustained serial production

Apply these original workflow instructions when a web novel spans many chapters or revision rounds. [NousResearch AutoNovel](https://github.com/NousResearch/autonovel) provides the reference approach of linked story records and iterative evaluation. Adapt the method to serial promises and the user's existing files; this reference does not install its application or request additional agents, models, or services.

## Resume from saved evidence

Extend the existing continuity ledger with current volume/arc, exact resume point, canonical revision, chapter status, pending repairs, and next action. Keep one canonical manuscript, or canonical chapter files with a generated combined manuscript. Do not maintain independently edited copies. Update progress after saving and reopening the actual text.

Load the current chapter's objective, relevant character knowledge and abilities, previous ending, outstanding promises, voice sample, and planned consequence. Write dependent chapters in sequence. Ordinary polishing can wait for revision; a contradiction that changes the next scene's logic needs resolution first.

## Trace changes across the series

When a fact or scene changes, record its evidence, earlier setups, later dependent scenes, required correction, and status. For instance, changing an ability's cost can alter training, a previous victory, an opponent's tactics, and resource balances. Separate author-known secrets, character knowledge, and reader knowledge. Add draft discoveries to accepted canon only after checking them against existing text. This develops AutoNovel's [change-propagation method](https://github.com/NousResearch/autonovel/blob/master/program.md).

Preserve paid-off promises and intentional long mysteries. A volume ending should resolve that volume's central obligation while series-level questions may remain. Do not label every open series question a defect or leak later reveals into earlier chapters while repairing continuity.

## Retrieve context and check the planned scene

Apply the useful pre-scene checks described by [Libriscribe](https://github.com/guerra2fernando/libriscribe) within the existing serial workflow. Preserve the user's original description, corrections, and intended reader reward separately from generated summaries. Retrieve the exact relevant passages by entity, scene, or open-loop ID; verify aliases and refresh any derived index after edits. Search results and co-occurrence are navigation aids, not proof of canon. See its [retrieval implementation](https://github.com/guerra2fernando/libriscribe/blob/main/src/libriscribe/retrieval/index_manager.py).

Before drafting, reconcile the scene's time, viewpoint knowledge, character condition, resources, and location with verified source passages. Distinguish definite contradictions from context-dependent concerns. Flashbacks, unreliable testimony, disguise, recovery, and world-established resurrection require temporal and evidential checks rather than automatic rejection. Keep extracted claims tentative until checked against the manuscript; preserve their source and superseding events. This adapts the source [invariant checker](https://github.com/guerra2fernando/libriscribe/blob/main/src/libriscribe/narrative/invariant_checker.py).

## Protect the serial voice

Use representative original passages to anchor viewpoint, rhythm, imagery, speech, and the balance of pressure and reward. If the register is undecided, compare a few short original trials appropriate to this story. Repetition statistics can suggest review locations but cannot distinguish a meaningful refrain from filler without reading. Evaluate a recurring scene by what changes, not by an automatic ban on auctions, training, tournaments, or familiar phrasing.

## Revise from a concrete brief

Record the affected chapter/scene, evidence of the problem, intended reader effect, effective material to preserve, proposed change, continuity implications, and success check. Prefer a focused repair when it can solve the issue. Keep a recoverable earlier version and compare the candidate for lost clues, character agency, voice, momentum, and downstream contradictions before accepting it. This preservation approach is informed by AutoNovel's [revision-brief component](https://github.com/NousResearch/autonovel/blob/master/gen_brief.py).

Use separate simulated perspectives for genre satisfaction and narrative craft, conducted with the available assistant. Require concrete findings from the text; do not present these passes as real beta readers or independent consensus. A score increase alone cannot justify erasing a deliberate genre convention or changing the user's story premise.

## Bound review and complete the handoff

Review local prose quality separately from pacing across an arc. Locate repetition, weak scene purpose, dialogue drift, or awkward rhythm in actual text; carry relevant unresolved findings into later briefs and remove resolved flags. Then inspect tension/recovery, emotional variety, chapter function, and the volume's promised payoff. Do not force equal chapter lengths, a fixed three-act percentage, or a cliffhanger on every ending. This adapts Libriscribe's [prose](https://github.com/guerra2fernando/libriscribe/blob/main/src/libriscribe/agents/content_quality.py) and [pacing](https://github.com/guerra2fernando/libriscribe/blob/main/src/libriscribe/agents/pacing_agent.py) checks. Keep review scope and source revision explicit; malformed or incomplete reports cannot establish a pass.

Set a finite revision budget appropriate to the requested scope. A focused correction normally needs a repair pass and verification. Continue broader work only for supported unresolved defects; stop speculative rewriting when comparisons cease to show meaningful improvement. Do not use an evaluator's hedging, silence, failure, or a missing score as a pass. Preserve the current text and next action if the run must stop, and state known unresolved issues.

Before declaring an installment complete, verify substantive coverage, ending, saved text, and relevant ledger updates. Before a volume export, reconcile chapter numbering and summaries with the actual manuscript and review setup/payoff and progression across the whole volume. Preserve mathematical and Mermaid source where used, then follow the book-layout checks for the requested PDF or ebook. Cover, audio, and promotional work are separate deliverables when requested.
