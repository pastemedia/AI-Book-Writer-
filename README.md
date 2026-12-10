# AI Book Writer

AI Book Writer is an author workspace for planning, writing, designing, and preparing books for publication. Manuscript chapters use semantic HTML. Print layouts support editable pages, master pages, and linked assets.

[Project site](https://writer.omegaoffsetprinters.in/) · [Open the hosted workspace](https://writer.omegaoffsetprinters.in/app) · [Companion skills](companion-skills/README.md) · [Deployment guide](DEPLOYMENT.md) · [Roadmap](docs/ROADMAP.md)

## What you can do

- Start with a novel, nonfiction, textbook, cookbook, memoir, children’s picture book, or poetry template.
- Plan a book, import BookForge Studio `.ob` v0.1.0 projects, and revise chapters in visual and HTML editors.
- Review and import Omega Book Studio packages, then download an editable project ZIP or the original source.
- Set trim, margins, and typography. Use GrapesJS to compose pages and covers, and reuse designs with saved layouts and master pages.
- Type Meitei/Manipuri in Meitei Mayek or Bengali script with built-in Unicode keyboards.
- Generate PDF proofs, export EPUB and HTML, and package cover art and edition files for manual submission.
- Create private author libraries and optionally connect a ChatGPT client over MCP with OAuth for proposed edits and proof requests.

## Run locally

Install Node.js 24 or newer and Chromium, then clone this repository and run the following from its root:

```sh
npm ci
npm run build
cp .env.example .env
npm start
```

On PowerShell, use `Copy-Item .env.example .env` in place of `cp .env.example .env`. Open [localhost:3000/app](http://localhost:3000/app) and use the local development owner. Set `CHROMIUM_PATH` to the absolute path of your browser executable if needed. For frontend development, run `npm run dev` in a second terminal. Vite proxies API requests to port 3000.

Choose a **Book template** in **New book** to start with a suggested trim, typography, and editable sections. For an existing book, choose **Design → Interior → Interior style** and save to apply the template’s typography and styling while keeping the book’s sections, trim, and custom CSS.

Use **Import BookForge** for `.ob` v0.1.0 exports. That format carries metadata, ordered chapters, and print settings. Import creates a new project. Set trim explicitly for a new edition and recheck the original template if an imported book used bleed.

Use **Import Omega project** for manifest-based `.zip` and `.obstudio` packages. Review the cover, chapter order, and trim before importing. See the [Omega project workflow](docs/OMEGA_PROJECTS.md) for supported content and export behavior.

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

Use **Design** to set trim and type, upload images with alternative text and credit, and place live text and images on the interior or cover. In **Page composition** or **Cover**, click or drag elements from the library onto the canvas. Use a layout preset to insert a group of editable elements on the current artboard. Place interior presets on pages with room for the new elements. In **Write**, use **Add block** for elements that should flow with the manuscript. Open **Write → Code (HTML)** to edit chapter source. **Design → Interior** contains the shared CSS editor, and **Page composition** contains the current page’s CSS editor. Use Ctrl/⌘+F to search and Ctrl/⌘+S to save. Page CSS is scoped to the artboard. Use `:scope` to target the page element itself. Use **Position figures and text** in the editor to reorder manuscript blocks. Chapter rows support drag and drop and Alt+Up/Down.

Enter the printer’s spine and bleed in **Cover** after saving the final interior settings. A subsequent manuscript or layout change invalidates earlier wrap confirmation. The editor flags displaced page overrides for reassignment. Oversized blocks appear in preflight so you can resize or split them. Export editable HTML, a typeset PDF proof, reflowable EPUB, front-cover JPEG, and an edition package for manual upload. Print proofs require the current platform template checks, color and font review, and visual inspection at the chosen trim before submission.

### Reusable layouts and master pages

In **Page composition** or **Cover**, name a composition and choose **Save as layout**, then **Save design**. Use **Saved layouts** to insert an editable copy on another compatible artboard in the same book. Page layouts can also be used as starting points for masters.

In **Design → Master pages**, choose a scope and enable it. Chapter openers take priority over left or right pages, and the all-pages master fills in the rest. Add the running book title, section title, or page number as a movable element. Add master CSS for shared styling. **Save design** updates matching pages in the print preview, HTML, and PDF. Page-specific layers appear above their master layers. A custom page number replaces the default folio.

### Text flow and proof requests

Choose left or right image wrap in **Write** before inserting an image, or select an existing image and change its wrap. Set one or two columns and the gap under **Design → Interior**. In **Page composition**, select **Draw text frame** and drag its rectangle. Enter the frame text in the inspector. Overflow is outlined on the canvas and checked during interior preflight.

With MCP connected, ask ChatGPT to request a book proof and check its status. It can request a PDF for the latest saved revision and report preflight results. Get the result from the private link or **Publish → Proof requests**. Approve manuscript proposals before requesting the edition you intend to proof. Publisher uploads are manual.

### GrapesJS Visual Layout Builder

Open **Design → Page composition** or **Design → Cover**, then choose **Visual Layout Builder**. Add or drag blocks, insert images from the book's asset library, and edit styles using the inspector. Save the artboard to use the same layout in previews and HTML or PDF exports. Interior artboards sit within the print content area on the selected page. Place the artboard where its content has room alongside the manuscript and existing layers. Cover artboards are stored per panel and included in cover exports.

The app stores editable GrapesJS page data built from the same validated HTML and scoped CSS that it exports. GrapesJS Core is distributed under its BSD license. The license notice ships at `/licenses/grapesjs.txt`.

## Verify

Run `npm run build`, start the app, create an example book, and download an EPUB and PDF proof. Check that saved projects survive a restart. Open an exported HTML ZIP through its `index.html` and validate production EPUBs with EPUBCheck.

## Indian-language typing

In **Write → Visual → Indian language typing**, choose **Meitei / Manipuri — Meitei Mayek** or **Meitei / Manipuri — Bengali script** for the in-app Unicode character keyboard. You can also use your system input method or paste existing Unicode. Choose the matching script in **Plan** to set the book's language tag. HTML, print PDF, and EPUB use bundled Noto Meetei Mayek and Bengali fonts.

To test Pramukh IME, set `PRAMUKH_IME_FILES` to the absolute path of your licensed `pramukhime.js` outside this checkout and restart. The SDK runs in a separate typing tab with no network access, then inserts Unicode at the chapter cursor. With a compatible SDK, all 24 keyboard choices from the vendor selector are available, including separate Marathi scripts. The SDK's Bengali-script `manipuri` option is Bishnupriya Manipuri. Use the Meitei Bengali-script character keyboard for direct entry of Meitei in that script.

The Pramukh SDK is distributed separately. Use a license that covers your deployment before enabling it. The Unicode input and Noto fonts work independently of the SDK.

## License

The project does not specify a software license. Third-party components retain their own licenses. See the [GrapesJS notice](public/licenses/grapesjs.txt).
