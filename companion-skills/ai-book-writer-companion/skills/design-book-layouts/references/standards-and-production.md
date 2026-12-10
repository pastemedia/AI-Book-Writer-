# Standards and production reference

## Contents

1. Standards map
2. Size and geometry
3. Binding and cover geometry
4. Images and color
5. PDF and accessibility
6. Preflight

## 1. Standards map

Verify current editions and printer requirements at execution time.

| Area | Standard/guidance | Use |
|---|---|---|
| Paper sizes | ISO 216 | A/B trimmed paper sizes; not a universal book-trim mandate |
| Book identifier | ISO 2108 | ISBN assignment and metadata; each separately available product form/edition may require its own ISBN |
| Print exchange | ISO 15930 family | PDF/X; PDF/X-4 is a practical modern default only when the printer accepts it |
| Offset process | ISO 12647-2 | Process parameters and output conditions for four-color offset lithography |
| PDF accessibility | ISO 14289 (PDF/UA) | Tagged, accessible PDF requirements; verify validator and assistive-technology behavior |
| Digital accessibility | WCAG 2.2 | Contrast and non-color cues; normal text 4.5:1, large text 3:1 at AA |
| Metadata | ISO 15836 / Dublin Core | Descriptive metadata where requested |

Primary references:

- ISO 216: https://www.iso.org/standard/36631.html
- ISO 2108: https://www.iso.org/standard/65483.html
- ISO 15930-7 (PDF/X-4): https://www.iso.org/standard/55843.html
- ISO 15930-9 (PDF/X-6): https://www.iso.org/standard/77103.html
- ISO 12647-2: https://www.iso.org/standard/57833.html
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- Adobe bleed guidance: https://helpx.adobe.com/indesign/using/printers-marks-bleeds.html

## 2. Size and geometry

Record all dimensions in mm and optionally points. `1 in = 25.4 mm`; `1 pt = 1/72 in`.

Common starting trims—not mandates:

| Use | Typical trims |
|---|---|
| Mass-market/compact fiction | 110 × 178, 129 × 198 mm |
| Trade fiction/nonfiction | 140 × 216, 152 × 229 mm |
| Academic/manual | 156 × 234, 170 × 244 mm |
| Textbook/workbook | 170 × 244, 190 × 246, A4 |
| Art/photography | project-specific, often 210 × 280 mm or larger |

Ask the printer/distributor for supported trims. Optimize against press sheet, grain direction, binding, postage, and shelf standards.

Bleed is artwork beyond trim. Use the printer value; 3 mm is common, while some markets request 0.125 in (3.175 mm). Safe area is inside trim and depends on cutting tolerance and binding; start around 5–8 mm for non-binding edges and increase near the spine, but label this provisional.

### KDP interior geometry

Checked 2026-09-08; reopen the [official trim, bleed, and margin guidance](https://kdp.amazon.com/help/topic/GVBQ3CMEQW3W2VL6) for the actual edition. For an interior with bleed, add 0.125 inch to page width and 0.25 inch to height, extending artwork at the outside, top, and bottom. The outside edge alternates with page parity; do not add symmetrical inside bleed by habit. One bleed page requires the whole interior file to use the bleed page size. With no bleed, page size equals trim. Confirm page-count-dependent inside margins after pagination and inspect the final geometry rather than assuming software gutter fields work identically.

## 3. Binding and cover geometry

| Binding | Layout consequence |
|---|---|
| Saddle stitch | Page count usually multiple of four; account for creep; avoid critical crossovers |
| Perfect bound | Allow hinge/inside loss; spine depends on final extent and caliper |
| Case bound | Add hinge, joint, board, turn-in, and endpaper specifications from binder |
| Spiral/Wiro | Add punch clearance; avoid content in punch zone |
| Lay-flat | Confirm special hinge and crossover behavior |

Never estimate a production spine from page count alone. Use the printer formula, commonly based on leaf count × paper caliper, plus their binding allowance. Covers require separate templates for spine, hinges, flaps, turn-ins, and barcode clear zones.

## 4. Images and color

- Use effective resolution at final placed size. Typical targets: 300 ppi for continuous-tone images; 600–1200 ppi for 1-bit line art. Printer specification wins.
- Avoid gratuitous resampling. Inspect sharpening, compression, transparency, overprint, thin rules, and small reversed text.
- Work color-managed. Preserve profiles during editing, convert at the defined output stage, and set the correct output intent.
- Use CMYK/spot for conventional process workflows as specified. PDF/X-4 may preserve managed RGB and transparency if the printer's RIP and workflow support it.
- Use spot colors only when they will print as separate inks. Check spot names and alternate color values.
- Confirm total area coverage, minimum tint, minimum rule, and small-type limits with the printer.
- Distinguish additive RGB screen color from subtractive CMYK print color. Expect gamut compression; use contract proofing for critical color.

## 5. PDF and accessibility

For print, prefer the printer's PDF preset. If none is supplied, propose PDF/X-4 with embedded fonts, output intent, bleed, and live transparency, then obtain acceptance. Use PDF/X-1a only for workflows that explicitly require flattened CMYK/spot files.

For accessible PDF/digital editions:

- preserve semantic heading order, paragraphs, lists, tables, captions, notes, and reading order;
- set document language and meaningful title/metadata;
- add useful alt text or mark decorative images as artifacts;
- use real text, bookmarks, tagged links, table headers, and logical navigation;
- avoid color-only meaning and meet WCAG contrast targets;
- test keyboard/reading order, reflow, zoom, text extraction, and a screen reader;
- validate with an appropriate PDF/UA or EPUB checker, but do not equate a validator pass with complete usability.

Print and accessible screen PDFs may need separate exports because crop marks, fixed colors, reading order, and production metadata serve different needs.

## 6. Preflight

Check:

- final trim, orientation, page count, blank pages, bleed, safe zones, and cover geometry;
- missing/modified links, effective PPI, color spaces, spot colors, TAC, profiles, and output intent;
- missing/substituted fonts, embedding rights, overset text, unintended faux styles, and unsupported glyphs;
- transparency, overprint preview, knockout/overprint errors, white overprint, hairlines, and rich-black small text;
- crop/registration marks, slug, barcode, ISBN, price, and legal text only where required;
- PDF box definitions: MediaBox, TrimBox, BleedBox, CropBox;
- PDF/X or PDF/UA conformance as promised;
- rendered page-by-page visual QA and a physical proof or folded dummy for high-risk jobs.
