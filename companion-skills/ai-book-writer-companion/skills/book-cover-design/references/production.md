# Cover production reference

Use only sections relevant to the requested format. Printer-specific requirements override examples. Check current official pages before platform-specific final export.

## Contents

- 28–33: Geometry, bleed, identifiers, and finishing
- 35–37: Layers, naming, and version control
- 41–43: Preflight, PDF standards, and proofs
- 44–45: Digital covers
- 49: Print specification sheet
- 52–53: Omega commercial print and institutional covers
- 54–55: Standards and source links

## 28. Cover Geometry

### 28.1 Generic paperback spread

Use only as a conceptual formula:

```text
spread_width =
  back_trim_width
  + spine_width
  + front_trim_width
  + left_bleed
  + right_bleed

spread_height =
  trim_height
  + top_bleed
  + bottom_bleed
```

The actual printer template controls the result.

### 28.2 Generic spine model

```text
spine_width = (page_count / 2) × leaf_caliper + printer_binding_allowance
```

This leaf-caliper model is illustrative, not a KDP production formula. A leaf has two printed pages; GSM does not establish caliper. Some suppliers use PPI, paper family, binding, rounding rules, or other production data. Do not apply a generic model without confirming how the selected
printer defines caliper and page count.

### 28.3 Hardcover and jacket geometry

Hardcover calculations may include:

- board width and height;
- spine board;
- hinge or joint;
- square;
- wrap or turn-in;
- case material thickness;
- head and tail allowances;
- jacket spine;
- flap widths;
- fold tolerances.

Always use the printer's hardcover or jacket template. A paperback spread cannot simply
be enlarged into a hardcover case.

## 29. Bleed

Use the printer's required bleed. A common POD requirement is approximately
0.125 inch / 3.2 mm on applicable outside edges, but this is not universal.

Rules:

- backgrounds and full-bleed images must extend to the bleed edge;
- do not enlarge the whole design at export as a substitute for proper bleed;
- keep important elements within safe zones;
- verify whether crop marks are wanted;
- many POD platforms want a correctly sized cover PDF without extra marks beyond their
  template; commercial printers may request different marks.

## 30. Safety and Variance

Allow for normal trim and binding movement.

- Protect title, author name, logos, faces, and borders.
- Avoid thin borders close to trim because small shifts become visually obvious.
- Avoid continuing a precise line across spine edges unless the design tolerates movement.
- Do not place a face or crucial symbol exactly on a hinge or fold.
- Treat template-safe areas as minimums, not aesthetic targets.

## 31. Barcode and ISBN

Use an ISBN for the correct title, edition, and format. A paperback, hardcover, and eBook
may require distinct identifiers according to the publisher's ISBN policy and distribution
method.

Barcode rules:

- use the final valid ISBN/GTIN;
- use a proper EAN-13/Bookland barcode when required;
- preserve supplied proportions;
- preserve quiet zones;
- use dark bars on a light, uniform background;
- do not place it over detailed photography, gradients, metallic foil, embossing, or
  uneven texture;
- do not stretch, compress, skew, rotate, trace, redraw, or decorate it;
- keep it clear of trim, fold, hinge, and wrap;
- test with more than one scanner or scanning app;
- verify the human-readable digits;
- verify any price add-on separately;
- never use a screenshot when a vector or high-resolution generated barcode is available.

## 32. QR Codes

- use a verified permanent destination;
- keep sufficient quiet zone;
- use high contrast;
- do not over-style finder patterns;
- test at final printed size and on the intended stock/finish;
- provide a human-readable fallback URL when appropriate;
- do not place a QR code beside a barcode so closely that scanning becomes unreliable.

## 33. Finishing

Design finishing as part of the concept, not as an afterthought.

### Lamination

- matte: subdued, tactile, may reduce apparent contrast;
- gloss: stronger saturation and reflections;
- anti-scuff or soft-touch: premium feel but may affect cost and foil/adhesion behavior.

### Spot UV

Use on meaningful shapes, title, symbol, or texture. Avoid tiny details and areas where
registration variation would be obvious.

### Foil

Use vector shapes and printer-approved minimum stroke/gap. Confirm trapping, foil stock,
lamination sequence, and whether foil is applied before or after other processes.

### Emboss/deboss

Confirm die limits, depth, board, stock, grain, and proximity to folds. Prepare a separate
spot plate.

### Die cuts

