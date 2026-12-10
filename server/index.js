import packageInfo from '../package.json' with { type: 'json' }
import { artboardEdits, editArtboardSource, inspectArtboardElements } from './artboard-edit.js'
import { prepareArtboardSource } from './artboard-source.js'
import { designBrief } from '../shared/design-system.js'
import {
  artboardReadTarget, artboardSnapshot, artboardSource, designProposalSummary,
  findDesignProposal, proposalTarget, proposeArtboard, reviewArtboard,
} from './design-review.js'
import { masterScopes } from '../shared/master-pages.js'
import { registerSkillWorkflows, skillCatalog, skillInstructions, skillRouting } from './mcp-skills.js'
import { readWord, importWord } from './manuscript.js'
import { asAccount } from './account-context.js'
import {
  beginSession,
  changePassword,
  createMember,
  endSession,
  login,
  members,
  oauthAccount,
  ownerAccount,
  profile,
  seedOwner,
  sessionAccount,
  updateProfile,
} from './accounts.js'
import { pramukhPad, pramukhStatus } from './pramukh.js'
import { maxPackageBytes } from './omega-archive.js'
import { exportOmegaPackage, importOmegaPackage, inspectOmegaPackage, originalOmegaDownload } from './omega-project.js'
import {
  proof,
  proofDownload,
  proofs,
  requestProof,
  runProofs,
} from './proofs.js'
import express from 'express'
import { resolve } from 'node:path'
import { createHash, timingSafeEqual } from 'node:crypto'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { z } from 'zod'
import {
  addAsset,
  all,
  applyDesignPatch,
  asset,
  change,
  chapter,
  chapters,
  create,
  findChapter,
  get,
  latest,
  need,
  propose,
  revise,
  roles,
  safeBook,
  setMeta,
  string,
  summary,
} from './books.js'
import {
  checkArtboardStyles,
  coverPanelPreview,
  designArtboardPreview,
  exportBook,
  ebookPreview,
  fingerprint,
  paginate,
  preview,
  proofReport,
  shutdownRenderer,
} from './editions.js'

const app = express()
const port = Number(process.env.PORT || 3000)
const development = process.env.BOOK_WRITER_DEV === '1'
const hash = (value) => createHash('sha256').update(value).digest()
const match = (first, second) => timingSafeEqual(hash(first), hash(second))
const password = process.env.BOOK_WRITER_PASSWORD
const owner = process.env.BOOK_WRITER_USER || 'author'
const publicUrl = process.env.PUBLIC_URL
  ? new URL(process.env.PUBLIC_URL)
  : null
const issuer = process.env.OAUTH_ISSUER
const audience = process.env.OAUTH_AUDIENCE
const subject = process.env.OAUTH_OWNER_SUB
const oauthReady = Boolean(publicUrl && issuer && audience)
const resource = publicUrl && new URL('/mcp', publicUrl).href
const metadataUrl =
  publicUrl &&
  new URL('/.well-known/oauth-protected-resource/mcp', publicUrl).href
const scope = 'books:edit'
if (
  !development &&
  (!password || password.length < 20 || publicUrl?.protocol !== 'https:')
) {
  throw new Error(
    'Configure PUBLIC_URL (HTTPS) and BOOK_WRITER_PASSWORD (at least 20 characters). Set BOOK_WRITER_DEV=1 for local testing.',
  )
}
if (development && password && password.length < 20)
  throw new Error('BOOK_WRITER_PASSWORD must be at least 20 characters.')
const bindAddress =
  process.env.BIND_ADDRESS ||
  (development && !password ? '127.0.0.1' : '0.0.0.0')
seedOwner(owner, password, subject)
const guestPreview =
  development &&
  !ownerAccount().password_hash &&
  (bindAddress === '127.0.0.1' ||
    bindAddress === '::1' ||
    process.env.BOOK_WRITER_PREVIEW_OWNER === '1')
