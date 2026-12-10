# Visual Production Reference

## Contents

1. Visual bible
2. Character continuity
3. Environment continuity
4. Art direction
5. Prompt construction
6. Generation workflow
7. Corrections and ethics

## 1. Visual bible

Define:

- line quality: clean, rough, brushy, geometric, variable
- rendering: flat, screentone, cel, painterly, limited-value
- shape language by character/faction
- value structure and palette roles
- texture rules
- camera tendencies
- background density
- emotional symbols and recurring motifs
- border, gutter, balloon, and SFX language

Describe observable traits rather than naming a living artist.

## 2. Character continuity

Create canonical model sheets before sequential art. Include:

- front, 3/4, profile, rear
- neutral full-body proportions
- face anchors and feature spacing
- hair mass and parting
- height comparison
- hands, footwear, accessories
- expression range
- costume states with front/back details
- palette or grayscale value keys

Record immutable and scene-variable attributes separately. Use an asset state table:

| ID | Immutable anchors | Current costume/prop | Injury/dirt | Last verified scene |
|---|---|---|---|---|

Never rely on “same character” alone in a standalone generation prompt.

## 3. Environment continuity

For recurring locations create:

- plan or orientation map
- exterior and interior establishing views
- cardinal light direction
- door/window/stair relationships
- landmark props
- materials, wear, signage, season, and weather
- scale references

Lock camera geography for action-heavy sequences.

## 4. Art direction

Construct a style statement from:

- medium and mark-making
- realism/stylization level
- anatomy and facial simplification
- line hierarchy
- black/white balance
- palette and saturation
- background treatment
- lighting
- panel-edge behavior
- cultural and material references

Example: “Expressive ink line with controlled dry-brush texture, simplified but anatomically credible faces, deep spotted blacks, restrained two-tone accent palette, architectural backgrounds on establishing panels, minimal backgrounds for emotional close-ups.”

## 5. Prompt construction

Every independent panel prompt should specify:

1. project and panel ID
2. canonical character anchors
3. exact costume and prop state
4. visible action at one instant
5. emotion through face and body
6. location and time
7. shot size, angle, lens feel, and camera position
8. foreground/midground/background arrangement
9. gaze and motion direction consistent with reading order
10. light, value, palette, and rendering
11. intended lettering-safe area
12. crop/aspect ratio
13. exclusions and continuity locks

Do not ask the image model to render final dialogue, small signage, or exact page typography.

## 6. Generation workflow

1. Generate and approve canonical characters.
2. Generate recurring locations and props.
3. Produce low-detail composition passes.
4. Check reading direction, identity, pose, hands, and geography.
5. Generate or refine panels.
6. Correct individual panels before page assembly.
7. Add lettering and graphic symbols separately.
8. Apply consistent tonal/color treatment.
9. Inspect the assembled page at final size.

For multi-panel generation, separate panels clearly and expect greater identity drift. Prefer generating panels individually when continuity or detail matters.

## 7. Corrections and ethics

Check:

- face and body identity
- finger count, grip, limb articulation, and contact physics
- costume closures, patterns, jewelry, and logos
- text-like artifacts
- perspective, scale, reflections, and shadows
- cultural accuracy and respectful representation
- violence, sexual content, and age presentation against the intended rating

Do not infer real-person consent or identity. For supplied reference images, preserve only the requested traits and avoid unauthorized sensitive transformations. Use licensed, public-domain, original, or properly sourced assets.
