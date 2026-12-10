# Equations and diagrams in book manuscripts

Use [KaTeX](https://katex.org/docs/api.html) for mathematical notation and [Mermaid](https://mermaid.js.org/config/usage.html) for structured relationships when these improve explanation. Keep ordinary narrative flowing; do not insert visual material merely because a renderer is available.

## Authoring convention

Keep inline math in `$...$` and display math in `$$...$$` on separate lines, or preserve an established supported convention. Protect math from HTML escaping errors and legacy Markdown parsing and keep literal currency unambiguous. Use KaTeX-supported commands for HTML. Use a LaTeX engine when the target is TeX-native or the notation requires unsupported commands or packages. Preserve the editable source with either approach. In every edition, define symbols, units, assumptions, and domain restrictions beside the expression. Verify worked examples and answers independently, including rounding and edge cases.

For example, introduce arithmetic mean before displaying it:

```text
For n observations, the arithmetic mean is:

$$
\bar{x} = \frac{1}{n}\sum_{i=1}^{n}x_i, \qquad n > 0.
$$

Here, x_i is the ith observation and n is the number of observations.
```

Store editable Mermaid source in a `.mmd` file and link the rendered SVG from an HTML figure with a stable ID and caption. Use short labels, quote labels with punctuation, and avoid HTML labels, click directives, and per-diagram configuration. Choose a top-down layout or split the figure if more than five nodes would run across the page. For example:

````text
```mermaid
flowchart TD
    accTitle: Checking a worked solution
    accDescr: Verify the calculation, repair errors, and explain a correct result.
    A[Calculate] --> B{Result verified?}
    B -->|Yes| C[Explain the result]
    B -->|No| D[Review each step]
    D --> A
```
Figure 3.1. Recheck the calculation before explaining the result.
````

Choose relationships, branching decisions, sequences, hierarchies, or timelines where the visual structure matters. Use a table for exact mappings, a plotting tool for precise numerical charts, and suitable artwork or mapping tools for illustrations and geographic maps. State the meaning of arrows and label branches explicitly. Do not imply causation or certainty unsupported by the text.

## Editorial control and continuation

- Track equation/figure IDs, canonical source, chapter placement, captions, explanations, permissions or data sources, and render status in the project record.
- Preserve all source blocks when continuing or editing; update references and dependent answers after any change. Keep author-only plot, family, faction, or continuity diagrams separate from the reader manuscript unless their inclusion is wanted.
- Check the notation and diagram against the surrounding argument. Syntax validation does not prove that arithmetic, chronology, a causal link, or an answer key is correct.
- Match complexity to the reader. Explain a formula in ordinary language and connect worked steps to the concept being taught. For younger readers, favor concrete representations over unnecessary symbolic abstraction.

## Production handoff

Pass editable TeX and Mermaid source, macro definitions, stable references, captions/alt text, and target placement to the book-layout workflow. Read that skill's KaTeX and Mermaid production reference when available. Render using tested, pinned dependencies and locally available fonts/styles; validate syntax and inspect the final physical size. Retain source alongside any static SVG, PDF, or PNG asset.

For print, render before final pagination and check every equation and diagram for clipping, broken notation, missing labels, small type, and grayscale legibility. For EPUB/Kindle, pre-render or use supported semantic math with verified text alternatives; do not assume the reader runs JavaScript. Confirm current target requirements and preview the actual edition. HTML MathML does not by itself establish accessible PDF or ebook output.

Do not deliver unintended raw TeX, Mermaid code, or an error image in place of finished typesetting. If source code is the subject of the book, label the intentional code example separately from its rendered demonstration. If the renderer is unavailable, preserve source, use a verified equivalent route where feasible, and report which check remains unperformed.
