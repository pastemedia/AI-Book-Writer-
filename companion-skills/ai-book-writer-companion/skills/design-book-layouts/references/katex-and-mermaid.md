# KaTeX and Mermaid in book production

Read for mathematical or diagram-bearing manuscripts. These tools render authored source; they do not verify the underlying reasoning or replace illustration, cartography, or numerical plotting.

## Preserve the source

- Keep TeX in the canonical Markdown, normally `$...$` inline and `$$...$$` on separate lines for display math. Preserve an existing delimiter convention when the chosen parser supports it. Keep literal currency unambiguous: escape dollar signs in Markdown and test that they remain text through the complete conversion.
- Keep editable Mermaid diagrams in `.mmd` files and link their rendered SVG from HTML figures with stable IDs, captions, explanatory text, and source credits where appropriate.
- Use a structural Markdown parser with math support. Protect math and Mermaid from ordinary Markdown escaping; never run a whole-document regular expression that also transforms code, currency, or diagram labels. Do not strip fences and print their contents as paragraphs.
- Record source revision, figure/equation IDs, renderer versions, macro definitions, configuration, fonts, asset paths, and output mapping in the production files. Keep these records outside reader-facing prose. Rebuild affected assets after source edits.

## Choose the right representation

| Content | Preferred treatment |
|---|---|
| Fractions, powers, algebra, worked derivations | KaTeX with adjacent explanation and defined symbols |
| Branches, dependencies, state changes, relationships | Mermaid with short labels and a useful caption |
| Exact values or side-by-side mappings | Semantic table |
| Quantitative plots, geometry, geographic maps | Appropriate plotting, vector, or mapping tools |
| Narrative scenes, characters, food photographs | Illustration or image-generation workflow |

Use visuals only where they help the intended reader. Do not add equations or diagrams to meet a quota. Check mathematical correctness, units, conditions, and significant figures independently of rendering; check every diagram edge, direction, branch label, date, and causal claim against the text.

## Render equations with KaTeX

Use KaTeX for HTML and browser-based proofs. For a TeX-native edition or an equation that needs unsupported LaTeX commands or packages, compile with a LaTeX engine. Keep the equation and macro source with the project. For an HTML layout, integrate the compiled equation as a verified vector asset with a text alternative when supported. Check baseline, font sizing, equation references, and page fit in the actual export.

