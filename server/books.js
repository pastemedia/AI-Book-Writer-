import { manuscriptParagraphTags, manuscriptStyleId, normalizeManuscriptStyles } from '../shared/manuscript-styles.js'
import { maxFrameStoryLength } from '../shared/text-threads.js'
import { normalizeDesignSystem } from '../shared/design-system.js'
import { accountId } from './account-context.js'
import { coverPanels } from '../shared/visual-layout.js'
import { masterScopes } from '../shared/master-pages.js'
import { bookTemplates } from '../shared/book-templates.js'
import { blocks } from '../shared/design-blocks.js'
import { DatabaseSync } from 'node:sqlite'
import { createHash, randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import sanitize from 'sanitize-html'
import postcss from 'postcss'

export const id = randomUUID
export const folder = process.env.DATA_DIR || 'data'
mkdirSync(folder, { recursive: true, mode: 0o700 })
export const db = new DatabaseSync(join(folder, 'books.sqlite'))
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS books (id TEXT PRIMARY KEY, body TEXT NOT NULL, owner TEXT NOT NULL DEFAULT 'owner');
CREATE TABLE IF NOT EXISTS assets (book TEXT NOT NULL, id TEXT NOT NULL, mime TEXT NOT NULL, bytes BLOB NOT NULL, PRIMARY KEY(book,id));`)
db.exec('CREATE TABLE IF NOT EXISTS omega_archives (book TEXT PRIMARY KEY, bytes BLOB NOT NULL)')
// Existing single-author projects belong to the bootstrap owner.
if (
  !db
    .prepare('PRAGMA table_info(books)')
    .all()
    .some((column) => column.name === 'owner')
) {
  db.exec("ALTER TABLE books ADD COLUMN owner TEXT NOT NULL DEFAULT 'owner'")
}
db.exec('CREATE INDEX IF NOT EXISTS books_owner ON books(owner)')
export function need(condition, message, status = 400) {
  if (!condition) throw Object.assign(new Error(message), { status })
}
export const string = (value, max = 300) =>
  typeof value === 'string' ? value.slice(0, max) : ''
export const escape = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        char
      ],
  )
export function cleanHtml(html, layout = false, preserveClasses = layout) {
  need(
    typeof html === 'string' && html.length <= 600000,
    'HTML must be under 600,000 characters.',
  )
  return sanitize(html, {
    allowedTags: [
      ...sanitize.defaults.allowedTags,
      'img',
      'figure',
      'figcaption',
      'mark',
      's',
      'sup',
      'sub',
      'caption',
      'colgroup',
      'col',
    ],
    allowedAttributes: {
      '*': ['id', 'lang', 'dir', ...(preserveClasses ? ['class'] : []), ...(layout ? ['title', 'data-running', 'data-layout', 'data-layout-field', 'data-layer-group', 'data-layer-locked'] : [])],
      a: layout ? ['title'] : ['href', 'title'],
      img: ['src', 'alt', 'title', 'width', 'height', 'data-wrap'],
      td: ['colspan', 'rowspan'],
      th: ['colspan', 'rowspan', 'scope'],
      ol: ['start'],
      sup: ['data-footnote'],
      ...(!layout && Object.fromEntries([
        ...manuscriptParagraphTags.map((tag) => [tag, ['data-paragraph-style']]),
        ['span', ['data-character-style']],
      ])),
    },
    allowedSchemes: ['https', 'http', 'mailto'],
    transformTags: {
      ...(!layout && Object.fromEntries([...manuscriptParagraphTags, 'span'].map((tag) => [
        tag, (tagName, attribs) => {
          const key = tagName === 'span' ? 'data-character-style' : 'data-paragraph-style'
          if (!manuscriptStyleId.test(attribs[key])) delete attribs[key]
          return { tagName, attribs }
        },
      ]))),
      img: (tagName, attributes) => {
        const { 'data-wrap': wrap, ...attribs } = attributes
        if (['left', 'right'].includes(wrap)) attribs['data-wrap'] = wrap
        if (!/^\/asset\/[a-f0-9-]{36}$/.test(attribs.src || ''))
          attribs.src = ''
        return { tagName, attribs }
      },
    },
    exclusiveFilter: (frame) => frame.tag === 'img' && !frame.attribs.src,
  })
}
export function cleanCss(value) {
  const css = string(value, 30000)
  let root
  try {
    root = postcss.parse(css)
  } catch {
    need(false, 'Fix the CSS syntax before saving.')
  }
  root.walkAtRules((rule) => {
    need(
      ['media', 'supports'].includes(rule.name.toLowerCase()),
      'CSS supports style rules, @media and @supports.',
    )
  })
  root.walkDecls((decl) => {
    need(
      !/url\s*\(|image-set\s*\(|\\|expression\s*\(/i.test(decl.value),
      'CSS images must be added through the asset library.',
    )
  })
  need(!css.includes('<'), 'CSS cannot contain HTML.')
  return css
}
export function cleanBuilder(value) {
  if (!value) return undefined
  const html = cleanHtml(value.html, true)
  const css = cleanCss(value.css)
  // Persist an editable GrapesJS page using the same sanitized source that is printed.
  if (!html.trim()) return undefined
  return { html, css, project: { pages: [{ component: html, styles: css }] } }
}
const defaults = {
  width: 152.4,
  height: 228.6,
  top: 20,
  bottom: 20,
  inside: 23,
  outside: 18,
  font: 'Georgia',
  size: 11,
  leading: 1.55,
  columns: 1,
  columnGap: 6,
  css: '',
  overrides: {},
  cover: [],
  wrap: null,
}
export const metaFields = [
  'title',
  'subtitle',
  'author',
  'publisher',
  'language',
  'genre',
  'audience',
  'outline',
  'research',
  'continuity',
  'goals',
  'description',
  'keywords',
  'isbn',
]
export const roles = ['front', 'chapter', 'back']
const numbers = {
  width: [70, 600],
  height: [70, 700],
  top: [5, 90],
  bottom: [5, 90],
  inside: [5, 90],
  outside: [5, 90],
  size: [6, 40],
  leading: [1, 3],
  columnGap: [3, 25],
}
function number(value, [min, max], fallback) {
  return Number.isFinite(Number(value)) && value !== '' && value != null
    ? Math.min(max, Math.max(min, Number(value)))
    : fallback
}
function chapterTheme(theme) {
  return {
    align: ['left', 'center', 'right'].includes(theme.align) ? theme.align : 'left',
    color: /^#[0-9a-f]{6}$/i.test(theme.color) ? theme.color : '#28271f',
    size: number(theme.size, [1, 4], 2),
    spacing: number(theme.spacing, [0, 3], 1),
    rule: theme.rule === true,
  }
}
export function designSettings(input = {}, previous = defaults) {
  const result = { ...previous }
  if (input.theme !== undefined) {
    need(
      input.theme === '' || Object.hasOwn(bookTemplates, input.theme),
      'Unknown book template.',
    )
    result.theme = input.theme
  }
  for (const [key, range] of Object.entries(numbers))
    result[key] = number(input[key], range, previous[key])
  need(
    result.inside + result.outside < result.width - 15 &&
      result.top + result.bottom < result.height - 15,
    'Margins leave too little room for content.',
  )
  if (input.columns !== undefined)
    result.columns = Number(input.columns) === 2 ? 2 : 1
  if (input.font !== undefined)
    result.font =
      string(input.font, 100).replace(/[^\p{L}\p{N}\s,-]/gu, '') || 'Georgia'
  if (input.chapterTheme !== undefined)
    result.chapterTheme = input.chapterTheme === null ? null : chapterTheme(input.chapterTheme)
  if (Array.isArray(input.chapterThemes))
    result.chapterThemes = input.chapterThemes.slice(0, 25)
      .filter((item) => string(item?.name, 80).trim() && item.theme)
      .map(({ name, theme }) => ({ name: string(name, 80).trim(), theme: chapterTheme(theme) }))
  if (Array.isArray(input.manuscriptStyles))
    result.manuscriptStyles = normalizeManuscriptStyles(input.manuscriptStyles)
  if (input.designSystem !== undefined)
    result.designSystem = input.designSystem === null ? null : normalizeDesignSystem(input.designSystem)
  if (input.css !== undefined) result.css = cleanCss(input.css)
  if (input.overrides && typeof input.overrides === 'object') {
    result.overrides = Object.fromEntries(
      Object.entries(input.overrides)
        .slice(0, 2000)
        .filter(([key]) => /^[\w:-]+$/.test(key))
        .map(([key, value]) => [
          key,
          {
            css: cleanCss(value?.css),
            layers: layers(value?.layers, true),
            builder: cleanBuilder(value?.builder),
          },
        ]),
    )
  }
  if (input.masters && typeof input.masters === 'object') {
    result.masters = Object.fromEntries(
      Object.keys(masterScopes)
        .filter((key) => input.masters[key])
        .map((key) => {
          const master = input.masters[key]
          return [
            key,
            {
              css: cleanCss(master.css),
              builder: cleanBuilder(master.builder),
              layers: layers(master.layers),
              hideFolio: master.hideFolio === true,
              enabled: master.enabled !== false,
            },
          ]
        }),
    )
  }
  if (Array.isArray(input.savedLayouts)) {
    result.savedLayouts = input.savedLayouts
      .slice(0, 50)
      .filter(
        (item) =>
          item && /^[a-f0-9-]{36}$/.test(item.id) && string(item.name).trim(),
      )
      .map((item) => ({
        id: item.id,
        name: string(item.name, 80).trim(),
        panel: ['page', 'front', 'back', 'spine'].includes(item.panel)
          ? item.panel
          : 'page',
        css: cleanCss(item.css),
        layers: layers(item.layers),
        builder: cleanBuilder(item.builder),
      }))
  }
  if (input.coverBuilders && typeof input.coverBuilders === 'object') {
    result.coverBuilders = Object.fromEntries(
      coverPanels
        .map((panel) => [panel, cleanBuilder(input.coverBuilders[panel])])
        .filter(([, value]) => value),
    )
  }
  if (Array.isArray(input.cover)) result.cover = layers(input.cover)
  if (input.wrap === null) result.wrap = null
  return result
}
export function layers(values, allowThreads = false) {
  return (Array.isArray(values) ? values : []).slice(0, 50).map((layer) => ({
    id: /^[a-f0-9-]{36}$/.test(layer.id) ? layer.id : id(),
    kind: Object.hasOwn(blocks, layer.kind)
      ? layer.kind
      : layer.asset
        ? 'image'
        : 'text',
    vertical: layer.vertical === true,
    height:
      layer.kind === 'frame' ? number(layer.height, [4, 100], 25) : undefined,
    align: ['left', 'center', 'right'].includes(layer.align)
      ? layer.align
      : undefined,
    text: string(layer.text, allowThreads && layer.kind === 'frame' ? maxFrameStoryLength : 3000),
    ...(allowThreads && layer.kind === 'frame' && /^[a-f0-9-]{36}$/.test(layer.nextFrame)
      ? { nextFrame: layer.nextFrame } : {}),
    asset: /^[a-f0-9-]{36}$/.test(layer.asset) ? layer.asset : '',
    panel: ['front', 'spine', 'back'].includes(layer.panel)
      ? layer.panel
      : 'front',
    x: number(layer.x, [0, 100], 10),
    y: number(layer.y, [0, 100], 20),
    width: number(layer.width, [5, 100], 80),
    size: number(layer.size, [6, 170], 28),
    color: /^#[a-f0-9]{6}$/i.test(layer.color) ? layer.color : '#22231b',
  }))
}
export const chapter = (title, role = 'chapter', html = '', omega) => {
  const first = {
    id: id(),
    html: cleanHtml(html, false, Boolean(omega)),
    at: new Date().toISOString(),
  }
  return {
    id: id(),
    title: string(title) || 'Untitled section',
    role,
    revisions: [first],
    ...(omega ? { omega: { ...omega, initialRevision: first.id } } : {}),
  }
}
export const latest = (ch) => ch.revisions.at(-1)
export const chapters = (book) =>
  book.chapters.map((ch) => ({
    id: ch.id,
    title: ch.title,
    role: ch.role,
    revision: latest(ch).id,
    volume: ch.volume || '',
    part: ch.part || '',
  }))
export function summary(book) {
  return {
    id: book.id,
    title: book.meta.title,
    author: book.meta.author,
    genre: book.meta.genre,
    count: book.chapters.length,
    updated: book.updated,
  }
}
export const all = () =>
  db
    .prepare('SELECT body FROM books WHERE owner=?')
    .all(accountId())
    .map((row) => JSON.parse(row.body))
    .sort((a, b) => b.updated.localeCompare(a.updated))
export function get(bookId) {
  const row = db
    .prepare('SELECT body FROM books WHERE id=? AND owner=?')
    .get(bookId, accountId())
  need(row, 'Book not found.', 404)
  return JSON.parse(row.body)
}
export function findChapter(book, chapterId) {
  const found = book.chapters.find((ch) => ch.id === chapterId)
  need(found, 'Chapter not found.', 404)
  return found
}
function save(book) {
  book.updated = new Date().toISOString()
  db.prepare(
    'INSERT INTO books(id,body,owner) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body WHERE owner=excluded.owner',
  ).run(book.id, JSON.stringify(book), accountId())
  return book
}
export function change(bookId, action) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const book = get(bookId)
    const out = action(book)
    save(book)
    db.exec('COMMIT')
    return { book, out }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}
export function setMeta(book, input) {
  for (const key of metaFields)
    if (input[key] !== undefined)
      book.meta[key] = string(
        input[key],
        ['outline', 'research', 'continuity', 'goals', 'description'].includes(
          key,
        )
          ? 18000
          : 500,
      )
  if (Array.isArray(input.destinations))
    book.meta.destinations = [
      ...new Set(
        input.destinations.filter((item) =>
          ['KDP', 'Notion Press'].includes(item),
        ),
      ),
    ]
  need(book.meta.title.trim(), 'Enter a book title.')
}
export function create(input, legacy) {
  const book = {
    id: id(),
    meta: {
      title: 'Untitled book',
      author: '',
      publisher: '',
      language: 'en',
      destinations: [],
    },
    chapters: [],
    design: structuredClone(defaults),
    assets: [],
    proposals: [],
    created: new Date().toISOString(),
  }
  if (legacy) {
    need(
      input?.version === '0.1.0' &&
        input.metadata &&
        Array.isArray(input.chapters) &&
        input.chapters.length <= 500,
      'Choose a BookForge Studio .ob v0.1.0 project.',
    )
    const { metadata, settings } = input
    setMeta(book, {
      title: metadata.title,
      genre: metadata.book_type,
      author: metadata.author,
      publisher: metadata.publisher,
    })
    const trims = {
      '6 x 9 inch': [152.4, 228.6],
      '5 x 8 inch': [127, 203.2],
      '5.5 x 8.5 inch': [139.7, 215.9],
      A4: [210, 297],
      A5: [148, 210],
      B5: [176, 250],
    }
    const trim = String(metadata.trim_size || '').split(' (')[0]
    const [width, height] = trims[trim] || [152.4, 228.6]
    book.design = designSettings({
      width,
      height,
      font: settings?.font_family,
      size: settings?.font_size,
      leading: settings?.line_height,
      top: settings?.margin_top * 25.4,
      bottom: settings?.margin_bottom * 25.4,
      inside: settings?.margin_left * 25.4,
      outside: settings?.margin_right * 25.4,
    })
    book.imported = {
      trimLabel: string(metadata.trim_size),
      bleedInches: Number(settings?.bleed) || 0,
    }
    book.chapters = [...input.chapters]
      .sort((a, b) => a.order_index - b.order_index)
      .map((ch) => chapter(ch.title, 'chapter', ch.content || ''))
  } else {
    const key = input.template || ''
    need(!key || Object.hasOwn(bookTemplates, key), 'Unknown book template.')
    const template = bookTemplates[key]
    setMeta(book, { ...input, genre: input.genre || template?.label })
    if (template) {
      const [width, height] = template.trim.split(',').map(Number)
      book.design = designSettings({
        width,
        height,
        ...template.type,
        ...input.design,
        theme: key,
      })
      book.chapters = template.sections.map(([title, role, html]) =>
        chapter(title, role, html),
      )
    } else {
      book.design = designSettings(input.design)
    }
  }
  if (!book.chapters.length) book.chapters.push(chapter('Chapter 1'))
  return save(book)
}
export function revise(ch, html, base) {
  need(
    latest(ch).id === base,
    'This chapter changed. Review the latest revision before saving.',
    409,
  )
  const cleaned = cleanHtml(html, false, Boolean(ch.omega))
  if (cleaned === latest(ch).html) return latest(ch)
  const revision = { id: id(), html: cleaned, at: new Date().toISOString() }
  ch.revisions.push(revision)
  return revision
}
export function propose(book, input) {
  if (input.chapterId) {
    const ch = findChapter(book, input.chapterId)
    need(
      ch.revisions.some((rev) => rev.id === input.baseRevision),
      'The base revision does not exist.',
      409,
    )
  } else
    need(
      string(input.title).trim() && !input.baseRevision,
      'Provide a title for the new chapter.',
    )
  const html = cleanHtml(input.html)
  const proposal = {
    id: id(),
    chapterId: input.chapterId,
    baseRevision: input.baseRevision,
    title: string(input.title),
    role: roles.includes(input.role) ? input.role : 'chapter',
    html,
    note: string(input.note, 2000),
    at: new Date().toISOString(),
    status: 'pending',
  }
  book.proposals.push(proposal)
  return proposal
}
export const designRevision = (design) => createHash('sha256').update(JSON.stringify(design)).digest('hex')

export function applyDesignPatch(book, { baseRevision, changes }) {
  need(designRevision(book.design) === baseRevision,
    'The saved design changed. Reload the saved design before trying again.', 409)
  book.design = designSettings(changes, book.design)
}

export function safeBook(book) {
  const { omega, ...view } = book
  return {
    ...view,
    designRevision: designRevision(book.design),
    ...(omega ? { omega: { layoutMode: omega.layoutMode, warnings: omega.warnings } } : {}),
    chapters: chapters(book),
    proposals: book.proposals.map(({ html, ...proposal }) => proposal),
    designProposals: (book.designProposals || []).map(({ source, ...proposal }) => proposal),
  }
}
export function saveOmegaBook({ metadata, dimensions, chapters: entries, assets, omega, archive }) {
  return saveImportedBook(metadata, entries, assets, { dimensions, omega, archive })
}

export function saveImportedBook(metadata, entries, assets, { dimensions, omega, archive } = {}) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const book = create({ ...metadata, design: dimensions }, false)
    book.chapters = entries.map(entry => chapter(entry.title, entry.role, entry.html, entry.omega))
    if (omega) book.omega = omega
    const add = db.prepare('INSERT INTO assets VALUES(?,?,?,?)')
    for (const { bytes, ...info } of assets) {
      add.run(book.id, info.id, info.mime, bytes)
      book.assets.push(info)
    }
    if (archive) db.prepare('INSERT INTO omega_archives VALUES(?,?)').run(book.id, archive)
    save(book)
    db.exec('COMMIT')
    return book
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function omegaArchive(bookId) {
  get(bookId)
  const row = db.prepare('SELECT bytes FROM omega_archives WHERE book=?').get(bookId)
  need(row, 'This book has no original Omega package.', 404)
  return Buffer.from(row.bytes)
}
export function asset(bookId, assetId) {
  const row = db
    .prepare(`SELECT assets.mime, assets.bytes FROM assets
      JOIN books ON books.id = assets.book
      WHERE assets.book = ? AND assets.id = ? AND books.owner = ?`)
    .get(bookId, assetId, accountId())
  need(row, 'Asset not found.', 404)
  return { mime: row.mime, bytes: Buffer.from(row.bytes) }
}
export function addAsset(bookId, input) {
  const bytes = Buffer.from(string(input.data, 14000000), 'base64')
  const png = bytes
    .subarray(0, 8)
    .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  const jpg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
  const webp =
    bytes.toString('ascii', 0, 4) === 'RIFF' &&
    bytes.toString('ascii', 8, 12) === 'WEBP'
  need(
    bytes.length <= 8000000 && (png || jpg || webp),
    'Choose a PNG, JPEG, or WebP image under 8 MB.',
  )
  const mime = png ? 'image/png' : jpg ? 'image/jpeg' : 'image/webp'
  return change(bookId, (book) => {
    const info = {
      id: id(),
      name: string(input.name) || 'Image',
      alt: string(input.alt, 1000),
      credit: string(input.credit, 1200),
      mime,
    }
    db.prepare('INSERT INTO assets VALUES(?,?,?,?)').run(
      book.id,
      info.id,
      mime,
      bytes,
    )
    book.assets.push(info)
    return info
  }).out
}