Protect structural integrity and keep text away from cut lines. Produce a dedicated,
clearly named dieline layer using the printer's spot color and overprint convention.

## 35. Layer Structure

Recommended source-file layers:

1. `NOTES_DO_NOT_PRINT`
2. `PRINTER_TEMPLATE_DO_NOT_PRINT`
3. `DIELINES_FINISHING`
4. `TYPOGRAPHY`
5. `LOGOS_IDENTIFIERS`
6. `ILLUSTRATION_VECTOR`
7. `IMAGERY`
8. `BACKGROUND`
9. `PROOF_MARKS_OPTIONAL`

Lock and clearly label non-printing template layers. Confirm they are disabled before
final export unless the printer explicitly requires them.

## 36. File Naming

Use controlled names:

```text
BookTitle_Cover_Format_Trim_PageCount_Version_Date.ext
```

Example:

```text
PrinciplesOfAccounting_PB_6x9_384pp_v07_2026-07-13.indd
PrinciplesOfAccounting_PB_6x9_384pp_PRINT_PDFX4_v07.pdf
PrinciplesOfAccounting_EBOOK_RGB_1800x2700_v07.jpg
```

Never use ambiguous names such as `final2-new-latest.pdf`.

## 37. Version Control

Maintain:

- concept version;
- editorial revision;
- geometry revision;
- production revision;
- approval status.

A page-count change may change the spine and therefore invalidate the complete wrap.
Rebuild from the latest template after final page count.

## 41. Print Preflight Checklist

### Document

- correct full-spread dimensions;
- correct trim, bleed, and page boxes;
- current printer template;
- no accidental marks or non-printing notes;
- no unintended blank or white strips at bleed;
- correct front/back orientation;
- correct spine direction and centering;
- correct folds, flaps, hinge, wrap, and turn-in.

### Text and metadata

- title, subtitle, author, contributors, edition, and series verified;
- back-cover copy proofread;
- no hidden overset text;
- all scripts and glyphs verified;
- fonts embedded or handled as requested;
- small black text uses printer-approved black;
- no accidental faux styles.

### Images and vectors

- effective resolution acceptable at final size;
- logos and line art remain vector where possible;
- no missing links;
- no watermarks or placeholders;
- no unexpected transparency flattening artifacts;
- no thin white seams;
- no unintended hairlines;
- clipping paths and masks render correctly.

### Color for the selected print workflow

- correct output intent or printer-requested color space;
- spot colors named and separated correctly;
- unused spots removed;
- overprint white detected and corrected;
- overprint black reviewed;
- total area coverage checked;
- rich black restricted to suitable objects;
- grayscale elements are truly neutral when required.

### Barcode and QR, when included

- final correct number;
- human-readable digits verified;
- quiet zone preserved;
- high contrast and calm background;
- final size acceptable;
- scan tested from proof;
- not placed in trim, fold, hinge, or wrap risk zone.

### Export

- printer-requested PDF preset;
- PDF/X version accepted by printer;
- bleed included;
- marks included only when requested;
- fonts embedded;
- no security restrictions;
- transparency handled according to PDF standard;
- file opens correctly in a second PDF viewer;
- Acrobat Output Preview and Preflight reviewed where available.

## 42. PDF Standard Decision

Use the printer's requested PDF standard.

General guidance:

- **PDF/X-4** is suitable for modern color-managed workflows and supports live
  transparency, managed RGB, CMYK, grayscale, and spot colors.
- **PDF/X-1a** may be requested by older or strictly CMYK/spot workflows and requires
  transparency flattening.
- Do not convert blindly. Use the destination printer's profile and instructions.
- Validate the exported PDF using a relevant preflight profile, not only by visual
  inspection.

## 43. Proof Types

Use as many as risk and budget justify:

- soft proof with output simulation;
- calibrated monitor review;
- laser or digital imposition proof;
- contract color proof;
- printed cover dummy;
- folded and wrapped hardcover/jacket dummy;
- barcode and QR scan test;
- finish sample for foil, UV, emboss, lamination, or specialty stock.

A screen mockup is not a manufacturing proof.

## 44. eBook Front Cover

An eBook marketing image is front-only. Do not include spine, back cover, barcode, crop
marks, or a 3D book mockup.

Rules:

