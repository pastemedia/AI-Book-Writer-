# AI Book Writer

AI Book Writer is a private workspace for taking a book from outline to proof. Write and revise chapters, design covers and interiors, and export files for print or ebook submission. Import an editable Omega Book Studio project or start with a book template.

[Public website](https://writer.omegaoffsetprinters.in/) · [Author sign-in](https://writer.omegaoffsetprinters.in/app) · [App release v0.2.0](https://github.com/pastemedia/AI-Book-Writer-/releases/tag/v0.2.0) · [Companion release](https://github.com/pastemedia/AI-Book-Writer-/releases/tag/companion-skills-v1.0.0) · [Self-hosting guide](DEPLOYMENT.md)

## Book workflow

| Step | What you can do |
| --- | --- |
| Plan | Start with a novel, nonfiction, textbook, cookbook, memoir, picture book, or poetry template. Set the book’s metadata, chapter order, and trim. |
| Write | Draft and revise in the visual or HTML editor. Apply reusable paragraph and character styles and recover offline chapter drafts. Use built-in Unicode keyboards for Meitei/Manipuri in Meitei Mayek and Bengali scripts. |
| Design | Set typography and margins. Build cover and interior artboards with GrapesJS, apply master pages, and link text frames across facing pages. |
| Proof and export | Review layout and preflight, then export a PDF proof, reflowable EPUB, Word document, editable HTML, cover JPEG, or edition package. Submit production files through your chosen publisher. |

In the hosted workspace, your account gives you access to your own books, assets, and proofs. For a new title, choose **New book → Book template**. To apply a preset to an existing book, use **Design → Interior → Interior style**. This updates typography and styling while retaining the book’s sections, trim, and custom CSS.

## Import an existing book

- **Word**. Choose **Import Word** to preview a `.docx` manuscript and split it into sections using heading levels. Export the manuscript again under **Publish → Microsoft Word**. WebP images are embedded as PNG and images retain their proportions.
- **Omega Book Studio**. Choose **Import Omega project** and select a `.zip` or `.obstudio` file with a `project.json` manifest. Review the cover, reading order, and trim before creating the book. Under **Publish**, use **Omega project ZIP** to export supported edits or **Original Omega package** to download the original file. [Omega package guide](docs/OMEGA_PROJECTS.md)
- **BookForge Studio**. Choose **Import BookForge** to create a new book from a `.ob` v0.1.0 export with metadata, ordered chapters, and print settings. Set the trim for your edition and recheck it if the source used bleed.

## Companion skills

**AI Book Writer Companion** bundles eight book skills with an AI Book Writer handoff skill. Use them for manuscript drafting and revision, cover and interior design, children’s books, comics and manga, cookbooks, serialized web novels, and NEP-aligned textbooks. The handoff skill helps validate editable Omega project ZIPs before you import them.

[Download the companion ZIP](https://github.com/pastemedia/AI-Book-Writer-/releases/download/companion-skills-v1.0.0/AI-Book-Writer-Companion-v1.0.0.zip) · [Browse all nine skills and installation instructions](companion-skills/README.md)

The MCP connection serves the nine companion workflows plus **Design Interactive Websites** and **Compose Layered Layouts**. Authors who connect to the app can use these workflows without installing the companion bundle. The standalone bundle remains available for work outside the app.

MCP clients receive workflow selection instructions at initialization. They can discover guidance with `list_skills`, load the skill and its references with `get_skill`, or open the skill resources and the `use_book_skill` prompt if their client supports them. For example, ask **“Load the book layout workflow and review the trim and typography of my book.”** The client controls when it reads and applies the guidance. Existing account authorization and author review apply to book actions.

## Run locally

Install Node.js 24 or newer. Install Chromium or a compatible browser for print previews, PDF proofs, Word image export, and MCP style validation. Run these commands from the repository root.

```sh
npm ci
npm run build
cp .env.example .env
npm start
```

Open the loopback workspace with the local development owner. On Windows, `Copy-Item .env.example .env` also works in PowerShell. Set `CHROMIUM_PATH` to the absolute path to your compatible browser executable if needed. For frontend development, run `npm run dev` in a second terminal. Vite proxies API requests to port 3000. [Local workspace](http://localhost:3000/app)

## Host privately and connect ChatGPT

Deploy the built app behind your HTTPS reverse proxy with a persistent `DATA_DIR`. Forward requests for the site, `/mcp`, and `/.well-known/oauth-protected-resource/mcp` to the Node server with their authorization headers intact. Disable buffering for MCP responses and avoid attaching a second login challenge to those MCP paths. Remove `BOOK_WRITER_DEV` and `MCP_DEV_TOKEN` for production.

- Set `PUBLIC_URL`, `BOOK_WRITER_USER`, and a long, unique `BOOK_WRITER_PASSWORD` for the private browser workspace.
- Configure a standards-compatible OAuth provider that supports the ChatGPT client registration flow, authorization code with PKCE, and signed JWT access tokens. Set `OAUTH_ISSUER` to the exact issuer shown in its OpenID discovery document, `OAUTH_AUDIENCE` to the API audience, and `OAUTH_OWNER_SUB` to your account’s stable subject. Configure the `books:edit` scope and allow it for your account. Use the MCP URL as the resource and API audience where the provider supports it.
- In a ChatGPT account with custom MCP apps enabled, add the HTTPS endpoint shown in **MCP connection** with OAuth. Try listing projects and requesting context before asking ChatGPT to draft. The preview URL provided by a development environment may require a separate platform sign-in. Use the deployed URL for the ChatGPT connection.
- Ask ChatGPT to look up the project and chapter, write semantic HTML, and submit it as a proposal. Open **AI review** to compare the proposal with the current manuscript and accept or reject it. A stale proposal can be accepted only after the current revision has been reviewed.
- Back up the SQLite database using SQLite’s online backup API or copy the data directory with the app stopped. Uploaded assets are included in the database.

## Accounts and book libraries

The bootstrap owner is created from `BOOK_WRITER_USER` and `BOOK_WRITER_PASSWORD` on first launch. Existing projects move into the owner’s library automatically. The existing owner profile and password persist across restarts.

Open your name in the header to edit your profile, default pen name, book language, and password. The owner can add author accounts under **Users**. Each author has a private library with their own books, assets, and proofs. Author login is provisioned by the owner. An optional OAuth subject on an author account maps ChatGPT MCP access to that author’s books. The bootstrap owner uses `OAUTH_OWNER_SUB`.

Local development can open as the owner on loopback with no configured password. Shared or production deployments require a password and HTTPS. See [production settings](DEPLOYMENT.md).

## Design and publish

Use **Design** to set trim and type, upload images with alternative text and credit, and place live text and images on the interior or cover. Save with **Save design**. Leaving with unsaved edits prompts before discarding them. If a newer design was saved elsewhere, the editor keeps your draft open and asks you to review the saved version. In **Page composition** or **Cover**, click or drag elements from the library onto the canvas. Use a layout preset to insert a group of editable elements on the current artboard. Place interior presets on pages with room for the new elements. In **Write**, use **Add block** for elements that should flow with the manuscript. Open **Write → Code (HTML)** to edit chapter source. **Design → Interior** contains the shared CSS editor, and **Page composition** contains the current page’s CSS editor. Use Ctrl/⌘+F to search and Ctrl/⌘+S to save. Page CSS is scoped to the artboard. Use `:scope` to target the page element itself. Use **Position figures and text** in the editor to reorder manuscript blocks. Chapter rows support drag and drop and Alt+Up/Down.

Enter the printer’s spine and bleed in **Cover** after saving the final interior settings. A subsequent manuscript or layout change invalidates earlier wrap confirmation. The editor flags displaced page overrides for reassignment. Oversized blocks appear in preflight so you can resize or split them. Export editable HTML, a typeset PDF proof, reflowable EPUB, front-cover JPEG, and an edition package for manual upload. Print proofs require the current platform template checks, color and font review, and visual inspection at the chosen trim before submission.

### AI design review and book design systems

Under **Design → Start design brief**, choose a cover, chapter opener, textbook, or recipe workflow and copy its brief to an authorized MCP client. The client can read the current artboard with `get_visual_artboard` and submit editable HTML/CSS with `propose_visual_artboard` using its returned target and revision. Open **Design review** to compare the saved and proposed artboards. Apply the proposal as submitted or open it in GrapesJS, edit it, and apply the edited version. A proposal based on a changed artboard requires a new review against the current revision.

For targeted MCP changes, use the numbered handles returned by `get_visual_artboard` and call `propose_visual_artboard_edits` with the same target and revision. An agent can edit text (including a direct text node inside formatted text), set individual CSS properties, replace an image with an existing book asset, reorder siblings, or remove an element. A batch uses the handles from the original revision and produces one proposal in **Design review**. Use `elementOffset` to inspect more handles when the response includes a `nextOffset`. Page proposals require a fresh submission when the page number, inherited master, or manuscript content on the page changes. Style edits are checked in the artboard preview before a proposal is created. For tables, apply text edits to cells or captions.

Under **Design → Interior → Book design system**, set the book’s fonts, palette, spacing, and artwork guidance. Choose **Save design** to use the system in the builder, previews, exports, and MCP context. Export and import the JSON system to reuse it in another book, or download `DESIGN.md` and `tokens.css` for an external workflow. The editorial cover and recipe templates expose common changes under **Layout controls** in the GrapesJS inspector.

### Reusable layouts and master pages

In **Page composition** or **Cover**, name a composition and choose **Save as layout**, then **Save design**. Use **Saved layouts** to insert an editable copy on another compatible artboard in the same book. Page layouts can also be used as starting points for masters.

In **Design → Master pages**, choose a scope and enable it. Chapter openers take priority over left or right pages, and the all-pages master fills in the rest. Add the running book title, section title, or page number as a movable element. Add master CSS for shared styling. **Save design** updates matching pages in the print preview, HTML, and PDF. Page-specific layers appear above their master layers. A custom page number replaces the default folio.

### Manuscript styles, facing pages, and text flow

Create named paragraph and character styles under **Design → Interior → Manuscript styles**. Save the design, then apply a style from the **Write** toolbar. Updating its definition changes every passage that uses it throughout the book. Named styles carry through to print, HTML, EPUB, and Word.

Choose left or right image wrap in **Write** before inserting an image, or select an existing image and change its wrap. Set one or two columns and the gap under **Design → Interior**. In **Page composition**, choose **Edit facing pages** to work on both pages of a spread. Use **Draw text frame**, enter the story in the first frame, then select an empty frame under **Next text frame**. Linked frames carry plain text across pages. The canvas and print preflight flag text that exceeds the final frame.

### Proof requests

With MCP connected, ask ChatGPT to request a book proof and check its status. It can request a PDF for the latest saved revision and report preflight results. Get the result from the private link or **Publish → Proof requests**. Approve manuscript proposals before requesting the edition you intend to proof. Publisher uploads are manual.

### GrapesJS Visual Layout Builder

Open **Design → Page composition**, **Master pages**, or **Cover**, then choose **Visual Layout Builder**. Add or drag blocks, insert images from the book's asset library, and edit styles using the inspector. Use **Free placement** for positioned elements and **Element attributes** to edit details such as image alternative text. Save the artboard to use the same layout in previews and HTML or PDF exports. Visual masters can include running book titles, section titles, and page numbers. Search or filter the block library by category, then click or drag a thumbnail to add it. Book elements include chapter headings, epigraphs, author bios, learning objectives, and timelines. Image blocks include captioned photos, portrait frames, and photo pairs. Double-click canvas text to format it. Select a table cell to add or remove rows and columns beside it, toggle a header, or choose grid lines, stripes, or horizontal rules. Select a list, timeline, learning-objectives block, or credits block to add or remove entries. **Preview artboard** hides the editing controls and guides. Use **Source** to edit HTML and CSS, open an HTML or artboard JSON file, or download the editable artboard source. Image references in the source use the current book’s asset library. Add a **Photo frame**, then click or drag a book image into it. Select the frame to choose a shape, zoom or pan the image, and adjust its crop. Ctrl/⌘-click to select multiple freely positioned layers in the same container, then use **Arrange** to align, distribute, group, or reorder them. Use **Lock layer** to prevent direct edits to a layer until it is unlocked. Authorized MCP clients can inspect saved artboard source with `get_visual_artboard`. Interior artboards sit within the print content area on the selected page. Place the artboard where its content has room alongside the manuscript and existing layers. Cover artboards are stored per panel and included in cover exports.

The app stores editable GrapesJS page data built from the same validated HTML and scoped CSS that it exports. GrapesJS Core is distributed under its BSD license. The license notice ships at `/licenses/grapesjs.txt`.

## Indian-language typing

In **Write → Visual → Indian language typing**, choose **Meitei / Manipuri — Meitei Mayek** or **Meitei / Manipuri — Bengali script** for the in-app Unicode character keyboard. You can also use your system input method or paste existing Unicode. Choose the matching script in **Plan** to set the book's language tag. HTML, print PDF, and EPUB use bundled Noto Meetei Mayek and Bengali fonts.

To test Pramukh IME, set `PRAMUKH_IME_FILES` to the absolute path of your licensed `pramukhime.js` outside this checkout and restart. The SDK runs in a separate typing tab with no network access, then inserts Unicode at the chapter cursor. With a compatible SDK, all 24 keyboard choices from the vendor selector are available, including separate Marathi scripts. The SDK's Bengali-script `manipuri` option is Bishnupriya Manipuri. Use the Meitei Bengali-script character keyboard for direct entry of Meitei in that script.

The Pramukh SDK is distributed separately. Use a license that covers your deployment before enabling it. The Unicode input and Noto fonts work independently of the SDK.

## Documentation and checks

- Follow the [author workflow](docs/AUTHOR_WORKFLOW.md) from book brief to submission.
- Review the [feature reference](docs/FEATURES.md) and [roadmap](docs/ROADMAP.md).
- Run `npm test` and `npm run build` when changing the app. With Chromium installed, set `BOOK_WRITER_TEST_RENDERER=1` to include renderer and export regression tests. For an export check, create an example book, download an EPUB and PDF proof, and confirm the project survives an app restart. Open an exported HTML ZIP through `index.html` and validate production EPUBs with EPUBCheck.

## License

The project does not specify a software license. Third-party components retain their own licenses. See the [GrapesJS notice](public/licenses/grapesjs.txt).
