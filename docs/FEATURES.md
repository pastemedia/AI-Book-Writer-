# Proposed feature specification

Status: proposal. None of the application capabilities below are implemented.

## Product principles

- The author controls creative direction and approves manuscript changes.
- Distinguish generated drafts from author-approved text.
- Keep provider choice explicit and avoid implying support before an integration is tested.
- Make preservation and retrieval of manuscript work a core requirement.
- Explain what content is sent to external services before an integration sends it.

## 1. Planning and outlining

Capture a book brief, editable outline, chapter objectives, and reference notes.

Acceptance criteria:
- An author can create and edit a brief and reorder outline sections.
- Each chapter can retain its purpose, summary, and context.
- Editing an outline does not silently replace existing draft text.

## 2. Drafting and revision

Generate or manually add section drafts, collect feedback, and retain revisions.

Acceptance criteria:
- The author can review proposed text before accepting it.
- A previous draft remains recoverable after a revision.
- Context such as audience, tone, and chapter objective is visible during drafting.

## 3. Assistant workflows

Begin with manual prompt workflows. Evaluate direct integrations separately after choosing a platform.

Acceptance criteria for a future integration:
- Supported providers and setup requirements are documented.
- Credentials are protected and excluded from version control.
- Provider failures preserve the draft and show a useful error.
- The author can see what manuscript context will be transmitted.
- Costs and service limits are described when applicable.

Mentioning ChatGPT, Claude, or Grok does not establish an API integration or a compatibility guarantee.

## 4. Reference and consistency

Organize character profiles, timelines, terminology, style rules, and research sources.

Acceptance criteria:
- Authors can edit reference notes independently from draft text.
- Review suggestions identify the passage and relevant reference note.
- Suggestions require author review before changing the manuscript.

## 5. Design and export preparation

Capture a cover brief and interior requirements. Evaluate export formats against real publishing workflows.

Acceptance criteria:
- Output format support is documented only after verification.
- An export preserves chapter order and required front and back matter.
- Authors can inspect exported files before submission.
- Asset sources and usage permissions can be recorded.

## 6. Publication preparation

Organize a book description, author biography, keywords, category ideas, and submission checklist.

Acceptance criteria:
- Metadata remains editable and reusable.
- Platform-specific guidance records the platform and review date.
- Preparation is clearly distinguished from uploading or publishing a book.

## Outside the initial scope

Automatic marketplace publication, sales guarantees, royalty management, plagiarism certification, and unreviewed autonomous book generation are outside the proposed first implementation.