Use the official [API](https://katex.org/docs/api.html), [options](https://katex.org/docs/options.html), and [supported functions](https://katex.org/docs/supported.html) for the installed version. KaTeX supports a subset of TeX; do not assume arbitrary LaTeX packages or automatic cross-reference numbering work.

For direct rendering, give `katex.render` or `katex.renderToString` the expression without its outer delimiters. Set `displayMode` from the parsed block type, use `output: "htmlAndMathml"` for HTML, retain `trust: false`, and use `throwOnError: true` during production. Capture warnings and resolve unsupported notation rather than hiding errors or delivering colored raw TeX. Keep declared macros explicit and scoped to the book.

Load the matching KaTeX stylesheet and its font files; rendered HTML alone is insufficient. Resolve versions from the available runtime or a project-local pinned dependency set and preserve the lockfile when installing. Do not depend on an unversioned CDN or live network at final export. If dependencies cannot be obtained through available access, use a verified equivalent typesetting route while retaining TeX/Mermaid source and disclose the unperformed renderer check.

Prefer parser-level math integration. If using the separate [auto-render extension](https://katex.org/docs/autorender.html), load it explicitly, configure the manuscript's delimiters, list `$$` before `$` when enabling single-dollar math, and exclude code, preformatted text, Mermaid blocks, and already-rendered output. Test currency and escaped delimiters: a browser text scan can lose Markdown's escape context. Do not process Mermaid's internal math a second time.

Break long derivations semantically, for example with a supported `aligned` environment. Display equations do not automatically fit a narrow book column. Avoid CSS clipping, a horizontal screen scrollbar carried into print, and shrinking type until it is unreadable. Keep equation numbers and references in the document's numbering system; use explicit tags only when that system accounts for them.

## Render diagrams with Mermaid

Consult the official [usage guide](https://mermaid.js.org/config/usage.html) and [CLI](https://github.com/mermaid-js/mermaid-cli). Keep renderer versions and configuration reproducible. Choose syntax supported by the actual installed renderer, not merely by a newer online editor.

For a browser build, initialize with `startOnLoad: false` and `securityLevel: "strict"`, load the intended fonts, then await `mermaid.run` on designated nodes or await `mermaid.render` for each diagram. Treat failures as production errors. For static assets, use the installed CLI, for example `mmdc -i figure-03.mmd -o figure-03.svg`, with the project configuration. Preserve the input file alongside its export.

Use a restrained light theme suitable for paper and meaningful contrast in grayscale. Keep at most five nodes or participants across; prefer top-down layout or split a crowded diagram. Use short labels, quote punctuation-bearing labels, and keep explanatory detail in captions. Avoid HTML labels, click directives, and per-diagram configuration directives; configure the build centrally. Where supported, disable HTML labels for portable SVG, then verify the actual asset rather than assuming every diagram type follows the same option.

Add `accTitle` and `accDescr` where supported, plus document-level alt text and a prose explanation of the important relationship. See [Mermaid accessibility](https://mermaid.js.org/config/accessibility.html). Avoid color-only distinctions. Keep author-only relationship or plot diagrams out of the reader edition unless requested.

Prefer SVG for crisp vector artwork when the downstream application preserves it. Inspect fonts, styles, arrowheads, viewBox, and labels after import. Some SVG converters drop `foreignObject`, MathML, or external CSS; do not pass such assets blindly into a PDF engine. If conversion loses content, use browser-produced PDF or a sufficiently high-resolution PNG at its final physical size, recording the fallback. Keep the editable source even when the final image is raster.

For equations inside supported diagrams, check the installed version against [Mermaid math](https://mermaid.js.org/config/math.html). Its `$$...$$` labels are separate from manuscript math. Verify any MathML or KaTeX CSS/font requirement in the chosen export path. If combined rendering is unreliable, place a numbered KaTeX equation beside a simple diagram label and cross-reference it; do not leave literal delimiters in the figure.

## Export by edition

| Edition | Production rule |
|---|---|
| Paged HTML / browser PDF | Finish math and diagram rendering, await required fonts and image decoding, then paginate or print. Use an explicit success state that also checks error logs and expected asset counts; network-idle alone does not prove readiness. |
| PDF engine without JavaScript | Pre-render mathematical/diagram assets or use a proven native equation route. Do not expect Markdown, KaTeX JS, or Mermaid JS to execute inside the engine. |
| Editable DOCX | Use native editable equations where feasible, or verified rendered assets with TeX sidecars. Preserve diagram source and check the exported document visually. |
| EPUB / Kindle | Generate static assets or supported semantic math at build time. Do not rely on JavaScript execution. Validate current target support and actual device/previewer behavior, with meaningful text alternatives. |

HTML MathML and SVG descriptions support accessibility work but do not establish tagged-PDF or ebook accessibility by themselves. Check the final edition's structure, reading order, zoom behavior, and alternatives separately. Reflowable editions must remain readable at different font and screen sizes.

## Preflight before delivery

1. Match every source equation and figure to exactly one intended output placement; distinguish intentional repetitions from accidental duplication. Verify references, captions, and revised numbering.
2. Confirm no unintended raw TeX, Mermaid fences, syntax-error graphics, missing-glyph boxes, or blank figure placeholders remain. A textbook teaching syntax may intentionally show source code; preserve that distinction.
3. Inspect every equation and diagram at final size: fractions, radicals, minus signs, subscripts, baselines, multiline spacing, label size, arrowheads, and reading order. Include all math/diagram types in the representative proof before full production.
4. Check the actual trim, margins, page breaks, caption attachment, image resolution, embedded fonts, grayscale contrast, and overflow. Split a figure or derivation before making it illegible.
5. Regenerate pagination and cross-references after repairs, and recheck any resulting cover-extent change. Record actual renderers, export fallback, and checks performed; a successful syntax parse alone is not a publication proof.

The user-supplied entry points were `https://khan.github.io/KaTeX/` and `https://mermaidjs.github.io/`. Use the official documentation linked above for maintained API guidance; recheck it when changing versions or relying on an unfamiliar feature.