- use portrait orientation unless the platform states otherwise;
- export RGB;
- use a high-quality JPEG or PNG as accepted by the platform;
- keep title and author legible at thumbnail size;
- do not upscale a poor image merely to satisfy pixel dimensions;
- match the printed edition's identity while adapting details for small screens;
- verify current platform requirements immediately before delivery.

## 45. Platform-Specific Handling

Platform specifications change. Before final delivery, verify:

- accepted file types;
- minimum and maximum pixel dimensions;
- file-size limit;
- RGB/profile requirement;
- aspect ratio;
- whether metadata must exactly match cover text;
- whether setup shots, borders, 3D mockups, or duplicate covers are prohibited.

Keep separate print and digital masters.

## 49. Print Specification Sheet

Provide a concise specification sheet with final print artwork; omit fields not applicable to the format:

```yaml
title:
format:
trim_size:
spread_size:
page_count:
paper:
binding:
spine_width:
bleed:
safe_zone:
hinge_flap_wrap:
printing_process:
color_condition:
finishing:
barcode:
pdf_standard:
source_application:
version:
approval_date:
```

## 52. Local Commercial-Print Workflow

For jobs produced through a local offset or digital press:

1. confirm final trim, quantity, binding, paper GSM, lamination, and finishing;
2. make a physical dummy when spine or wrap accuracy is important;
3. measure actual bound bulk when paper caliper data is unreliable;
4. account for lamination thickness, board, hinge, and binding behavior;
5. obtain production approval from prepress and binding, not only from the client;
6. keep a printer-imposed working file separate from the publisher's clean cover master;
7. archive the approved PDF, source, links, fonts, plates/finish separations, and proof;
8. record any press-specific correction for repeat orders.

## 53. Textbooks and Institutional Covers

For school, college, government, and institutional covers:

- prioritize subject, class/course, edition, board/university, and institution;
- use exact approved names and emblems;
- keep emblem proportions unchanged;
- avoid decorative seals that resemble official marks;
- support bilingual or local-language hierarchy clearly;
- reserve a stable area for class, volume, module, or course coding;
- build a repeatable series system;
- plan for durable lamination and handling;
- preserve editable text for annual edition changes;
- verify that back-cover identifiers and procurement text are correct.

## 54. Authoritative Basis

Use the following organizations and platforms as authoritative source routes. Historical source notes are not evidence that every current rule has been checked:

- Amazon Kindle Direct Publishing: print cover calculator, paperback/hardcover cover
  requirements, bleed and submission guidance.
- IngramSpark: cover template generator, file creation guide, spine safety, trim and
  file requirements.
- GS1: barcode standards, EAN/UPC human-readable digits, contrast and quiet-zone
  principles.
- International ISBN Agency: ISBN structure and use as an identifier for title, edition,
  and format.
- Adobe: InDesign/Illustrator marks and bleed, effective resolution, Acrobat Output
  Preview, color/ink management, and Preflight.
- PDF Association and Ghent Workgroup: PDF/X standards and modern PDF/X-4 production
  workflow.
- Apple Books and Kobo Writing Life: digital cover-art size, RGB, format, quality,
  front-only, and storefront guidance.

Because platform specifications and printer requirements can change, re-check the
selected platform and printer before every final export.

## 55. Reference URLs

- https://kdp.amazon.com/cover-calculator
- https://kdp.amazon.com/help/topic/G201953020
- https://kdp.amazon.com/help/topic/G201857950
- https://myaccount.ingramspark.com/Portal/Tools/CoverTemplateGenerator
- https://www.ingramspark.com/hubfs/downloads/file-creation-guide.pdf
- https://www.gs1.org/standards/barcodes
- https://www.gs1.org/standards/barcodes/10-steps-to-barcode-your-product/english
- https://www.isbn-international.org/content/what-isbn/10
- https://helpx.adobe.com/indesign/using/printers-marks-bleeds.html
- https://helpx.adobe.com/indesign/desktop/troubleshoot/file-and-output-issues/pixelated-graphics.html
- https://helpx.adobe.com/acrobat/using/analyzing-documents-preflight-tool-acrobat.html
- https://helpx.adobe.com/acrobat/using/previewing-output-acrobat-pro.html
- https://pdfa.org/resource/iso-15930-pdfx/
- https://gwg.org/pdf-x-workflow/
- https://help.apple.com/itc/applebooksstoreformatting/en.lproj/static.html
- https://kobowritinglife.zendesk.com/hc/en-us/articles/360059385711-Cover-Image-Tips