const secureSession = !development || publicUrl?.protocol === 'https:'
app.disable('x-powered-by')
app.use((_req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Cross-Origin-Resource-Policy': 'same-origin',
  })
  next()
})
app.use(express.json({ limit: '12mb' }))
function validOrigin(req) {
  const origin = req.get('origin')
  if (!origin) return true
  try {
    const url = new URL(origin)
    return (
      url.origin === publicUrl?.origin ||
      (development && url.host === req.get('host'))
    )
  } catch {
    return false
  }
}
async function webAccount(req) {
  const session = sessionAccount(req)
  if (session) return session
  if (/(?:^|;\s*)abw_session=/.test(req.get('cookie') || '')) return null
  const authorization = req.get('authorization') || ''
  if (/^Basic /i.test(authorization)) {
    const credential = Buffer.from(authorization.slice(6), 'base64').toString()
    const separator = credential.indexOf(':')
    const username = credential.slice(0, separator)
    if (separator > 0 && username.toLowerCase() === ownerAccount().username) {
      try {
        return await login(username, credential.slice(separator + 1), req.ip)
      } catch (error) {
        if (error.status !== 401) throw error
      }
    }
    return null
  }
  return guestPreview ? ownerAccount() : null
}
function guardOrigin(req) {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    need(validOrigin(req), 'Request origin is unavailable.', 403)
    need(
      req.get('sec-fetch-site') !== 'cross-site',
      'Request origin is unavailable.',
      403,
    )
  }
}
async function webAuth(req, res, next) {
  guardOrigin(req)
  const account = await webAccount(req)
  if (!account)
    return res.status(401).json({ error: 'Sign in to AI Book Writer.' })
  res.set('Cache-Control', 'no-store')
  req.account = account
  asAccount(account.id, next)
}
app.get('/api/session', async (req, res) => {
  res.set('Cache-Control', 'no-store')
  const account = await webAccount(req)
  res.json({ user: account ? profile(account) : null, preview: guestPreview })
})
app.post('/api/session', async (req, res) => {
  guardOrigin(req)
  const account = await login(req.body?.username, req.body?.password, req.ip)
  beginSession(req, res, account, secureSession)
  res
    .set('Cache-Control', 'no-store')
    .json({ user: profile(account), preview: guestPreview })
})
app.delete('/api/session', (req, res) => {
  guardOrigin(req)
  endSession(req, res, secureSession)
  res
    .set('Cache-Control', 'no-store')
    .json({ user: null, preview: guestPreview })
})
app.get(
  [
    '/.well-known/oauth-protected-resource/mcp',
    '/.well-known/oauth-protected-resource',
  ],
  (_req, res) => {
    if (!oauthReady) return res.sendStatus(404)
    res.json({
      resource,
      authorization_servers: [issuer],
      scopes_supported: [scope],
      bearer_methods_supported: ['header'],
      resource_name: 'AI Book Writer',
    })
  },
)
let oauthKeys
async function getKeys() {
  if (!oauthKeys) {
    const discovery = new URL(
      issuer.replace(/\/$/, '') + '/.well-known/openid-configuration',
    )
    need(discovery.protocol === 'https:', 'OAuth issuer must use HTTPS.', 503)
    const result = await fetch(discovery, { signal: AbortSignal.timeout(8000) })
    need(result.ok, 'OAuth discovery failed.', 503)
    const config = await result.json()
    need(
      config.issuer === issuer &&
        new URL(config.jwks_uri).protocol === 'https:',
      'OAuth discovery metadata is invalid.',
      503,
    )
    oauthKeys = createRemoteJWKSet(new URL(config.jwks_uri))
  }
  return oauthKeys
}
function mcpServer() {
  const server = new McpServer({ name: 'ai-book-writer', version: packageInfo.version }, {
    instructions: skillInstructions,
  })
  const uuid = z.string().uuid()
  const tool = (name, description, inputSchema, fn, readOnlyHint = true) =>
    server.registerTool(
      name,
      { description, inputSchema, annotations: { readOnlyHint } },
      async (input) => {
        try {
          const output = await fn(input)
          return { content: [{ type: 'text', text: JSON.stringify(output) }] }
        } catch (error) {
          if (!error.status || error.status >= 500) console.error(error)
          return {
            isError: true,
            content: [
              {
                type: 'text',
                text: error.status
                  ? error.message
                  : 'Unable to access the book.',
              },
            ],
          }
        }
      },
    )
  registerSkillWorkflows(server, tool)
  tool('list_projects', 'List books and their identifiers.', {}, () =>
    all().map(summary),
  )
  tool(
    'get_book_context',
    'Read the brief, outline, continuity notes, chapter order, and print settings. Load the relevant bundled skills before writing or designing.',
    { bookId: uuid },
    ({ bookId }) => {
      const book = get(bookId)
      return {
        id: book.id,
        meta: book.meta,
        chapters: chapters(book),
        assets: book.assets,
        design: {
          width: book.design.width, height: book.design.height,
          top: book.design.top, bottom: book.design.bottom,
          inside: book.design.inside, outside: book.design.outside,
          font: book.design.font, size: book.design.size, leading: book.design.leading,
          theme: book.design.theme, chapterTheme: book.design.chapterTheme,
          wrap: book.design.wrap,
        },
        designSystem: book.design.designSystem || null,
        designBrief: designBrief(book.design.designSystem),
        workflowGuidance: skillRouting,
      }
    },
  )
  tool(
    'get_chapter',
    'Read the current semantic HTML and base revision before proposing changes.',
    { bookId: uuid, chapterId: uuid },
    ({ bookId, chapterId }) => {
      const ch = findChapter(get(bookId), chapterId)
      return { id: ch.id, title: ch.title, role: ch.role, revision: latest(ch) }
    },
  )
  tool(
    'get_visual_artboard',
    'Read a saved artboard, its revision, and numbered element handles for targeted edits. Pass elements.nextOffset as elementOffset to inspect more elements.',
    { bookId: uuid, target: artboardReadTarget, elementOffset: z.number().int().nonnegative().optional() },
    async ({ bookId, target, elementOffset }) => {
      const book = get(bookId)
      const page = target.kind === 'page'
        ? (await paginate(book)).pages[target.number - 1] : null
      if (target.kind === 'page') need(page, 'Page unavailable.', 404)
      const resolved = page ? { kind: 'page', pageKey: page.key } : target
      const snapshot = artboardSnapshot(book, resolved, artboardPageContext(page, target.number))
      return {
        target,
        proposalTarget: resolved,
        ...snapshot,
        elements: inspectArtboardElements(snapshot.artboard, elementOffset),
        designSystem: book.design.designSystem || null,
        ...(page && { pageKey: page.key, sectionTitle: page.title, inheritedMaster: page.master || null }),
        ...(target.kind === 'master' && {
          enabled: Boolean(book.design.masters?.[target.scope] && book.design.masters[target.scope].enabled !== false),
        }),
        ...(target.kind === 'cover' && { wrapConfirmed: book.design.wrap?.revision === fingerprint(book) }),
      }
    },
  )
  tool(
    'propose_visual_artboard',
    'Submit editable artboard HTML and CSS for author review. Load the relevant skill and get_visual_artboard first. Use its proposalTarget and revision. Use /asset/<id> for existing book images.',
    {
      bookId: uuid,
      target: proposalTarget,
      baseRevision: z.string().regex(/^[0-9a-f]{64}$/),
      source: artboardSource,
      note: z.string().max(2000).optional(),
    },
    async ({ bookId, ...input }) => {
      const baseline = await artboardPageBaseline(get(bookId), input.target)
      return change(bookId, (book) => {
        checkPageBaseline(book, baseline)
        return designProposalSummary(proposeArtboard(book, input, baseline?.context))
      }).out
    },
    false,
  )
  tool(
    'propose_visual_artboard_edits',
    'Submit targeted edits to a saved artboard for author review. Call get_visual_artboard first and use its proposalTarget, revision, and element handles. Edit text or CSS, replace an image with a book asset, move between siblings, or remove an element. All handles refer to the saved revision, including after moves in a batch.',
    {
      bookId: uuid,
      target: proposalTarget,
      baseRevision: z.string().regex(/^[0-9a-f]{64}$/),
      operations: artboardEdits,
      note: z.string().max(2000).optional(),
    },
    async ({ bookId, operations, ...input }) => {
      const book = get(bookId)
      const baseline = await artboardPageBaseline(book, input.target)
      checkPageBaseline(book, baseline)
      const snapshot = artboardSnapshot(book, input.target, baseline?.context)
      need(snapshot.revision === input.baseRevision, 'The artboard changed. Reload it before proposing edits.', 409)
      const { html, css, styleChecks } = editArtboardSource(snapshot.artboard, operations, book.assets)
      const source = { html, css }
      if (styleChecks.length)
        await checkArtboardStyles(book, snapshot, source, styleChecks, input.target.kind === 'cover')
      return change(bookId, (currentBook) => {
        checkPageBaseline(currentBook, baseline)
        return designProposalSummary(proposeArtboard(currentBook, { ...input, source }, baseline?.context))
      }).out
    },
    false,
  )
  tool(
    'propose_chapter_html',
    'Submit complete semantic chapter HTML for human review after loading the appropriate writing skill. Use the revision returned by get_chapter. Use a new title and role instead of chapter ID and revision to propose a new section.',
    {
      bookId: uuid,
      chapterId: uuid.optional(),
      baseRevision: uuid.optional(),
      title: z.string().max(300).optional(),
      role: z.enum(roles).optional(),
      html: z.string().max(600000),
      note: z.string().max(2000).optional(),
    },
    ({ bookId, ...input }) =>
      change(bookId, (book) => propose(book, input)).out,
    false,
  )
  function withLink(job) {
    return {
      ...job,
      downloadUrl:
        job.downloadPath && publicUrl
          ? new URL(job.downloadPath, publicUrl).href
          : undefined,
    }
  }
  tool(
    'request_book_proof',
    'Queue a PDF proof of the latest saved manuscript and design. Return the proof ID for status checks.',
    { bookId: uuid, platform: z.enum(['kdp', 'notion']).optional() },
    ({ bookId, platform }) => withLink(requestProof(bookId, platform)),
    false,
  )
  tool(
    'get_book_proof_status',
    'Check a queued book proof and return its preflight review and private download link when ready.',
    { bookId: uuid, proofId: uuid },
    ({ bookId, proofId }) => withLink(proof(bookId, proofId)),
  )
  return server
}
app.all('/mcp', async (req, res) => {
  const origin = req.get('origin')
  if (
    origin &&
    !validOrigin(req) &&
    !['https://chatgpt.com', 'https://chat.openai.com'].includes(origin)
  )
    return res.sendStatus(403)
  const authorization = req.get('authorization') || ''
  const token = authorization.startsWith('Bearer ')
    ? authorization.slice(7)
    : ''
  let account =
    development &&
    Boolean(process.env.MCP_DEV_TOKEN) &&
    match(token, process.env.MCP_DEV_TOKEN)
      ? ownerAccount()
      : null
  if (!account && oauthReady && token) {
    try {
      const { payload } = await jwtVerify(token, await getKeys(), {
        issuer,
        audience,
      })
      if (
        payload.exp &&
        (String(payload.scope || payload.scp || '')
          .split(' ')
          .includes(scope) ||
          (Array.isArray(payload.permissions) &&
            payload.permissions.includes(scope)))
      )
        account = oauthAccount(payload.sub)
    } catch {
      account = null
    }
  }
  if (!account) {
    res.set(
      'WWW-Authenticate',
      oauthReady
        ? `Bearer resource_metadata="${metadataUrl}", scope="${scope}"`
        : 'Bearer',
    )
    return res.status(oauthReady || development ? 401 : 503).json({
      error:
        oauthReady || development
          ? 'Authentication required.'
          : 'MCP OAuth is unconfigured.',
    })
  }
  if (req.method !== 'POST') return res.set('Allow', 'POST').sendStatus(405)
  const server = mcpServer()
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  })
  res.on('close', () => {
    void server.close()
  })
  await server.connect(transport)
  await asAccount(account.id, () => transport.handleRequest(req, res, req.body))
})
app.use('/api', webAuth)
// This also guards direct asset, proof-download, and preview routes.
app.param('book', (req, _res, next, id) => {
  get(id)
  next()
})
app.patch('/api/profile', (req, res) =>
  res.json(updateProfile(req.account, req.body || {})),
)
app.post('/api/profile/password', async (req, res) => {
  await changePassword(
    req.account,
    req.body?.currentPassword,
    req.body?.newPassword,
  )
  beginSession(req, res, req.account, secureSession)
  res.json({ ok: true })
})
app.get('/api/users', (req, res) => res.json(members(req.account)))
app.post('/api/users', async (req, res) =>
  res.status(201).json(await createMember(req.account, req.body || {})),
)
app.get('/api/config', (_req, res) =>
  res.json({
    mcpUrl: resource,
    oauthReady: oauthReady && Boolean(_req.account.oauth_subject),
    development,
    skills: skillCatalog,
  }),
)
app.get('/api/typing/pramukh', (_req, res) =>
  res.json({ status: pramukhStatus }),
)
app.get('/api/typing/pramukh/pad', (req, res) => {
  const html = pramukhPad(req.query.mode, req.query.channel)
  res.set('Cross-Origin-Opener-Policy', 'same-origin')
  res.set(
    'Content-Security-Policy',
    "default-src 'none'; script-src data: 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data:; font-src data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  )
  res.type('html').send(html)
})
app.get('/api/books', (_req, res) => res.json(all().map(summary)))
app.post('/api/books', (req, res) =>
  res
    .status(201)
    .json(
      safeBook(
        create(
          {
            author: req.account.pen_name || req.account.name,
            language: req.account.language,
            ...req.body,
          },
          false,
        ),
      ),
    ),
)
app.post('/api/import', (req, res) =>
  res.status(201).json(safeBook(create(req.body, true))),
)
const readZipBody = express.raw({ type: 'application/zip', limit: maxPackageBytes, inflate: false })
app.post('/api/omega/inspect', readZipBody, async (req, res) => {
  res.json(await inspectOmegaPackage(req.body))
})
app.post('/api/omega/import', readZipBody, async (req, res) => {
  const book = await importOmegaPackage(req.body, req.query.cover !== 'omit')
  res.status(201).json(safeBook(book))
})
const wordBody = express.raw({ type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', limit: maxPackageBytes, inflate: false })
app.post('/api/word/:action', wordBody, async (req, res) => {
  need(['inspect', 'import'].includes(req.params.action), 'Unknown Word action.', 404)
  const split = req.query.split || '1'
  need(['1', '2', 'none'].includes(split), 'Choose a chapter heading level.')
  const title = string(req.query.title).trim() || 'Imported manuscript'
  const manuscript = await readWord(req.body, title, split)
  if (req.params.action === 'inspect') {
    return res.json({
      title, warnings: manuscript.warnings,
      sections: manuscript.sections.map(({ title, html }) => ({ title, characters: html.length })),
    })
  }
  const book = importWord(manuscript, {
    author: req.account.pen_name || req.account.name, language: req.account.language,
  })
  res.status(201).json(safeBook(book))
})
app.put('/api/books/:book/groups', (req, res) => {
  res.json(safeBook(change(req.params.book, (book) => {
    const groups = req.body.groups
    need(Array.isArray(groups) && groups.length <= book.chapters.length, 'Invalid chapter groups.')
    for (const { id, volume, part } of groups) {
      const chapter = findChapter(book, id)
      chapter.volume = string(volume, 160).trim()
      chapter.part = string(part, 160).trim()
    }
  }).book))
})
app.get('/api/books/:book/ebook-preview/:section', (req, res) => {
  const scale = Number(req.query.scale || 100)
  need(Number.isFinite(scale) && scale >= 75 && scale <= 200, 'Invalid ebook text size.')
  res.set('Cache-Control', 'private, no-store').type('html')
    .send(ebookPreview(get(req.params.book), req.params.section, scale))
})
app.get('/api/books/:book', (req, res) =>
  res.json(safeBook(get(req.params.book))),
)
app.patch('/api/books/:book/meta', (req, res) =>
  res.json(
    safeBook(change(req.params.book, (book) => setMeta(book, req.body)).book),
  ),
)
app.post('/api/books/:book/chapters', (req, res) => {
  const { title, role } = req.body
  need(roles.includes(role), 'Unknown section type.')
  res
    .status(201)
    .json(
      safeBook(
        change(req.params.book, (book) =>
          book.chapters.push(chapter(title, role)),
        ).book,
      ),
    )
})
app.put('/api/books/:book/order', (req, res) => {
  res.json(
    safeBook(
      change(req.params.book, (book) => {
        const order = req.body.ids
        const byId = new Map(book.chapters.map((ch) => [ch.id, ch]))
        need(
          Array.isArray(order) &&
            order.length === byId.size &&
            new Set(order).size === order.length &&
            order.every((id) => byId.has(id)),
          'Chapter order is invalid.',
        )
        book.chapters = order.map((id) => byId.get(id))
      }).book,
    ),
  )
})
app.get('/api/books/:book/chapters/:chapter', (req, res) =>
  res.json(findChapter(get(req.params.book), req.params.chapter)),
)
app.patch('/api/books/:book/chapters/:chapter', (req, res) => {
  const result = change(req.params.book, (book) => {
    const ch = findChapter(book, req.params.chapter)
    if (req.body.baseTitle !== undefined)
      need(req.body.baseTitle === ch.title, 'The chapter title changed. Review the latest revision before saving.', 409)
    if (req.body.html !== undefined)
      revise(ch, req.body.html, req.body.baseRevision)
    if (req.body.title !== undefined)
      ch.title = string(req.body.title).trim() || ch.title
    if (roles.includes(req.body.role)) ch.role = req.body.role
    return ch
  })
  res.json(result.out)
})
app.get('/api/books/:book/proposals/:proposal', (req, res) => {
  const book = get(req.params.book)
  const proposal = book.proposals.find((p) => p.id === req.params.proposal)
  need(proposal, 'Proposal not found.', 404)
  const ch = proposal.chapterId && findChapter(book, proposal.chapterId)
  res.json({
    ...proposal,
    current: ch ? latest(ch) : null,
    base: ch
      ? ch.revisions.find((rev) => rev.id === proposal.baseRevision)
      : null,
    title: ch?.title || proposal.title,
  })
})
app.post('/api/books/:book/proposals/:proposal', (req, res) => {
  res.json(
    safeBook(
      change(req.params.book, (book) => {
        const proposal = book.proposals.find(
          (p) => p.id === req.params.proposal,
        )
        need(
          proposal?.status === 'pending',
          'Proposal already resolved or missing.',
          409,
        )
        if (req.body.action === 'accept') {
          if (proposal.chapterId) {
            const ch = findChapter(book, proposal.chapterId)
            need(
              req.body.reviewedRevision === latest(ch).id,
              'The chapter changed. Reopen the proposal and review both versions.',
              409,
            )
            revise(ch, proposal.html, req.body.reviewedRevision)
          } else
            book.chapters.push(
              chapter(proposal.title, proposal.role, proposal.html),
            )
          proposal.status = 'accepted'
        } else {
          need(req.body.action === 'reject', 'Choose accept or reject.')
          proposal.status = 'rejected'
        }
      }).book,
    ),
  )
})
function artboardPageContext(page, number) {
  return page ? { number, master: page.master || null, html: page.html } : null
}

async function artboardPageBaseline(book, target) {
  if (target.kind !== 'page') return null
  const layout = await paginate(book)
  const index = layout.pages.findIndex(({ key }) => key === target.pageKey)
  return { revision: layout.revision, context: artboardPageContext(layout.pages[index], index + 1) }
}

function checkPageBaseline(book, baseline) {
  if (!baseline) return
  need(baseline.context, 'The print page moved or disappeared. Check the current page layout.', 409)
  need(fingerprint(book) === baseline.revision, 'The print layout changed. Try again.', 409)
}

app.get('/api/books/:book/design-proposals', (req, res) =>
  res.json((get(req.params.book).designProposals || []).map(designProposalSummary)),
)
app.get('/api/books/:book/design-proposals/:proposal', async (req, res) => {
  const book = get(req.params.book)
  const proposal = findDesignProposal(book, req.params.proposal)
  const baseline = await artboardPageBaseline(book, proposal.target)
  const current = artboardSnapshot(book, proposal.target, baseline?.context)
  const stale = (baseline && !baseline.context) || current.revision !== proposal.baseRevision
  res.json({ ...proposal, current, stale })
})
app.get('/api/books/:book/design-proposals/:proposal/preview/:side', (req, res) => {
  const book = get(req.params.book)
  const proposal = findDesignProposal(book, req.params.proposal)
  const { side } = req.params
  need(['saved', 'proposed'].includes(side), 'Unknown design preview.', 404)
  const current = artboardSnapshot(book, proposal.target)
  res.set({
    'Cache-Control': 'private, no-store',
    'Content-Security-Policy': "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'",
  }).type('html').send(designArtboardPreview(
    book, current, side === 'saved' ? current.artboard : proposal.source, proposal.target.kind === 'cover',
  ))
})
const designDecision = z.object({ action: z.enum(['accept', 'reject']), source: artboardSource.optional() })
app.post('/api/books/:book/design-proposals/:proposal/review', async (req, res) => {
  const decision = designDecision.safeParse(req.body)
  need(decision.success, 'Choose whether to accept or reject this design.')
  const bookId = req.params.book
  const book = get(bookId)
  const proposal = findDesignProposal(book, req.params.proposal)
  const baseline = decision.data.action === 'accept' ? await artboardPageBaseline(book, proposal.target) : null
  res.json(safeBook(change(bookId, (book) => {
    checkPageBaseline(book, baseline)
    reviewArtboard(book, findDesignProposal(book, proposal.id), decision.data, baseline?.context)
  }).book))
})
app.post('/api/books/:book/artboard-source', (req, res) => {
  const source = artboardSource.safeParse(req.body)
  need(source.success, 'Provide artboard HTML and CSS within the editor’s size limits.')
  res.json(prepareArtboardSource(source.data))
})
const designPatch = z.object({
  baseRevision: z.string().regex(/^[0-9a-f]{64}$/),
  changes: z.record(z.string(), z.unknown()),
})
app.patch('/api/books/:book/design', (req, res) => {
  const input = designPatch.safeParse(req.body)
  need(input.success, 'Reload the saved design and send its revision with the changed fields.', 400)
  res.json(safeBook(change(req.params.book, (book) => applyDesignPatch(book, input.data)).book))
})
app.post('/api/books/:book/wrap', async (req, res) => {
  const book = get(req.params.book)
  const layout = await paginate(book)
  const { spine, bleed } = req.body
  need(
    Number.isFinite(spine) &&
      spine > 0 &&
      spine <= 150 &&
      Number.isFinite(bleed) &&
      bleed >= 0 &&
      bleed <= 25,
    'Provide the printer’s spine and bleed dimensions in mm.',
  )
  res.json(
    safeBook(
      change(book.id, (current) => {
        need(
          fingerprint(current) === layout.revision,
          'The interior changed. Reopen the current proof.',
          409,
        )
        current.design.wrap = {
          spine,
          bleed,
          revision: layout.revision,
          count: layout.count,
        }
      }).book,
    ),
  )
})
app.post('/api/books/:book/assets', (req, res) =>
  res.status(201).json(addAsset(req.params.book, req.body)),
)
app.get('/api/books/:book/assets/:asset', (req, res) => {
  const value = asset(req.params.book, req.params.asset)
  res.type(value.mime).send(value.bytes)
})
app.get('/api/books/:book/layout', async (req, res) => {
  const book = get(req.params.book)
  const layout = await paginate(book)
  res.json({
    ...layout,
    pages: layout.pages.map(({ key, role, title, master }) => ({
      key,
      role,
      title,
      master,
    })),
    preflight: proofReport(book, layout, req.query.platform),
  })
})
app.get('/api/books/:book/pages/:index', async (req, res) => {
  const index = Number(req.params.index)
  need(Number.isInteger(index), 'Invalid page index.')
  const { master } = req.query
  need(master === undefined || (typeof master === 'string' && Object.hasOwn(masterScopes, master)), 'Unknown master page scope.')
  res.set(
    'Content-Security-Policy',
    "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'",
  )
  res
    .type('html')
    .send(
      await preview(get(req.params.book), index, req.query.layers !== 'off', master),
    )
})
app.get('/api/books/:book/cover-preview/:panel', (req, res) => {
  res.set(
    'Content-Security-Policy',
    "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'",
  )
  res
    .type('html')
    .send(
      coverPanelPreview(
        get(req.params.book),
        req.params.panel,
        req.query.width,
      ),
    )
})
app.get('/api/books/:book/proofs', (req, res) =>
  res.json(proofs(req.params.book)),
)
app.post('/api/books/:book/proofs', (req, res) =>
  res.status(202).json(requestProof(req.params.book, req.body?.platform)),
)
app.get('/api/books/:book/proofs/:proof/download', (req, res) => {
  const item = proofDownload(req.params.book, req.params.proof)
  res.attachment(item.name).type('application/pdf').send(item.bytes)
})
app.get('/api/books/:book/export/:format', async (req, res) => {
  const book = get(req.params.book)
  const format = req.params.format
  const item = format === 'omega'
    ? await exportOmegaPackage(book)
    : format === 'omega-original'
      ? originalOmegaDownload(book)
      : await exportBook(book, format)
  res.attachment(item.name).type(item.mime).send(item.bytes)
})
app.use('/api', (_req, res) =>
  res.status(404).json({ error: 'Endpoint not found.' }),
)
app.get('/', (_req, res) => res.sendFile(resolve('dist/welcome.html')))
app.get('/app', (_req, res) => res.sendFile(resolve('dist/index.html')))
app.get('/welcome.html', (_req, res) => res.redirect(301, '/'))
app.get('/index.html', (_req, res) => res.redirect(301, '/app'))
app.use(express.static(resolve('dist'), { index: false }))
app.use((error, _req, res, _next) => {
  if (!error.status || error.status >= 500) console.error(error)
  if (!res.headersSent)
    res.status(error.status || 500).json({
      error: error.status
        ? error.message
        : 'Something went wrong while processing the book.',
    })
})
const listener = app.listen(port, bindAddress)
listener.once('listening', () => {
  console.log('AI Book Writer listening on port ' + listener.address().port)
  void runProofs()
})
listener.once('error', (error) => {
  console.error(error.message)
  process.exitCode = 1
})
process.once('SIGTERM', () => {
  listener.close()
  listener.closeAllConnections()
  void shutdownRenderer()
})
