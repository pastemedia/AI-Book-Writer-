import { createHash } from 'node:crypto'
import { posix } from 'node:path'
import { Resvg } from '@resvg/resvg-js'
import { load } from 'cheerio'
import JSZip from 'jszip'
import postcss from 'postcss'
import { asset, cleanCss, escape, id, latest, omegaArchive, saveOmegaBook, string } from './books.js'
import { localReference, maxPackageBytes, packageError, readOmegaArchive, utf8 } from './omega-archive.js'

const frontRoles = new Set(['cover', 'title', 'copyright', 'contents'])
const backRoles = new Set(['appendix', 'glossary', 'bibliography', 'index'])
const sectionRole = role => frontRoles.has(role) ? 'front' : backRoles.has(role) ? 'back' : 'chapter'
const roleForSection = { front: 'title', chapter: 'chapter', back: 'appendix' }

function checkTrim({ pageSize }) {
  if (pageSize.width < 70 || pageSize.width > 600 || pageSize.height < 70 || pageSize.height > 700) {
    throw packageError('This workspace supports trim sizes from 70–600 mm wide and 70–700 mm high.')
  }
}

const graphicTags = new Set(['svg', 'g', 'defs', 'title', 'desc', 'rect', 'circle', 'ellipse',
  'line', 'polyline', 'polygon', 'path', 'linearGradient', 'radialGradient', 'stop', 'clipPath'])
const graphicAttrs = new Set(['xmlns', 'viewBox', 'width', 'height', 'preserveAspectRatio', 'id',
  'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'fx', 'fy', 'fr', 'dx', 'dy',
  'd', 'points', 'transform', 'fill', 'fill-opacity', 'fill-rule', 'opacity', 'stroke',
  'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap',
  'stroke-linejoin', 'stroke-miterlimit', 'offset', 'stop-color', 'stop-opacity', 'clip-path',
  'clip-rule', 'clipPathUnits', 'gradientUnits', 'gradientTransform', 'spreadMethod'])

