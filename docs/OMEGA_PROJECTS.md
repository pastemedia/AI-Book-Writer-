# Omega project packages

In **Your books**, choose **Import Omega project**. Select a ZIP or OBSTUDIO archive with a UTF-8 `project.json` manifest using Omega Book Studio schema version 1.0. The manifest can sit at the root of the archive or in its single enclosing folder. Review its trim, reading order, and any adaptation notices before choosing **Import as a new book**.

The workspace accepts fixed and flowing HTML entries in explicit reading order. Fixed entries occupy one page in the interior proof. Flow entries paginate using the book's print settings. The import supports trim from 70 × 70 mm to 600 × 700 mm. Choose whether the cover should appear in the editable book and interior PDF. An omitted cover remains in the original and in the exported source package.

Supported local PNG, JPEG, WebP, and geometric SVG illustrations appear in the editor and proofs. SVGs are rasterized for the workspace copy and preserved in the source. The proof uses compatible linked CSS. Scripts, embedded pages, complex SVG, external resources, and unsupported CSS can stay in the source archive without running in the app. Review preflight and page appearance before print. Interior PDFs are ordinary proofs at trim size. The manifest's bleed value is retained for use in a desktop or prepress workflow.

Under **Publish**, choose **Original Omega package** to retrieve the file exactly as uploaded. Choose **Omega project ZIP** to export the current book metadata, reading order, and saved manuscript changes. Unchanged source files keep their original bytes. When you edit a supported chapter, the export replaces its HTML body with the workspace version and preserves an explicit head and original stylesheet references. Newly added manuscript images are included as local files. Artwork composed in the web canvas remains available through the existing editable HTML and edition exports.

Package limits are 8 MB compressed, 32 MB expanded, 1,000 entries, and 500 ordered HTML files. The importer rejects missing manifests, unsafe paths, encrypted files, and ambiguous or duplicate entries. All imported books belong to the account's private library.
