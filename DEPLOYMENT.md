# Deploy AI Book Writer

The source starts with an empty project library. Set up your own owner account and give the app a private directory for its SQLite database, assets, and proofs.

## Managed Node.js hosting

Select Express with Node.js 24, `npm run build` as the build script, and `server/index.js` as the entry point. Preserve the generated `dist` directory alongside the server source and production dependencies.

Set these variables in your host’s application settings:

| Variable | Value |
| --- | --- |
| `PUBLIC_URL` | The app's public HTTPS URL |
| `BOOK_WRITER_USER` | The initial owner username, such as `author` |
| `BOOK_WRITER_PASSWORD` | A unique password with at least 20 characters |
| `DATA_DIR` | A private, writable directory outside the document root that survives redeployment |
| `CHROMIUM_PATH` | Absolute path to Chromium when you provide the browser separately |
| `BOOK_WRITER_BUNDLED_CHROMIUM` | Set to `1` on compatible managed Linux hosts to use bundled Chromium |

The hosting platform can set `PORT`. Leave development and preview switches unset in production. Test actual PDF generation before inviting authors. The bundled renderer runs one print job at a time on shared hosting and may substitute typefaces unavailable on the server.

## VPS

On a server with Docker Compose, set `WRITER_DOMAIN`, `BOOK_WRITER_USER`, and `BOOK_WRITER_PASSWORD` in a private `.env` beside `compose.yaml`. Run `docker compose up -d --build`. Caddy uses ports 80 and 443 for your domain. If those ports already have a reverse proxy, route the writer hostname through it. Preserve the named `writer_data` volume across app updates.

Point the app hostname at the chosen server. Back up the current database before moving any existing deployment.

## Verify

Check HTTPS, sign in as owner, create a disposable book, and generate a PDF proof. Configure OAuth issuer, audience, and account subject separately to enable ChatGPT MCP. Check the protected-resource discovery endpoint after doing so and verify that ChatGPT sees only the connected author's projects.
