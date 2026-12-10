#!/usr/bin/env python3
"""Run mechanical manuscript checks on HTML, Markdown, text, or DOCX source."""

from __future__ import annotations

import argparse
import json
import re
import sys
import zipfile
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree


MAX_MANUSCRIPT_BYTES = 48 * 1024 * 1024
PLACEHOLDERS = [
    (re.compile(r"\b(?:TODO|TBD|TK|XXX)\b", re.I), "unfinished placeholder"),
    (re.compile(r"\[(?:citation needed|insert [^\]]+|author name|begin manuscript)\]", re.I), "bracketed placeholder"),
    (re.compile(r"\blorem ipsum\b", re.I), "dummy text"),
    (re.compile(r"\b(?:000-?0-?00-?000000-?0|978-?0-?00-?000000-?0)\b"), "dummy ISBN"),
]


def read_docx(path: Path) -> str:
    with zipfile.ZipFile(path) as archive:
        part = archive.getinfo("word/document.xml")
        if part.file_size > MAX_MANUSCRIPT_BYTES:
            raise ValueError("DOCX manuscript XML exceeds the size limit")
        with archive.open(part) as stream:
            xml = stream.read(MAX_MANUSCRIPT_BYTES + 1)
    if len(xml) > MAX_MANUSCRIPT_BYTES:
        raise ValueError("DOCX manuscript XML exceeds the size limit")
    if re.search(br"<!\s*(?:DOCTYPE|ENTITY)\b", xml.replace(b"\x00", b""), re.I):
        raise ValueError("DOCX XML must not contain document type or entity declarations")
    root = ElementTree.fromstring(xml)
    namespace = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    paragraphs = []
    for paragraph in root.findall(".//w:p", namespace):
        parts = [node.text or "" for node in paragraph.findall(".//w:t", namespace)]
        if parts:
            paragraphs.append("".join(parts))
    return "\n\n".join(paragraphs)


class ManuscriptHTMLParser(HTMLParser):
    """Extract reading text and headings for the existing mechanical checks."""

    NON_READING = {"head", "script", "style", "template"}
    BLOCKS = {
        "article", "aside", "blockquote", "caption", "dd", "div", "dt",
        "figcaption", "footer", "header", "li", "main", "nav", "p",
        "pre", "section", "table", "tr",
    }
    HEADINGS = {"h1", "h2", "h3", "h4", "h5", "h6"}

    def __init__(self) -> None:
        super().__init__()
        self.parts: list[str] = []
        self.excluded: str | None = None

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if self.excluded:
            return
        if tag in self.NON_READING:
            self.excluded = tag
        elif tag in self.HEADINGS:
            self.parts.append("\n\n" + "#" * int(tag[1]) + " ")
        elif tag in self.BLOCKS:
            self.parts.append("\n\n")
        elif tag in {"br", "td", "th"}:
            self.parts.append(" ")

    def handle_endtag(self, tag: str) -> None:
        if self.excluded:
            if self.excluded == tag:
                self.excluded = None
        elif tag in self.HEADINGS or tag in self.BLOCKS:
            self.parts.append("\n\n")

    def handle_data(self, data: str) -> None:
        if not self.excluded:
            self.parts.append(re.sub(r"\s+", " ", data))


def read_source(path: Path) -> str:
    if not path.is_file() or path.stat().st_size > MAX_MANUSCRIPT_BYTES:
        raise ValueError("Choose a manuscript file under 48 MiB")
    if path.suffix.lower() == ".docx":
        return read_docx(path)
    if path.suffix.lower() in {".html", ".htm", ".xhtml"}:
        parser = ManuscriptHTMLParser()
        parser.feed(path.read_text(encoding="utf-8"))
        parser.close()
        return "\n".join(line.strip() for line in "".join(parser.parts).splitlines()).strip()
    if path.suffix.lower() in {".md", ".markdown", ".txt"}:
        return path.read_text(encoding="utf-8")
    raise ValueError("Supported inputs: .html, .htm, .xhtml, .md, .markdown, .txt, .docx")


def normalize_paragraph(value: str) -> str:
    value = re.sub(r"\s+", " ", value).strip().lower()
    return re.sub(r"[^\w\s]", "", value)


