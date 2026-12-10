# AI Book Writer

**Plan, write, design, and prepare books for publication with your favorite AI assistants.**

AI Book Writer is a project for an author-centered book creation workflow using assistants such as ChatGPT, Claude, and Grok. The vision is to bring ideas, outlines, drafts, revision notes, and publishing preparation into one organized process while keeping authors in control of creative decisions.

> **Project status: planning stage.** This repository currently contains project documentation and reusable writing templates. There is no application, installable package, working AI integration, or automated publishing service yet. Features described as planned are proposals, not available functionality.

## Contents

- [Project vision](#project-vision)
- [Planned features](#planned-features)
- [Get started today](#get-started-today)
- [Book creation workflow](#book-creation-workflow)
- [Development status](#development-status)
- [Contribute](#contribute)
- [License](#license)

## Project vision

Help independent authors move from a first idea to a coherent manuscript and a publication preparation package. Support fiction and nonfiction workflows, encourage deliberate revision, and make it easier to use different AI assistants without losing the book's voice or structure.

The project is independently maintained and is not affiliated with or endorsed by OpenAI, Anthropic, or xAI. Product names identify assistants authors may choose to use.

## Planned features

All features below are planned and subject to change.

| Area | Intended capabilities |
| --- | --- |
| Book planning | Capture a premise, target audience, genre, positioning, goals, and research needs. |
| Outlining | Develop chapter structures, scene plans, narrative arcs, and chapter objectives. |
| AI-assisted drafting | Use structured prompts and contextual instructions to draft and expand sections. |
| Assistant choice | Explore workflows with ChatGPT, Claude, Grok, and other assistants; direct integrations are not implemented. |
| Revision | Review clarity, pacing, repetition, consistency, and alignment with the author's voice. |
| Book reference material | Organize characters, timelines, terminology, sources, and style notes. |
| Design preparation | Prepare cover briefs, interior layout requirements, and front and back matter. |
| Export | Explore manuscript exports for editing, print, and ebook production; no export formats are implemented yet. |
| Publishing preparation | Assemble metadata, descriptions, categories, and submission checklists. |
| Project organization | Keep book plans, drafts, feedback, and revision milestones together. |

See the [feature specification](docs/FEATURES.md) for scope and acceptance criteria and the [roadmap](docs/ROADMAP.md) for proposed milestones.

## Get started today

You can use the documentation and templates manually with an AI assistant you already have access to.

1. Copy the [book brief template](templates/book-brief.md) and fill in your audience, premise, scope, and voice.
2. Follow the [author workflow](docs/AUTHOR_WORKFLOW.md) to create an outline and chapter briefs.
3. Adapt the [prompt templates](templates/prompts.md) for your preferred assistant.
4. Save drafts and feedback in your own project folder, revise them, and verify factual claims.
5. Use the publishing checklist in the workflow before preparing a submission.

To keep a local copy of this repository:

```sh
git clone https://github.com/pastemedia/AI-Book-Writer-.git
cd AI-Book-Writer-
```

Git is only needed for cloning and contributing. There are no application dependencies, build commands, API key requirements, or deployment steps at this stage. Access to third-party assistants is separate and may require their own accounts or subscriptions.

## Book creation workflow

**Idea → Book brief → Outline → Chapter drafts → Revision → Design brief → Publication preparation**

The author approves each stage. AI output is draft material: review its accuracy, originality, continuity, and suitability before using it.

Publication preparation means organizing materials for a publishing platform. This repository does not upload books, manage accounts, guarantee platform acceptance, or publish books automatically.

## Development status

The technology stack, storage model, provider integration approach, and delivery platform have not been selected. The first development milestone is to define a small, testable author workflow before implementing integrations or exports.

No release date or supported application version is announced. The [roadmap](docs/ROADMAP.md) records proposed work, not delivery commitments.

## Repository guide

```text
README.md                    Project overview and current status
CONTRIBUTING.md              Contribution process
SECURITY.md                  Sensitive data and security reporting guidance
docs/
  FEATURES.md                Proposed features and acceptance criteria
  ROADMAP.md                 Milestones and scope
  AUTHOR_WORKFLOW.md         Manual idea-to-publication preparation guide
templates/
  book-brief.md              Reusable planning template
  prompts.md                 Reusable assistant prompts
.github/
  ISSUE_TEMPLATE/
    bug_report.md            Reproducible problem report
    feature_request.md       Structured feature proposal
  pull_request_template.md   Change and validation checklist
```

## Contribute

Ideas, documentation improvements, and implementation proposals are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), then [open an issue](https://github.com/pastemedia/AI-Book-Writer-/issues) or submit a focused pull request.

For implementation proposals, explain the author problem, expected behavior, data handling, and how the result can be tested.

## Responsible use

- Review generated text and check quotations, citations, and factual claims against reliable sources.
- Use material you have permission to use, and track source and asset licenses.
- Avoid sharing confidential manuscripts or personal data with a provider without understanding its data policies.
- Review the publishing platform's current content, disclosure, and formatting requirements.
- Keep backups of your original work and revision history.

## License

No license has been selected for this repository yet. Public availability alone does not grant permission to reuse, distribute, or modify its contents. A license decision is tracked in the roadmap.
