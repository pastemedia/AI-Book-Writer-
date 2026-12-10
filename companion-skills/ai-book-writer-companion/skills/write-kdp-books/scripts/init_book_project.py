#!/usr/bin/env python3
"""Initialize a canonical book project for KDP, Notion Press, or both."""

from __future__ import annotations

import argparse
import re
from html import escape
from pathlib import Path


def slugify(value: str) -> str:
    value = value.lower().strip()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-") or "book-project"


def write_new(path: Path, text: str) -> None:
    with path.open("x", encoding="utf-8") as file:
        file.write(text.rstrip() + "\n")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("title", help="Working title")
    parser.add_argument("--author", default="[Author name]")
    parser.add_argument(
        "--type",
        default="nonfiction",
        choices=["fiction", "nonfiction", "children", "educational", "workbook", "other"],
    )
    parser.add_argument("--language", default="English")
    parser.add_argument("--language-tag", default="en", help="BCP 47 tag for the manuscript HTML")
    parser.add_argument("--marketplace", default="Not selected")
    parser.add_argument("--platform", choices=["kdp", "notionpress", "both", "unspecified"], default="unspecified")
    parser.add_argument("--submission-route", default="Not selected")
    parser.add_argument("--editions", default="Not selected")
    parser.add_argument("--output-root", default=".")
    parser.add_argument("--slug", default=None)
    args = parser.parse_args()

    slug = args.slug if args.slug is not None else slugify(args.title)[:80].rstrip("-")
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,79}", slug):
        parser.error("--slug must contain only lowercase letters, digits, and hyphens")
    if re.fullmatch(r"con|prn|aux|nul|com[1-9]|lpt[1-9]", slug):
        parser.error("--slug must not be a reserved file name")
    project_dir = Path(args.output_root).resolve() / slug
    if project_dir.is_symlink() or (project_dir.exists() and any(project_dir.iterdir())):
        raise FileExistsError(f"Refusing to initialize non-empty directory: {project_dir}")
    project_dir.mkdir(parents=True, exist_ok=True)

    common = (
        f"Title: {args.title}\n"
        f"Author: {args.author}\n"
        f"Type: {args.type}\n"
        f"Language: {args.language}\n"
        f"Publishing destination: {args.platform}\n"
        f"Submission route: {args.submission_route}\n"
        f"Target marketplace: {args.marketplace}\n"
        f"Planned editions: {args.editions}\n"
    )

    files = {
        "book-brief.md": f"""# Book Brief

{common}
## Reader

[Primary reader and situation]

## Promise

[Outcome or emotional experience]

## Angle

[Distinctive and honest positioning]

## Scope

[Included and excluded]

## Evidence or Story Reward

[Basis for trust or recurring genre reward]

## Transformation

[End state]

## Constraints

[Tone, rating, deadline, rights, safety, production]
""",
        "outline.md": """# Outline

## Book Architecture

| Part/Act | Function | Start state | End state | Word budget | Status |
|---|---|---|---|---:|---|

## Chapter Cards

### Chapter 1 — [Working title]

- Purpose:
- Driving question:
- Core beats:
- Evidence/conflict:
- Payoff:
- Handoff:
- Word budget:
""",
        "manuscript.html": f"""<!doctype html>
<html lang="{escape(args.language_tag)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{escape(args.title)}</title>
  <link rel="stylesheet" href="book.css">
</head>
<body>
  <header>
    <h1>{escape(args.title)}</h1>
    <p>{escape(args.author)}</p>
  </header>
  <main>
    <!-- Draft reader-facing chapters here. Track progress in project-state.md. -->
  </main>
</body>
</html>
""",
        "book.css": """body {
  max-width: 68ch;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: Georgia, serif;
  line-height: 1.55;
}

img,
svg {
  max-width: 100%;
  height: auto;
}

@media print {
  body {
    max-width: none;
    margin: 0;
    padding: 0;
  }

  h1, h2, h3 {
    break-after: avoid;
  }

  p {
    orphans: 2;
    widows: 2;
  }
}
""",
        "project-state.md": f"""# Project State

{common}
- Canonical manuscript: manuscript.html
- Revision: initialized; no chapters drafted
- Stage: planning
- Exact resume point: first planned section
- Last verified save:
- Requested deliverables:
- Trim and production assumptions:

## Coverage

| Section | Planned scope | Status | Measured words or characters | Next action |
|---|---|---|---:|---|

## Open Issues

Resolve the author credit, book brief, outline, and requested editions from the user's instructions. Complete appropriate title/copyright and back matter before final delivery; do not invent ISBNs or credentials.

## Artifact Revisions

| Artifact | Source revision | File or persistent identity | Verified status |
|---|---|---|---|
""",
        "sources.md": """# Sources and Claim Ledger

## Source Cards

| ID | Creator/organization | Title | Date | Accessed | Locator | Type | Claim supported | Limitations | Rights note |
|---|---|---|---|---|---|---|---|---|---|

## Claims

| ID | Claim | Type | Importance | Source IDs | Verified | Confidence | Manuscript location | Notes |
|---|---|---|---|---|---|---|---|---|
""",
        "continuity-style-sheet.md": """# Continuity and Style Sheet

## Editorial Style

- Language variant:
- Dictionary/style guide:
- Capitalization:
- Numbers/dates/time/units/currency:
- Quotations/dialogue:
- Citations:
- Intentional exceptions:

## Terms and Names

| Term/name | Approved form | Meaning/role | First use | Notes |
|---|---|---|---|---|

## Continuity

| Item | Current state | Last changed | Open issue |
|---|---|---|---|
""",
        "metadata.md": f"""# Publishing Metadata

{common}
## Identity

- Exact title: {args.title}
- Subtitle:
- Series:
- Edition:
- Primary author: {args.author}
- Contributors:
- Publisher/imprint:

## Audience and Marketplace

- Primary audience:
- Reading age:
- Primary marketplace: {args.marketplace}
- Publishing rights:

## Description

[Accurate sales description]

## Search Phrases

1.

## Category Candidates

1.

## Edition Decisions

| Destination / edition | ISBN choice | DRM if applicable | Exclusivity if applicable | Price | Territory | Status |
|---|---|---|---|---:|---|---|
""",
        "rights-ai-ledger.md": """# Rights, Permissions, and AI Ledger

## Materials

| Item | Owner/creator | Source | Intended use | Rights basis | Evidence | Status |
|---|---|---|---|---|---|---|

## AI Contributions

| Section/asset | Tool/process | Human input | AI output used? | Human changes | Provenance / destination disclosure | Rights/provenance |
|---|---|---|---:|---|---|---|

## Destination Disclosure Review

- Manuscript text:
- Translations:
- Cover image/art:
- Interior images/art:
""",
        "preflight.md": """# Preflight

| Area | Status | Evidence/test | Outstanding action | Owner |
|---|---|---|---|---|
| Manuscript completeness | Not tested |  |  |  |
| Editorial quality | Not tested |  |  |  |
| Facts and citations | Not tested |  |  |  |
| Rights and AI | Not tested |  |  |  |
| Metadata | Not tested |  |  |  |
| Ebook for selected destination | Not tested |  |  |  |
| Print interior | Not tested |  |  |  |
| Covers | Not tested |  |  |  |
| Selected platform preview | Not tested |  |  |  |
| Physical proof | Not tested |  |  |  |

## Release Status

Not release-ready.
""",
    }

    for name, content in files.items():
        write_new(project_dir / name, content)

    print(project_dir)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