def analyze(path: Path, text: str) -> dict:
    lines = text.splitlines()
    words = re.findall(r"\b[\w’'-]+\b", text, flags=re.UNICODE)
    headings = []
    issues = []

    for number, line in enumerate(lines, start=1):
        match = re.match(r"^(#{1,6})\s+(.+?)\s*$", line)
        if match:
            headings.append(
                {"line": number, "level": len(match.group(1)), "text": match.group(2)}
            )

    previous = None
    for heading in headings:
        if previous is not None and heading["level"] > previous + 1:
            issues.append(
                {
                    "severity": "warning",
                    "type": "heading-jump",
                    "location": f"line {heading['line']}",
                    "message": f"Heading jumps from level {previous} to {heading['level']}.",
                }
            )
        previous = heading["level"]

    for pattern, label in PLACEHOLDERS:
        for match in pattern.finditer(text):
            line = text.count("\n", 0, match.start()) + 1
            issues.append(
                {
                    "severity": "blocker",
                    "type": "placeholder",
                    "location": f"line {line}",
                    "message": f"Possible {label}: {match.group(0)!r}",
                }
            )

    paragraphs = []
    for block in re.split(r"\n\s*\n", text):
        stripped = block.strip()
        if not stripped or stripped.startswith("#") or stripped.startswith("<!--"):
            continue
        if stripped.startswith("|") or re.match(r"^[-*+]\s", stripped):
            continue
        normalized = normalize_paragraph(stripped)
        count = len(re.findall(r"\b[\w’'-]+\b", stripped, flags=re.UNICODE))
        if len(normalized) >= 80:
            paragraphs.append((normalized, stripped[:100].replace("\n", " "), count))
        if count > 250:
            issues.append(
                {
                    "severity": "warning",
                    "type": "long-paragraph",
                    "location": stripped[:70].replace("\n", " "),
                    "message": f"Paragraph contains {count} words.",
                }
            )

    duplicate_counts = Counter(item[0] for item in paragraphs)
    examples = {item[0]: item[1] for item in paragraphs}
    for normalized, count in duplicate_counts.items():
        if count > 1:
            issues.append(
                {
                    "severity": "warning",
                    "type": "duplicate-paragraph",
                    "location": examples[normalized],
                    "message": f"Exact normalized paragraph appears {count} times.",
                }
            )

    empty_sections = []
    for index, heading in enumerate(headings):
        start = heading["line"]
        end = headings[index + 1]["line"] - 1 if index + 1 < len(headings) else len(lines)
        body = "\n".join(lines[start:end]).strip()
        body = re.sub(r"<!--.*?-->", "", body, flags=re.S).strip()
        if not body and heading["level"] >= 2:
            empty_sections.append(heading)
            issues.append(
                {
                    "severity": "warning",
                    "type": "empty-section",
                    "location": f"line {heading['line']}",
                    "message": f"Heading has no body: {heading['text']}",
                }
            )

    chapter_like = [
        heading
        for heading in headings
        if re.search(r"\b(?:chapter|part|act)\s+\w+", heading["text"], re.I)
    ]

    if path.suffix.lower() in {".html", ".htm", ".xhtml"}:
        for issue in issues:
            if issue["location"].startswith("line "):
                issue["location"] = "extracted text " + issue["location"]

    summary = {
        "path": str(path),
        "characters": len(text),
        "words": len(words),
        "paragraphs": len([b for b in re.split(r"\n\s*\n", text) if b.strip()]),
        "headings": len(headings),
        "chapter_like_headings": len(chapter_like),
        "blockers": sum(i["severity"] == "blocker" for i in issues),
        "warnings": sum(i["severity"] == "warning" for i in issues),
    }
    return {"summary": summary, "headings": headings, "issues": issues}


def as_markdown(report: dict) -> str:
    summary = report["summary"]
    lines = [
        "# Manuscript Mechanical Audit",
        "",
        f"- Source: `{summary['path']}`",
        f"- Words: {summary['words']:,}",
        f"- Characters: {summary['characters']:,}",
        f"- Paragraph blocks: {summary['paragraphs']:,}",
        f"- Headings: {summary['headings']:,}",
        f"- Chapter/part/act headings: {summary['chapter_like_headings']:,}",
        f"- Blockers: {summary['blockers']}",
        f"- Warnings: {summary['warnings']}",
        "",
        "## Findings",
        "",
    ]
    if not report["issues"]:
        lines.append("No mechanical issues detected. This is not an editorial or KDP compliance guarantee.")
    else:
        lines.extend(
            [
                "| Severity | Type | Location | Finding |",
                "|---|---|---|---|",
            ]
        )
        for item in report["issues"]:
            location = str(item["location"]).replace("|", "\\|")
            message = str(item["message"]).replace("|", "\\|")
            lines.append(
                f"| {item['severity']} | {item['type']} | {location} | {message} |"
            )
    lines.extend(
        [
            "",
            "## Scope",
            "",
            "Mechanical checks only. Perform developmental, line, copy, fact, rights, accessibility, visual, and KDP Previewer checks separately.",
        ]
    )
    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source")
    parser.add_argument("--format", choices=["markdown", "json"], default="markdown")
    parser.add_argument("--output")
    parser.add_argument(
        "--fail-on-blockers",
        action="store_true",
        help="Exit 2 when blocker-level findings are present.",
    )
    args = parser.parse_args()

    path = Path(args.source).resolve()
    try:
        report = analyze(path, read_source(path))
    except (OSError, ValueError, zipfile.BadZipFile, KeyError, ElementTree.ParseError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1

    rendered = (
        json.dumps(report, ensure_ascii=False, indent=2) + "\n"
        if args.format == "json"
        else as_markdown(report)
    )
    if args.output:
        try:
            with Path(args.output).open("x", encoding="utf-8") as output:
                output.write(rendered)
        except OSError as exc:
            print(f"error: report must be written to a new file: {exc}", file=sys.stderr)
            return 1
    else:
        sys.stdout.write(rendered)

    if args.fail_on_blockers and report["summary"]["blockers"]:
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
