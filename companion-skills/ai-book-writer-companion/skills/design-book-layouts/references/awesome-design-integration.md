# Awesome Design Skills: print and editorial adaptation

Use this reference at art-direction and redesign time. Apply it inside the parent skill's existing production workflow; it adds visual-system guidance, not a new output format or approval stage.

## Choose a direction

Preserve the current brief and any approved identity or genre system. For an unspecified general graphic-design direction, prefer the user's Swiss/editorial minimalism: clear grid, disciplined asymmetry, strong hierarchy, useful negative space and flat colour. This Swiss preference is a user adaptation, not an upstream preset. Avoid default gradients, shadows, ornaments and crowded composition. Let an explicit request for a different style take precedence.

Select one primary direction; combine a second only for a defined role, such as Bold headlines in an Editorial system.

| Reviewed upstream direction | Useful characteristics | Adaptation for this workflow |
| --- | --- | --- |
| Editorial | Reading hierarchy, serif typography, structured grids | Book pages, magazines and substantial copy; proof actual body type and measure |
| Minimal | Whitespace, clean type, restrained palette | General default for clear information and restrained layouts |
| Bold | Heavy display type, high contrast, strong hierarchy | Covers, posters and distance-viewed banners; use readable body type for details |
| Flat | Two-dimensional fields, clean typography, no 3D effects | Signage, icons, educational layouts and simple information graphics |
| Geometric | Precise shapes, consistent structure, clean type | Swiss/Bauhaus-inspired composition and SVG systems |
| Paper | Print-inspired restraint, clean serif/sans relationships | Reading editions; use actual paper white, not simulated texture by default |
| Premium | Precise spacing and refined modern typography | Product collateral, covers and formal presentation; no borrowed brand identity |
| Friendly | Approachable forms, soft colour fields | Children's and community material; keep fine text dark and readable |
| Storytelling | Narrative sequence combining images and copy | Illustrated books and narrative spreads; retain clear reading order |

## Define reusable values before composing

1. Record the design intent in one sentence in project notes. Define CSS custom properties for ink, paper, primary/accent colour, display/body/script font roles, type hierarchy, spacing, grid, rules and image treatment.
2. Reuse existing project tokens. Otherwise choose a short spacing progression and a type hierarchy in physical units for print or suitable relative units for screens. Treat the source's 4/8/12/16/24/32 spacing and desktop type scales as relationships, not universal print dimensions. Do not force an 8pt baseline onto book leading.
3. Use at most two main type families, with additional script companions as required. Upstream font suggestions include Inter, Open Sans, Gelasio, Archivo Black and Montserrat; select available licensed fonts with correct language coverage. Check real font files and supported weights rather than assuming the source's repeated 100–900 list exists. Restrict heavy/display faces to suitable short copy.
4. Assign text, figures, captions, folios, information blocks and other recurring elements consistent roles. For websites, include focus, interaction and responsive states; for static print, omit web controls, hover states, loading states and touch-target requirements.
5. Compose in HTML/CSS with live text, SVG graphics and separately placed raster assets. Retain the parent's SVG master or native packaging layers where required. Use compose-layered-layouts for independent overlapping elements when available. Preserve KaTeX/LaTeX for math, verified graphics for exact information and relevant licensed or generated image assets.

## Correct source defaults before use

Treat all upstream palettes as starting suggestions. They are not brand specifications, CMYK separations or accessibility certification. In particular, Bold pairs text #111827 with surface #111111; do not use that pair for readable copy. Resolve foreground/background combinations by measured contrast and a rendered proof. Use white or another verified light foreground on dark fields where the brief permits. Use pale Friendly colours as backgrounds rather than fine text on white.

For Omega work, retrieve the user's current approved logo and preserve its original colours, proportions and clear space. A preset never authorizes recolouring or redrawing it. Do not infer a current logo version solely from a remembered filename.

Do not import source UI status colours, rounded cards, motion, web headers, sample brand marks or CLI installation steps into a print job by default. Do not claim every style in the upstream collection is installed. Other styles may be reviewed on demand when the user requests them; do not run downloaded code or replace this adapted reference automatically.

## Verify the delivered composition

- Compare final names, dates, numbers, local-language glyphs and mandatory copy with source content; preserve content during visual redesign.
- Render with loaded fonts and images. Inspect hierarchy at thumbnail scale and the smallest text at actual reading size or intended viewing distance.
- Recompose each aspect ratio. Check image crops, layer collisions, clipping, overflow, contrast and brand clear space in the actual export.
- Follow the parent's trim, bleed, binding, folding, finishing, effective-resolution and colour checks. A browser PDF is not automatically CMYK, PDF/X, accessible or print-ready.
- Use semantic HTML and meaningful alternatives for digital reading. Test any accessibility claim; do not inherit a WCAG claim from a style file.
- Deliver the requested finished artwork and formats, not the upstream design-guideline report structure. Keep token notes and source attribution outside reader-facing content unless a licence requires a visible credit.

## Provenance

Adapted from bergside/awesome-design-skills, reviewed 2026-11-30, revision f631a09b4fcc0166f2e2c1a8c81906ef680c57e8. These are locally adapted print/editorial directions. The upstream files principally describe web design-system authoring.

- editorial: [SKILL.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/editorial/SKILL.md) and [DESIGN.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/editorial/DESIGN.md).
- minimal: [SKILL.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/minimal/SKILL.md) and [DESIGN.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/minimal/DESIGN.md).
- bold: [SKILL.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/bold/SKILL.md) and [DESIGN.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/bold/DESIGN.md).
- flat: [SKILL.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/flat/SKILL.md) and [DESIGN.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/flat/DESIGN.md).
- paper: [SKILL.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/paper/SKILL.md) and [DESIGN.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/paper/DESIGN.md).
- storytelling: [SKILL.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/storytelling/SKILL.md) and [DESIGN.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/storytelling/DESIGN.md).
- geometric: [SKILL.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/geometric/SKILL.md) and [DESIGN.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/geometric/DESIGN.md).
- premium: [SKILL.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/premium/SKILL.md) and [DESIGN.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/premium/DESIGN.md).
- friendly: [SKILL.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/friendly/SKILL.md) and [DESIGN.md](https://github.com/bergside/awesome-design-skills/blob/f631a09b4fcc0166f2e2c1a8c81906ef680c57e8/skills/friendly/DESIGN.md).

Retain `awesome-design-LICENSE.txt` with redistributed adaptations. The upstream MIT licence does not license separately sourced fonts, photographs, logos or stock illustrations.

## Application in design-book-layouts

Start with Editorial or Minimal for sustained reading. Define body type, leading, measure, inside/outside margins, caption styles and chapter rhythm; inspect a chapter opener, normal spread, long table, notes and multilingual/equation page. Use the body leading as the baseline seed rather than copying the upstream 8pt grid. Keep folios, contents, references and final pagination synchronized.
