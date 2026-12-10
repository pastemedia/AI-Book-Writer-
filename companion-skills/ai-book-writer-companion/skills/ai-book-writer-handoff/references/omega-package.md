# Omega package format and checks

Use the [web app's package documentation](https://github.com/pastemedia/AI-Book-Writer-/blob/main/docs/OMEGA_PROJECTS.md) when resolving import or export behavior. This reference describes the web app. Desktop-only packaging options may differ.

## Prepare the workspace ZIP

Place UTF-8 `project.json` at the root or in one enclosing folder. The file must declare schema version `1.0`, nonblank title, author and publisher, a language tag, layout mode, trim in millimetres, a nonnegative `bleedMm`, and a nonempty `readingOrder`. Use approved identity for each edition. A proof can use visibly provisional identity with the author's approval.

```json
{
  "schemaVersion": "1.0",
  "title": "The River Book",
  "author": "Sample Author",
  "publisher": "Sample Press",
  "language": "en",
  "layoutMode": "hybrid",
  "pageSize": { "width": 148, "height": 210, "unit": "mm" },
  "bleedMm": 0,
  "stylesheets": ["styles/book.css"],
  "readingOrder": [
    { "id": "cover", "path": "cover.html", "kind": "fixed", "role": "cover", "label": "Cover" },
    { "id": "chapter-1", "path": "chapters/chapter-01.html", "kind": "flow", "role": "chapter", "label": "Chapter 1" }
  ]
}
```

- Use unique IDs and paths, explicit reading order, and relative POSIX archive paths. Each listed item must be a complete HTML file. Link stylesheets and images from the relevant HTML with paths relative to that file. Preserve the author's actual files and source credits.
- Use `flow` for reflowable manuscript entries, `fixed` for single composed pages, or `hybrid` for a mix. Keep navigation-only index files and notes out of printable reading order. Typical roles include cover, title, contents, chapter, page, appendix, glossary, bibliography, and index.
- Package licensed local PNG, JPEG, WebP, or supported geometric SVG files. Include actual linked assets and font or asset notices when applicable. Keep HTML usable without scripts, embedded pages, CDN libraries, or external image URLs.
- The web importer supports trim widths of 70–600 mm, heights of 70–700 mm, 8 MB compressed, 32 MB expanded, at most 1,000 entries and 500 ordered HTML files. It preserves original source separately from the editable copy. Some CSS and SVG features remain source-only; verify the rendered proof.

## Preflight and import

1. Reopen the ZIP. Confirm there is one manifest, each ordered HTML file and declared stylesheet exists exactly once, paths resolve inside the archive, and there are no passwords, keys, private production notes, or unlicensed assets in the handoff.
2. Open **Your books → Import Omega project**. Review title, trim, order and warnings. Choose whether the cover belongs in the editable book and interior proof before confirming the import.
3. Check both facing-page and fixed-page intent in the proof. Confirm page order, final trim, images, font shaping, and chapter openings. The interior PDF is a proof at trim size; use the printer's separate current specifications for bleed, cover spine and submission checks.
4. If an author sends back an updated ZIP, save it separately. Compare unchanged sources with the original and inspect edited pages before replacing any approved draft.