function rasterizeSvg(file) {
  const svg = utf8(file, 'SVG', 250000)
  if (/<!\s*(?:DOCTYPE|ENTITY)/i.test(svg)) throw packageError('Unsupported SVG declarations.')
  const $ = load(svg, { xml: true })
  const root = $.root().children()
  if (root.length !== 1 || !root.is('svg') || root.find('*').length > 1200) {
    throw packageError('SVG must contain a single, bounded drawing.')
  }
  for (const element of [root[0], ...root.find('*').toArray()]) {
    if (!graphicTags.has(element.name)) throw packageError('This SVG contains unsupported elements.')
    for (const [name, value] of Object.entries(element.attribs || {})) {
      if (!graphicAttrs.has(name) ||
          (/url\s*\(/i.test(value) && !/^url\(#[A-Za-z][\w.-]*\)$/.test(value)) ||
          value.includes('\\')) $(element).removeAttr(name)
    }
  }
  const viewBox = root.attr('viewBox')?.trim().split(/[\s,]+/).map(Number)
  const [width, height] = viewBox?.length === 4
    ? viewBox.slice(2)
    : [root.attr('width'), root.attr('height')].map(value =>
      /^\d+(?:\.\d+)?(?:px)?$/.test(value || '') ? Number.parseFloat(value) : NaN)
  if (![width, height].every(value => Number.isFinite(value) && value > 0 && value <= 100000) ||
      Math.max(width, height) / Math.min(width, height) > 50) {
    throw packageError('This SVG needs a supported view box or dimensions.')
  }
  root.attr({ xmlns: 'http://www.w3.org/2000/svg', width: String(width), height: String(height) })
  return new Resvg($.xml(root[0]), {
    fitTo: { mode: width >= height ? 'width' : 'height', value: 1200 },
    font: { loadSystemFonts: false },
  }).render().asPng()
}

function imageBytes(path, buffer) {
  if (/\.svg$/i.test(path)) return { bytes: rasterizeSvg(buffer), mime: 'image/png' }
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    if (buffer.length < 24 || buffer.readUInt32BE(16) * buffer.readUInt32BE(20) > 40000000) {
      throw packageError('PNG dimensions exceed the workspace limit.')
    }
    return { bytes: buffer, mime: 'image/png' }
  }
  if (buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) return { bytes: buffer, mime: 'image/jpeg' }
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return { bytes: buffer, mime: 'image/webp' }
  }
  throw packageError('Choose a local PNG, JPEG, WebP, or supported SVG drawing.')
}

function safePrintCss(input) {
  if (input.length > 30000 || input.includes('<')) throw packageError('Unsupported print CSS.')
  const tree = postcss.parse(input)
  let simplified = false
  tree.walkAtRules(rule => {
    if (!['media', 'supports'].includes(rule.name.toLowerCase())) {
      rule.remove()
      simplified = true
    }
  })
  tree.walkDecls(decl => {
    if (/url\s*\(|image-set\s*\(|\\|expression\s*\(/i.test(decl.value)) {
      decl.remove()
      simplified = true
    }
  })
  tree.walkRules(rule => {
    rule.selectors = rule.selectors.map(selector =>
      selector.replace(/^(?:html\s+body|body|html|:root)(?=[\s.#[:>+~]|$)/, ':scope'))
  })
  return { css: cleanCss(tree.toString()), simplified }
}

async function project(bytes, { includeCover = true, prepareAssets = false } = {}) {
  const { manifest, files } = await readOmegaArchive(bytes)
  checkTrim(manifest)
  const warnings = new Set()
  const assets = new Map(), styles = new Map(), styleFiles = new Map(), chapters = []
  let renderAssetBytes = 0, derivedStyleBytes = 0
  if (manifest.bleedMm > 0) {
    warnings.add('Bleed is retained in the manifest. The interior PDF uses the trim size without bleed.')
  }
  function addStylesheet(label, source, prepared) {
    try {
      const { css, simplified } = safePrintCss(prepared ?? utf8(source, label, 65000))
      if (simplified) warnings.add('Some print, font, or URL rules are kept only in the source package.')
      if (!css.trim()) return null
      const key = createHash('sha256').update(css).digest('hex').slice(0, 24)
      if (!styles.has(key)) {
        derivedStyleBytes += Buffer.byteLength(css)
        if (derivedStyleBytes > 240000) throw packageError('The workspace CSS limit was reached.')
        styles.set(key, css)
      }
      return key
    } catch {
      warnings.add('Some stylesheets could not be applied in the workspace.')
      return null
    }
  }
  for (const entry of manifest.readingOrder) {
    if (entry.role === 'cover' && !includeCover) continue
    if (!/\.html?$/i.test(entry.path)) throw packageError('Reading-order items must be HTML files: ' + entry.path)
    const page = load(utf8(files.get(entry.path), entry.path))
    if (page('script,iframe,object,embed,video,audio,form,[style],[srcset]').length) {
      warnings.add('Scripts, embeds, inline styles, and srcset are kept only in the source package.')
    }
    const appliedStyles = new Set()
    for (const link of page('link[rel="stylesheet"]').toArray()) {
      const target = localReference(entry.path, page(link).attr('href'))
      if (!target || !files.has(target)) {
        warnings.add('Some linked stylesheets could not be resolved locally.')
        continue
      }
      if (!styleFiles.has(target)) styleFiles.set(target, addStylesheet(target, files.get(target)))
      const key = styleFiles.get(target)
      if (key) appliedStyles.add(key)
    }
    for (const element of page('style').toArray()) {
      const key = addStylesheet(entry.path, undefined, page(element).text())
      if (key) appliedStyles.add(key)
    }
    for (const element of page('img').toArray()) {
      const image = page(element)
      const target = localReference(entry.path, image.attr('src'))
      if (!target || !files.has(target)) {
        warnings.add('Images with missing or external paths are omitted from the workspace copy.')
        image.remove()
        continue
      }
      if (!prepareAssets) continue
      if (!assets.has(target)) {
        try {
          const converted = imageBytes(target, files.get(target))
          renderAssetBytes += converted.bytes.length
          if (renderAssetBytes > 24 * 1024 * 1024) throw packageError('The image limit was reached.')
          assets.set(target, { ...converted, id: id(), name: posix.basename(target),
            alt: string(image.attr('alt'), 1000), credit: '' })
        } catch {
          assets.set(target, null)
          warnings.add('Some images are retained in the source package but could not be previewed.')
        }
      }
      const resource = assets.get(target)
      if (resource) image.attr('src', '/asset/' + resource.id)
      else image.remove()
    }
    page('style,link,script,iframe,object,embed,video,audio,form,noscript,template').remove()
    const body = page('body')
    const html = body.html() || ''
    if (html.length > 600000) throw packageError('An edited chapter would be too large: ' + entry.path)
    chapters.push({
      title: entry.label?.trim() || page('title').text().trim() || posix.basename(entry.path, posix.extname(entry.path)),
      role: sectionRole(entry.role),
      html,
      omega: { id: entry.id, path: entry.path, kind: entry.kind, styleKeys: [...appliedStyles],
        hasHeading: body.find('h1').length !== 0 },
    })
  }
  if (!chapters.length) throw packageError('Include at least one reading-order item in the editable copy.')
  return { manifest, files, warnings: [...warnings], assets, styles, chapters }
}

export async function inspectOmegaPackage(bytes) {
  const result = await project(bytes, { prepareAssets: true })
  const { title, author, publisher, language, layoutMode, pageSize, bleedMm } = result.manifest
  return {
    title, author, publisher, language, layoutMode, pageSize, bleedMm,
    linkedImages: [...result.assets.values()].filter(Boolean).length,
    readingOrder: result.manifest.readingOrder.map(entry => ({
      id: entry.id, path: entry.path, kind: entry.kind, role: entry.role,
      label: result.chapters.find(chapter => chapter.omega.id === entry.id)?.title || entry.path,
    })),
    warnings: result.warnings,
  }
}

export async function importOmegaPackage(bytes, includeCover) {
  const { manifest, warnings, assets, styles, chapters } = await project(bytes, { includeCover, prepareAssets: true })
  const mapped = [...assets].filter(([, asset]) => asset)
  return saveOmegaBook({
    metadata: { title: manifest.title, author: manifest.author, publisher: manifest.publisher, language: manifest.language },
    dimensions: manifest.pageSize,
    chapters,
    assets: mapped.map(([, asset]) => asset),
    omega: {
      layoutMode: manifest.layoutMode, warnings, styles: Object.fromEntries(styles),
      assetPaths: Object.fromEntries(mapped.map(([path, asset]) => [asset.id, path])),
    },
    archive: bytes,
  })
}

export function originalOmegaDownload(book) {
  return { bytes: omegaArchive(book.id), mime: 'application/zip', name: 'original-omega-project.zip' }
}

const assetExtensions = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }
const pathUrl = path => path.split('/').map(part => encodeURIComponent(part)).join('/')

function freeName(files, name) {
  const ext = posix.extname(name)
  const stem = name.slice(0, -ext.length)
  let result = name, attempt = 1
  const names = new Set([...files.keys()].map(path => path.normalize('NFC').toLowerCase()))
  while (names.has(result.toLowerCase())) result = stem + '-' + attempt++ + ext
  return result
}

function updatedHtml(raw, html, title, language) {
  if (raw !== undefined) {
    const original = utf8(raw, title)
    const document = load(original, { sourceCodeLocationInfo: true })
    const location = document('body')[0]?.sourceCodeLocation
    if (location?.startTag && location.endTag) {
      return original.slice(0, location.startTag.endOffset) + html + original.slice(location.endTag.startOffset)
    }
  }
  return `<!doctype html><html lang="${escape(language)}"><head><meta charset="utf-8"><title>${escape(title)}</title></head><body>${html}</body></html>`
}

export async function exportOmegaPackage(book) {
  const source = book.omega ? await readOmegaArchive(omegaArchive(book.id)) : null
  const files = source?.files || new Map()
  const originals = new Map(source?.manifest.readingOrder.map(entry => [entry.id, entry]) || [])
  const included = new Set()
  const assets = { ...book.omega?.assetPaths }
  for (const info of book.assets) {
    if (assets[info.id]) continue
    const ext = assetExtensions[info.mime]
    if (!ext) continue
    const name = freeName(files, 'assets/workspace-' + info.id + '.' + ext)
    assets[info.id] = name
    files.set(name, asset(book.id, info.id).bytes)
  }
  const readingOrder = book.chapters.map(chapter => {
    const original = originals.get(chapter.omega?.id)
    if (original) included.add(original.id)
    const file = original?.path || freeName(files, 'chapters/workspace-' + chapter.id + '.html')
    const revision = latest(chapter)
    if (!original || revision.id !== chapter.omega.initialRevision) {
      const html = revision.html.replace(/(<img\b[^>]*?\ssrc=")\/asset\/([a-f0-9-]{36})"/g,
        (match, start, assetId) => assets[assetId]
          ? start + pathUrl(posix.relative(posix.dirname(file), assets[assetId])) + '"'
          : match)
      files.set(file, Buffer.from(updatedHtml(files.get(file), html, chapter.title, book.meta.language)))
    }
    return {
      ...original, id: original?.id || chapter.id, path: file, kind: original?.kind || 'flow',
      role: original && sectionRole(original.role) === chapter.role ? original.role : roleForSection[chapter.role],
      label: chapter.title,
    }
  })
  source?.manifest.readingOrder.forEach((entry, index) => {
    if (!included.has(entry.id)) readingOrder.splice(index, 0, entry)
  })
  const kinds = new Set(readingOrder.map(entry => entry.kind))
  const manifest = {
    ...source?.manifest, schemaVersion: '1.0', title: book.meta.title,
    author: book.meta.author?.trim() || 'Unspecified author',
    publisher: book.meta.publisher?.trim() || 'Unspecified publisher',
    language: /^[a-z]{2,8}(?:-[a-z0-9]{1,8})*$/i.test(book.meta.language) ? book.meta.language : 'en',
    layoutMode: kinds.size > 1 ? 'hybrid' : [...kinds][0],
    pageSize: { width: book.design.width, height: book.design.height, unit: 'mm' },
    bleedMm: source?.manifest.bleedMm || 0, readingOrder,
  }
  if (!readingOrder.length || readingOrder.length > 500) throw packageError('Export requires 1–500 reading-order items.')
  files.set('project.json', Buffer.from(JSON.stringify(manifest, null, 2) + '\n'))
  if (files.size > 1000 || [...files.values()].reduce((sum, file) => sum + file.length, 0) > 32 * 1024 * 1024) {
    throw packageError('The portable package exceeds the workspace file or expansion limits.')
  }
  const zip = new JSZip()
  for (const [name, bytes] of files) zip.file(name, bytes, { createFolders: false })
  const bytes = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
  if (bytes.length > maxPackageBytes) throw packageError('The portable package exceeds the 8 MB ZIP limit.')
  await readOmegaArchive(bytes)
  return { bytes, mime: 'application/zip', name: 'omega-book-project.zip' }
}
