import { manuscriptStyleCss } from '../shared/manuscript-styles.js'
import { fitTextThreads, textThreads } from '../shared/text-threads.js'
import { designTokens } from '../shared/design-system.js'
import { chapterGroup, chapterThemeCss } from '../shared/chapter-theme.js'
import { exportWord, printNotes, renderedNotes } from './manuscript.js'
import {
  coverPanels,
  hasFrontCover,
  visualLayoutStyle,
} from '../shared/visual-layout.js'
import { addIndicFonts, indicFamilies, indicFontCss } from './indic-fonts.js'
import { masterFor, runningText, masterScopes } from '../shared/master-pages.js'
import { bookTemplates } from '../shared/book-templates.js'
import { blockStyle } from '../shared/design-blocks.js'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright-core'
import JSZip from 'jszip'
import postcss from 'postcss'
import { load } from 'cheerio'
import { asset, cleanBuilder, escape, folder, latest, need } from './books.js'

const typeExt = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
}
const assetName = (info) => info.id + '.' + typeExt[info.mime]
const lang = (book) =>
  /^[a-z]{2,8}(-[a-z0-9]{1,8})*$/i.test(book.meta.language || '')
    ? book.meta.language
    : 'en'
const safeTitle = (book) =>
  book.meta.title
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 70) || 'book'
export const fingerprint = (book) => {
  const { savedLayouts, coverBuilders, ...design } = book.design
  return createHash('sha256')
    .update(
      JSON.stringify([
        book.meta.title,
        book.meta.language,
        book.chapters.map((ch) => [ch.id, ch.title, ch.role, ch.volume || '', ch.part || '', latest(ch).id]),
        { ...design, cover: [], wrap: null },
        ...(book.omega ? [book.omega.styles, book.chapters.map(ch => ch.omega || null)] : []),
      ]),
    )
    .digest('hex')
}
export function assetUrls(book, prefix) {
  return Object.fromEntries(
    book.assets.map((info) => [
      info.id,
      prefix === 'data'
        ? 'data:' +
          info.mime +
          ';base64,' +
          asset(book.id, info.id).bytes.toString('base64')
        : prefix + assetName(info),
    ]),
  )
}
const resolveAssets = (html, urls) =>
  html.replace(
    /(<img\b[^>]*?\ssrc=")\/asset\/([a-f0-9-]{36})"/g,
    (_, before, key) => before + escape(urls[key] || '') + '"',
  )
export function document(book, title, body, css = '', links = '') {
  return `<!doctype html><html lang="${lang(book)}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline' 'self' file:; img-src 'self' data: file:; font-src 'self' file: data:; base-uri 'none'; form-action 'none'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title>${links}<style>${css}</style></head><body>${body}</body></html>`
}
export function bookCss(d, fontPrefix = null) {
  return `${indicFontCss(fontPrefix)}@page{size:${d.width}mm ${d.height}mm;margin:0}*{box-sizing:border-box}body{margin:0;background:#fff;color:#28271f}
.page{position:relative;width:${d.width}mm;height:${d.height}mm;padding:${d.top}mm ${d.outside}mm ${d.bottom}mm ${d.inside}mm;break-after:page;background:white}
.page:last-child{break-after:auto}.page.verso{padding-right:${d.inside}mm;padding-left:${d.outside}mm}
.page.fixed-page{padding:0;overflow:hidden}.fixed-page>.flow{column-count:1}
.flow{display:flow-root;height:100%;font:${d.size}pt/${d.leading} ${d.font},${indicFamilies},serif;overflow-wrap:anywhere;column-count:${d.columns || 1};column-gap:${d.columnGap || 6}mm;column-fill:auto}
.flow p{text-align:justify;text-align-last:left;hyphens:auto}.flow :is(h1,h2,h3,h4,figcaption){text-align:left;line-height:1.23}
.flow img[data-wrap="left"]{float:left;width:45%;margin:0 .8em .5em 0}.flow img[data-wrap="right"]{float:right;width:45%;margin:0 0 .5em .8em}.flow :is(figure,table,img){break-inside:avoid}
.flow h1{font-size:2em;margin:0 0 1.05em}.flow p{margin:0 0 .7em}.flow img{max-width:100%;height:auto}.flow figure{margin:1em 0}.flow table{border-collapse:collapse;max-width:100%}.flow :is(td,th){border:1px solid #aaa;padding:.25em}
.folio{position:absolute;bottom:5mm;left:0;width:100%;text-align:center;font:9pt serif}.layer{position:absolute;overflow-wrap:anywhere;white-space:pre-wrap;font-family:Georgia,${indicFamilies},serif;line-height:1.12}.layer img{display:block;width:100%;height:auto}
${bookTemplates[d.theme]?.css || ''}
${chapterThemeCss(d.chapterTheme, '.flow .chapter-heading')}
.print-footnotes{position:absolute;bottom:${d.bottom}mm;left:${d.inside}mm;right:${d.outside}mm;border-top:1px solid #9a998c;padding:.45em 0 0;margin:0;font:${Math.max(7, d.size * .78)}pt/1.3 ${d.font},${indicFamilies},serif;overflow-wrap:anywhere}
.verso>.print-footnotes{left:${d.outside}mm;right:${d.inside}mm}
.print-footnotes:empty{display:none}
.print-footnotes p{margin:0 0 .25em}
.flow a[role="doc-noteref"],.print-footnotes a{color:inherit;text-decoration:none}
${designTokens(d.designSystem, '.page')}
${d.designSystem ? '.page{background:var(--book-paper);color:var(--book-ink)}.flow{font-family:var(--book-body-font),'+indicFamilies+',serif}.flow :is(h1,h2,h3,h4){font-family:var(--book-heading-font),'+indicFamilies+',serif}' : ''}
${d.css}
${visualLayoutStyle(d.font, d.size, d.leading, d.designSystem)}
.page>.visual-layout{position:absolute;top:${d.top}mm;right:${d.outside}mm;bottom:${d.bottom}mm;left:${d.inside}mm;overflow:hidden;isolation:isolate}
.page.verso>.visual-layout{right:${d.inside}mm;left:${d.outside}mm}`
}
function bookRenderCss(book, fontPrefix) {
  const styles = Object.entries(book.omega?.styles || {}).map(([key, css]) =>
    `@scope (.flow[data-omega-styles~="${key}"]) {${css}}`)
  return bookCss(book.design, fontPrefix) + styles.join('\n') +
    manuscriptStyleCss(book.design.manuscriptStyles, '.flow')
}
function layerHtml(layer, urls) {
  const style = Object.entries(blockStyle(layer))
    .map(
      ([key, value]) =>
        key.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase()) +
        ':' +
        value,
    )
    .join(';')
  const tags = { heading: 'h2', quote: 'blockquote' }
  const tag = tags[layer.kind] || 'div'
  const inner = layer.asset
    ? urls[layer.asset]
      ? `<img src="${escape(urls[layer.asset])}" alt="${escape(urls.alt?.[layer.asset])}">`
      : ''
    : escape(layer.text)
  return `<${tag} class="layer${layer.kind === 'frame' ? ' text-frame' : ''}"${layer.threadFrame ? ` data-thread-frame="${escape(layer.id)}"` : ''} style="margin:0;${escape(style)}"${layer.kind === 'divider' ? ' role="separator"' : ''}>${inner}</${tag}>`
}
export const renderLayers = (layers, urls) =>
  layers.map((layer) => layerHtml(layer, urls)).join('')
function masterCss(design) {
  return Object.keys(masterScopes)
    .map((key) => {
      const css = design.masters?.[key]?.css
      return (css ? `@scope ([data-master="${key}"]) {${css}}` : '') +
        visualCss(design.masters?.[key]?.builder, 'master-' + key)
    })
    .join('')
}
function visualMarkup(builder, key, urls, running) {
  if (!builder?.html) return ''
  let html = builder.html
  if (running && html.includes('data-running=')) {
    const content = load(html, null, false)
    content('[data-running]').each((_, node) => {
      const block = content(node)
      const kind = block.attr('data-running')
      if (['bookTitle', 'sectionTitle', 'pageNumber'].includes(kind))
        block.text(runningText({ kind }, running.book, running.section, running.index))
    })
    html = content.html()
  }
  return `<section class="visual-layout" data-visual-layout="${escape(key)}">${resolveAssets(html, urls)}</section>`
}
function visualCss(builder, key) {
  if (!builder?.css) return ''
  const css = postcss.parse(builder.css)
  // GrapesJS edits an iframe body; the print renderer mounts that artboard in a section.
  css.walkRules((rule) => {
    rule.selectors = rule.selectors.map((selector) =>
      selector.replace(/^(?:html\s+body|html|body|:root)(?=$|[\s.#:[>+~])/i, ':scope'))
  })
  return `@scope ([data-visual-layout="${escape(key)}"]) {${css.toString()}}`
}
function pageStyle(design, key) {
  const override = design.overrides[key]
  return scopeCss(override?.css, key) + visualCss(override?.builder, key)
}
function pageBody(page, index, book, urls, showLayers = true, showPageBuilder = true) {
  const override = book.design.overrides[page.key]
  const master = book.design.masters?.[page.master]
  const customLayers = (override?.layers || []).map((layer) => ({
    ...layer,
    ...(layer.kind === 'frame' && {
      threadFrame: !page.frameText,
      text: page.frameText?.[layer.id] ?? layer.text,
    }),
  }))
  const pageLayers = [...(master?.layers || []), ...customLayers]
  const rendered = showLayers
    ? renderLayers(
        pageLayers.map((layer) => ({
          ...layer,
          text: runningText(layer, book.meta.title, page.title, index),
        })),
        urls,
      )
    : ''
  const folio =
    !showLayers || page.kind === 'fixed' ||
    master?.hideFolio ||
    pageLayers.some((layer) => layer.kind === 'pageNumber') ||
    [master?.builder, override?.builder].some((builder) =>
      builder?.html.includes('data-running="pageNumber"'))
      ? ''
      : `<span class="folio">${index + 1}</span>`
  const styleKeys = page.styleKeys?.length ? ` data-omega-styles="${page.styleKeys.join(' ')}"` : ''
  const fixed = page.kind === 'fixed' ? ' fixed-page' : ''
  const notes = page.footnotes
    ? `<aside class="print-footnotes" aria-label="Footnotes">${page.footnotes}</aside>` : ''
  const running = { book: book.meta.title, section: page.title, index }
  const visualMaster = visualMarkup(master?.builder, 'master-' + page.master, urls, running)
  const visualPage = showPageBuilder ? visualMarkup(override?.builder, page.key, urls, running) : ''
  const flowHeight = notes ? ` style="height:calc(100% - ${page.footnoteSpace}px)"` : ''
  return `<main class="page ${index % 2 ? 'verso' : 'recto'}${fixed}" id="page-${page.key}" data-role="${page.role}" data-master="${page.master}"><div class="flow"${styleKeys}${flowHeight}>${resolveAssets(page.html, urls)}</div>${notes}${visualMaster}${visualPage}${rendered}${folio}</main>`
}
function scopeCss(src, key) {
  // The scope keeps page rules confined to their matching artboard.
  return `@scope ([id="page-${key}"]) {${src || ''}}`
}
const useBundledChromium = process.env.BOOK_WRITER_BUNDLED_CHROMIUM === '1'
let browserPromise
let contextPromise
let renderTail = Promise.resolve()
async function launchRenderer() {
  if (useBundledChromium) {
    const runtimeFolder = resolve(folder, 'chromium-158')
    await mkdir(runtimeFolder, { recursive: true, mode: 0o700 })
    // Hostinger's system temporary directory cannot run the Chromium binary.
    process.env.TMPDIR = runtimeFolder
    const { default: bundled } = await import('@sparticuz/chromium')
    bundled.setGraphicsMode = false
    const binary = await bundled.executablePath()
    const fontConfig = resolve(runtimeFolder, 'writer-fonts.conf')
    await writeFile(fontConfig, `<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd">
<fontconfig>
  <dir>${escape(resolve(runtimeFolder, 'fonts'))}</dir>
  <cachedir>${escape(resolve(runtimeFolder, 'font-cache'))}</cachedir>
  <alias><family>serif</family><prefer><family>Open Sans</family></prefer></alias>
  <alias><family>sans-serif</family><prefer><family>Open Sans</family></prefer></alias>
</fontconfig>
`, { mode: 0o600 })
    const status = await readFile('/proc/self/status', 'utf8').catch(() => '')
    const cpu = status.match(/^Cpus_allowed_list:\s*(\d+)/m)?.[1]
    let executablePath = binary
    if (cpu) {
      // Keep the renderer within the shared account's process budget.
      executablePath = resolve(runtimeFolder, 'launch-chromium')
      await writeFile(executablePath, [
        '#!/bin/sh',
        'if command -v taskset >/dev/null 2>&1 && taskset -c "$ABW_RENDER_CPU" /bin/true >/dev/null 2>&1; then',
        '  exec taskset -c "$ABW_RENDER_CPU" "$ABW_CHROMIUM" "$@"',
        'fi',
        'exec "$ABW_CHROMIUM" "$@"',
        '',
      ].join('\n'), { mode: 0o700 })
    }
    return chromium.launch({
      executablePath,
      env: {
        ...process.env,
        FONTCONFIG_FILE: fontConfig,
        FONTCONFIG_PATH: runtimeFolder,
        ABW_CHROMIUM: binary,
        ABW_RENDER_CPU: cpu || '',
      },
      args: [
        ...bundled.args.filter((flag) => ![
          '--allow-running-insecure-content', '--disable-web-security',
        ].includes(flag)),
        '--single-process',
        '--disable-gpu',
        '--disable-software-rasterizer',
        '--num-raster-threads=1',
        '--renderer-process-limit=1',
      ],
    })
  }
  return chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  })
}

async function browser() {
  browserPromise ||= launchRenderer()
    .then((instance) => {
      instance.on('disconnected', () => {
        browserPromise = undefined
        contextPromise = undefined
      })
      return instance
    })
    .catch((error) => {
      browserPromise = undefined
      throw error
    })
  return browserPromise
}
async function renderPage(action) {
  const instance = await browser()
  // A single Chromium process can retain one context for sequential offline pages.
  if (useBundledChromium) {
    contextPromise ||= instance.newContext({ javaScriptEnabled: false }).catch((error) => {
      contextPromise = undefined
      throw error
    })
  }
  const page = useBundledChromium
    ? await (await contextPromise).newPage()
    : await instance.newPage({ javaScriptEnabled: false })
  try {
    await page.route('**/*', (route) => route.abort())
    return await action(page)
  } finally {
    await page.close()
  }
}
function tab(action) {
  if (!useBundledChromium) return renderPage(action)
  const pending = renderTail.then(() => renderPage(action))
  renderTail = pending.catch(() => {})
  return pending
}
export function shutdownRenderer() {
  return browserPromise?.then((instance) => instance.close())
}
function loadPrintFonts(page) {
  return page.evaluate(async () => {
    await Promise.allSettled([
      document.fonts.load('12pt "Noto Sans Meetei Mayek"', 'ꯀ'),
      document.fonts.load('12pt "Noto Sans Bengali"', 'ক'),
    ])
    await document.fonts.ready
  })
}
const getUrls = (book, prefix) => ({
  ...assetUrls(book, prefix),
  alt: Object.fromEntries(book.assets.map((info) => [info.id, info.alt])),
})
function chapterHeading(ch, previous) {
  const group = chapterGroup(ch)
  const groupHeading = group && group !== chapterGroup(previous || {})
    ? `<p class="chapter-group">${escape(group)}</p>` : ''
  const heading = ch.omega?.hasHeading ? '' : `<h1 class="chapter-heading">${escape(ch.title)}</h1>`
  return groupHeading && heading ? `<header class="chapter-opener">${groupHeading}${heading}</header>`
    : groupHeading + heading
}
function ebookCss(book, prefix) {
  const system = book.design.designSystem
  return indicFontCss(prefix) + designTokens(system) +
    `body{line-height:1.5;font-family:${indicFamilies},serif}
    img{max-width:100%;height:auto}
    img[data-wrap="left"]{float:left;width:45%;margin:0 .75em .5em 0}
    img[data-wrap="right"]{float:right;width:45%;margin:0 0 .5em .75em}
    figure{margin-inline:0}
    ${system ? `body{font-family:var(--book-body-font),${indicFamilies},serif;color:var(--book-ink);background:var(--book-paper)}
      :is(h1,h2,h3,h4){font-family:var(--book-heading-font),${indicFamilies},serif}` : ''}
    ${chapterThemeCss(book.design.chapterTheme, '.chapter-heading')}
    ${manuscriptStyleCss(book.design.manuscriptStyles)}`
}
export function ebookPreview(book, section, scale) {
  const index = book.chapters.findIndex((chapter) => chapter.id === section)
  need(index >= 0, 'Chapter not found.', 404)
  const ch = book.chapters[index]
  return document(book, ch.title,
    chapterHeading(ch, book.chapters[index - 1]) +
      resolveAssets(renderedNotes(latest(ch).html, ch.id), getUrls(book, 'data')),
    ebookCss(book, null) + `body{font-size:${scale}%;max-width:50em;margin:1.25em auto;padding:0 1em;overflow-wrap:anywhere}`)
}
const layouts = new Map()
export async function paginate(book) {
  const key = fingerprint(book)
  if (layouts.has(key)) return layouts.get(key)
  const pending = tab(async (page) => {
    const urls = getUrls(book, 'data')
    const sections = book.chapters.map((ch, index) => {
      const fixed = ch.omega?.kind === 'fixed'
      const content = fixed
        ? { html: renderedNotes(latest(ch).html, ch.id), notes: {} }
        : printNotes(latest(ch).html, ch.id)
      return {
        id: ch.id,
        role: ch.role,
        title: ch.title,
        kind: fixed ? 'fixed' : 'flow',
        styleKeys: ch.omega?.styleKeys || [],
        notes: content.notes,
        html: chapterHeading(ch, book.chapters[index - 1]) + content.html,
      }
    })
    const masters = book.design.masters || {}
    const source = sections
      .map(
        (section) =>
          `<template>${resolveAssets(section.html, urls)}</template>`,
      )
      .join('')
    const overrideCss = Object.entries(book.design.overrides)
      .map(([id]) => pageStyle(book.design, id))
      .join('')
    await page.setContent(
      document(
        book,
        'Pagination',
        source + '<main class="page"><div class="flow"></div><aside class="print-footnotes"></aside></main>',
        bookRenderCss(book) + masterCss(book.design) + overrideCss,
      ),
    )
    await loadPrintFonts(page)
    const slots = ['front', 'chapter', 'back'].map((role) => [
      role,
      [0, 1].map((index) =>
        [false, true].map((opener) => masterFor(masters, index, role, opener)),
      ),
    ])
    const result = await page.evaluate(
      async ({ sections, urlIds, slots }) => {
        const byRole = new Map(slots)
        const surface = document.querySelector('main')
        const flow = surface.firstElementChild
        const noteArea = surface.querySelector('.print-footnotes')
        let noteSpace = 0
        let noteIds = ''
        function layoutNotes(notes) {
          if (!Object.keys(notes).length && !noteIds) return
          const ids = [...new Set([...flow.querySelectorAll('a[role="doc-noteref"]')]
            .map((link) => link.hash.slice(1)).filter((key) => Object.hasOwn(notes, key)))]
          const key = ids.join(' ')
          if (key === noteIds) return
          noteIds = key
          noteArea.replaceChildren(...ids.map((id) => {
            const note = notes[id]
            const line = document.createElement('p')
            line.id = id
            line.textContent = note.number + '. ' + note.text
            return line
          }))
          noteSpace = ids.length ? Math.ceil(noteArea.getBoundingClientRect().height) + 8 : 0
          flow.style.height = noteSpace ? 'calc(100% - ' + noteSpace + 'px)' : ''
        }
        const pages = []
        const problems = []
        const originals = new Map(
          Object.entries(urlIds)
            .filter(([key]) => key !== 'alt')
            .map(([key, url]) => [url, '/asset/' + key]),
        )
        const countWords = (node) => {
          const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
          const points = []
          while (walker.nextNode()) {
            if (walker.currentNode.parentElement.closest('a[role="doc-noteref"]')) continue
            for (const match of walker.currentNode.data.matchAll(/\s+/gu)) {
              points.push([walker.currentNode, match.index + match[0].length])
            }
          }
          return points
        }
        const split = (node, point) => {
          const range = document.createRange()
          range.selectNodeContents(node)
          range.setEnd(...point)
          const first = node.cloneNode(false)
          first.append(range.cloneContents())
          range.selectNodeContents(node)
          range.setStart(...point)
          const next = node.cloneNode(false)
          next.removeAttribute('id')
          next.append(range.cloneContents())
          return [first, next]
        }
        const images = [...document.querySelectorAll('template')].flatMap(
          (t) => [...t.content.querySelectorAll('img')],
        )
        const missing = await Promise.all(
          images.map(async (image) => {
            const decoded = new Image()
            decoded.src = image.getAttribute('src')
            try {
              await decoded.decode()
              return false
            } catch {
              return true
            }
          }),
        )
        if (missing.some(Boolean))
          problems.push('One or more manuscript images could not be decoded.')
        const fits = (notes) => {
          layoutNotes(notes)
          return flow.scrollHeight <= flow.clientHeight + 1 &&
          flow.scrollWidth <= flow.clientWidth + 1 &&
          [...flow.children].every(
            (node) =>
              node.getBoundingClientRect().bottom <=
              flow.getBoundingClientRect().bottom + 1,
          )
        }
        for (const [sectionIndex, template] of [
          ...document.querySelectorAll('template'),
        ].entries()) {
          const section = sections[sectionIndex]
          const occurrences = new Map()
          const anchorFor = (node) => {
            if (
              node.matches('h1,.chapter-opener') &&
              node === template.content.firstElementChild
            )
              return 'opener'
            const source = node.id || node.outerHTML
            let hash = 2166136261
            for (let i = 0; i < source.length; i++)
              hash = Math.imul(hash ^ source.charCodeAt(i), 16777619)
            const key = (hash >>> 0).toString(36)
            const occurrence = occurrences.get(key) || 0
            occurrences.set(key, occurrence + 1)
            return key + '-' + occurrence
          }
          const start = (anchor, offset) => {
            surface.id = 'page-' + section.id + ':' + anchor + ':' + offset
            surface.className = 'page ' + (pages.length % 2 ? 'verso' : 'recto')
            surface.classList.toggle('fixed-page', section.kind === 'fixed')
            flow.dataset.omegaStyles = section.styleKeys.join(' ')
            surface.dataset.role = section.role
            surface.dataset.master = byRole.get(section.role)[pages.length % 2][
              anchor === 'opener' ? 1 : 0
            ]
          }
          const emit = () => {
            layoutNotes(section.notes)
            for (const image of flow.querySelectorAll('img'))
              image.setAttribute(
                'src',
                originals.get(image.getAttribute('src')) || '/asset/missing',
              )
            pages.push({
              key: surface.id.slice(5),
              role: section.role,
              title: section.title,
              master: surface.dataset.master,
              kind: section.kind,
              styleKeys: section.styleKeys,
              html: flow.innerHTML,
              footnotes: noteArea.innerHTML,
              footnoteSpace: noteSpace,
            })
            flow.replaceChildren()
            layoutNotes({})
          }
          if (section.kind === 'fixed') {
            start('opener', 0)
            flow.append(template.content.cloneNode(true))
            if (!fits(section.notes)) problems.push('Fixed page “' + section.title + '” exceeds the trim. Review its proof before exporting.')
            emit()
            continue
          }
          for (let node of [...template.content.childNodes]) {
            if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim())
              continue
            if (node.nodeType === Node.TEXT_NODE) {
              const p = document.createElement('p')
              p.append(node)
              node = p
            }
            if (node.nodeType !== Node.ELEMENT_NODE) continue
            const anchor = anchorFor(node)
            let done = false
            let offset = 0
            while (!done) {
              if (pages.length >= 2000)
                throw new Error('This edition exceeds 2,000 pages.')
              if (!flow.childNodes.length) start(anchor, offset)
              flow.append(node)
              for (const image of node.querySelectorAll('img'))
                if (!image.complete) await image.decode().catch(() => {})
              if (node.tagName === 'IMG' && !node.complete)
                await node.decode().catch(() => {})
              if (fits(section.notes)) {
                done = true
                continue
              }
              node.remove()
              const points =
                node.matches('p,blockquote,div') &&
                !node.querySelector('img,table,figure,ul,ol')
                  ? countWords(node)
                  : []
              let best,
                low = 0,
                high = points.length - 1
              while (low <= high) {
                const mid = (low + high) >> 1
                const [first, next] = split(node, points[mid])
                flow.append(first)
                if (next.textContent.trim() && fits(section.notes)) {
                  best = [first, next]
                  low = mid + 1
                } else high = mid - 1
                first.remove()
              }
              if (best) {
                offset += best[0].textContent.length
                flow.append(best[0])
                emit()
                node = best[1]
              } else if (flow.childNodes.length) emit()
              else {
                flow.append(node)
                problems.push(
                  'A block in ' +
                    section.id +
                    ' exceeds the page. Resize it or split it before print submission.',
                )
                emit()
                done = true
              }
            }
          }
          if (flow.childNodes.length) emit()
        }
        return { pages, problems: [...new Set(problems)] }
      },
      { sections, urlIds: urls, slots },
    )
    const keys = new Set(result.pages.map((p) => p.key))
    for (const key of Object.keys(book.design.overrides))
      if (!keys.has(key))
        result.problems.push(
          'A page customization needs reassignment after reflow: ' + key,
        )
    if (
      Object.values(book.design.overrides).some(
        (item) =>
          item.builder || item.layers?.some((layer) => layer.kind === 'frame'),
      ) ||
      Object.values(masters).some((item) =>
        item.builder || item.layers?.some((layer) => layer.kind === 'frame'),
      )
    ) {
      const markup = result.pages
        .map((sheet, index) => pageBody(sheet, index, book, urls))
        .join('')
      await page.setContent(
        document(
          book,
          'Frame preflight',
          markup,
          bookRenderCss(book) + masterCss(book.design) + overrideCss,
        ),
      )
      const frames = result.pages.flatMap((sheet, index) =>
        (book.design.overrides[sheet.key]?.layers || [])
          .filter(({ kind }) => kind === 'frame')
          .map((frame) => ({ ...frame, page: index + 1 })))
      const { stories, invalid } = textThreads(frames)
      for (const number of new Set(frames.filter(({ id }) => invalid.includes(id)).map(({ page }) => page))) {
        result.problems.push(`Page ${number}: a text frame has an invalid link. Check its next frame in Page composition.`)
      }
      if (stories.length) {
        await loadPrintFonts(page)
        const fitted = await page.evaluate(fitTextThreads, { stories })
        const text = new Map(fitted.map(([id, value]) => [id, value]))
        for (const sheet of result.pages) {
          sheet.frameText = Object.fromEntries((book.design.overrides[sheet.key]?.layers || [])
            .filter(({ id }) => text.has(id)).map(({ id }) => [id, text.get(id)]))
        }
      }
      const clipped = await page.evaluate(async () => {
        await document.fonts.ready
        return [...document.querySelectorAll('.page')].map((sheet, index) => ({
          page: index + 1,
          builder: [...sheet.querySelectorAll('.visual-layout')].some(
            (element) =>
              element.scrollHeight > element.clientHeight + 1 ||
              element.scrollWidth > element.clientWidth + 1,
          ),
          frame: [...sheet.querySelectorAll('.text-frame')].some(
            (frame) =>
              frame.scrollHeight > frame.clientHeight + 1 ||
              frame.scrollWidth > frame.clientWidth + 1 ||
              frame.getBoundingClientRect().bottom >
                sheet.getBoundingClientRect().bottom + 1 ||
              frame.getBoundingClientRect().right >
                sheet.getBoundingClientRect().right + 1,
          ),
        }))
      })
      for (const item of clipped) {
        if (item.frame)
          result.problems.push(
            'Page ' +
              item.page +
              ': a text frame overflows. Resize it or shorten its text.',
          )
        if (item.builder)
          result.problems.push(
            'Page ' +
              item.page +
              ': the visual layout exceeds the print content area.',
          )
      }
    }
    return { ...result, revision: key, count: result.pages.length }
  })
  layouts.set(key, pending)
  if (layouts.size > 8) layouts.delete(layouts.keys().next().value)
  try {
    return await pending
  } catch (error) {
    layouts.delete(key)
    throw error
  }
}
export async function preview(book, index, showLayers = true, masterScope) {
  const layout = await paginate(book)
  const source = layout.pages[index]
  need(source, 'Page unavailable.', 404)
  const page = {
    ...source,
    ...(masterScope && { master: masterScope }),
    html: source.html.replace(/(<a\b[^>]*?)\s+href="[^"]*"/gi, '$1'),
  }
  return document(
    book,
    book.meta.title,
    pageBody(page, index, book, getUrls(book, 'data'), showLayers, !masterScope),
    bookRenderCss(book) +
      masterCss(book.design) +
      (masterScope ? '' : pageStyle(book.design, page.key)),
  )
}
async function renderPdf(html) {
  return tab(async (page) => {
    await page.setContent(html, { waitUntil: 'load' })
    await loadPrintFonts(page)
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images].map((img) => img.decode().catch(() => {})),
      )
    })
    return page.pdf({
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
    })
  })
}
function ebookContents(entries, levels = ['volume', 'part']) {
  const [level, ...remaining] = levels
  if (!level) return entries.map(({ title, href }) =>
    `<li><a href="${href}">${escape(title)}</a></li>`).join('')
  const groups = []
  for (const entry of entries) {
    const title = entry[level]
    if (groups.length && groups.at(-1).title === title) groups.at(-1).entries.push(entry)
    else groups.push({ title, entries: [entry] })
  }
  return groups.map(({ title, entries }) => {
    const children = ebookContents(entries, remaining)
    return title ? `<li><span>${escape(title)}</span><ol>${children}</ol></li>` : children
  }).join('')
}
export async function epub(book) {
  const zip = new JSZip()
  const manifest = []
  const spine = []
  const nav = []
  const chapterAnchors = new Map()
  book.chapters.forEach((ch, i) => {
    const content = load(latest(ch).html, null, false)
    content('[id]').each((_index, node) => {
      const key = content(node).attr('id')
      if (!chapterAnchors.has(key))
        chapterAnchors.set(key, 'section-' + (i + 1) + '.xhtml')
    })
  })
  const ext = 'application/xhtml+xml'
  const urls = getUrls(book, 'assets/')
  for (const info of book.assets)
    if (info.mime === 'image/webp') urls[info.id] = 'assets/' + info.id + '.jpg'
  const doc = (title, body) =>
    `<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="${lang(book)}"><head><title>${escape(title)}</title><link rel="stylesheet" href="reader.css" type="text/css"/></head><body>${body}</body></html>`
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' })
  zip.file(
    'META-INF/container.xml',
    '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="EPUB/package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
  )
  zip.file(
    'EPUB/reader.css',
    ebookCss(book, 'fonts/'),
  )
  manifest.push(
    '<item id="style" href="reader.css" media-type="text/css"/>',
    `<item id="nav" href="nav.xhtml" media-type="${ext}" properties="nav"/>`,
  )
  addIndicFonts(zip, 'EPUB/fonts/', manifest)
  for (const [i, ch] of book.chapters.entries()) {
    const name = 'section-' + (i + 1)
    const content = load(resolveAssets(renderedNotes(latest(ch).html, ch.id, true), urls), null, false)
    content('img')
      .filter((_, img) => !content(img).attr('src'))
      .remove()
    const localIds = new Set(
      content('[id]')
        .map((_index, node) => content(node).attr('id'))
        .get(),
    )
    content('a[href^="#"]').each((_index, node) => {
      const link = content(node)
      const href = link.attr('href')
      const target = href.slice(1)
      if (!localIds.has(target) && chapterAnchors.has(target))
        link.attr('href', chapterAnchors.get(target) + href)
    })
    const xml = load(content.html(), { xml: { decodeEntities: true } }, false)
      .xml()
      .replace(
        /&(nbsp|copy|mdash|ndash|hellip);/g,
        (_m, key) =>
          ({
            nbsp: '&#160;',
            copy: '&#169;',
            mdash: '&#8212;',
            ndash: '&#8211;',
            hellip: '&#8230;',
          })[key],
      )
    zip.file(
      'EPUB/' + name + '.xhtml',
      doc(
        ch.title,
        `<section epub:type="${ch.role === 'chapter' ? 'chapter' : ch.role + 'matter'}">${chapterHeading(ch, book.chapters[i - 1])}${xml}</section>`,
      ),
    )
    manifest.push(
      `<item id="${name}" href="${name}.xhtml" media-type="${ext}"/>`,
    )
    spine.push(`<itemref idref="${name}"/>`)
    nav.push({ title: ch.title, volume: ch.volume, part: ch.part, href: name + '.xhtml' })
  }
  for (const info of book.assets) {
    const original = asset(book.id, info.id)
    let bytes = original.bytes
    let mime = info.mime
    if (mime === 'image/webp') {
      bytes = await coverImage(
        book,
        `<img src="data:${mime};base64,${bytes.toString('base64')}" alt="">`,
        'body{margin:0} img{display:block}',
        'img',
      )
      mime = 'image/jpeg'
    }
    zip.file('EPUB/' + urls[info.id], bytes)
    manifest.push(
      `<item id="a-${info.id}" href="${urls[info.id]}" media-type="${mime}"/>`,
    )
  }
  if (hasFrontCover(book.design)) {
    zip.file('EPUB/cover.jpg', await coverImage(book))
    manifest.push(
      '<item id="cover-image" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>',
    )
  }
  zip.file(
    'EPUB/nav.xhtml',
    doc(
      'Contents',
      `<nav epub:type="toc" id="toc"><h1>Contents</h1><ol>${ebookContents(nav)}</ol></nav>`,
    ),
  )
  const date = book.updated.replace(/\.\d+Z$/, 'Z')
  zip.file(
    'EPUB/package.opf',
    `<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="book-id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="book-id">${escape(book.meta.isbn || 'urn:uuid:' + book.id)}</dc:identifier><dc:title>${escape(book.meta.title)}</dc:title><dc:creator>${escape(book.meta.author)}</dc:creator><dc:language>${lang(book)}</dc:language><dc:publisher>${escape(book.meta.publisher)}</dc:publisher><meta property="dcterms:modified">${date}</meta></metadata><manifest>${manifest.join('')}</manifest><spine>${spine.join('')}</spine></package>`,
  )
  return zip.generateAsync({ type: 'nodebuffer' })
}
function coverArt(book, wrap, urls, fontPrefix = null) {
  const { width, height, cover } = book.design
  const bleed = wrap?.bleed || 0
  const spine = wrap?.spine || 0
  const full = wrap ? 2 * width + spine + 2 * bleed : width
  const panels = wrap
    ? [
        ['back', bleed, width],
        ['spine', bleed + width, spine],
        ['front', bleed + width + spine, width],
      ]
    : [['front', 0, width]]
  const css = `${indicFontCss(fontPrefix)}@page{size:${full}mm ${height + 2 * bleed}mm;margin:0}body{margin:0}.cover{position:relative;width:${full}mm;height:${height + 2 * bleed}mm;background:${book.design.designSystem?.paper || '#f1e7d4'};overflow:hidden}.panel{position:absolute;top:${bleed}mm;height:${height}mm}.layer{position:absolute;white-space:pre-wrap;overflow-wrap:anywhere;font-family:Georgia,${indicFamilies},serif;line-height:1.12}.layer img{display:block;width:100%}`
  return {
    css:
      css +
      visualLayoutStyle(
        book.design.font,
        book.design.size,
        book.design.leading,
        book.design.designSystem,
      ) +
      '.panel>.visual-layout{position:absolute;inset:0;overflow:hidden;isolation:isolate}' +
      coverPanels
        .map((panel) => visualCss(book.design.coverBuilders?.[panel], panel))
        .join(''),
    body:
      '<main class="cover">' +
      panels
        .map(
          ([name, x, w]) =>
            `<section class="panel" style="left:${x}mm;width:${w}mm">${visualMarkup(book.design.coverBuilders?.[name], name, urls)}${renderLayers(
              cover.filter((layer) => layer.panel === name),
              urls,
            )}</section>`,
        )
        .join('') +
      '</main>',
  }
}
export function designArtboardPreview(book, size, artboard, cover = false) {
  const css = `body{margin:0}.visual-layout{position:relative;width:${size.widthMm}mm;height:${size.heightMm}mm;overflow:hidden;background:${book.design.designSystem?.paper || (cover ? '#f1e7d4' : '#fff')}}`
    + visualLayoutStyle(book.design.font, book.design.size, book.design.leading, book.design.designSystem)
    + visualCss(artboard, 'review')
  const content = artboard || { html: '<p>This artboard is empty.</p>' }
  return document(book, 'Visual artboard', visualMarkup(content, 'review', getUrls(book, 'data')), css)
}
export async function checkArtboardStyles(book, size, source, checks, cover) {
  const artboard = cleanBuilder(source)
  need(artboard, 'Add editable content before submitting the design.')
  const failure = await tab(async (page) => {
    await page.setViewportSize({
      width: Math.max(1, Math.round(size.widthMm * 96 / 25.4)),
      height: Math.max(1, Math.round(size.heightMm * 96 / 25.4)),
    })
    await page.setContent(designArtboardPreview(book, size, artboard, cover))
    await loadPrintFonts(page)
    return page.evaluate((checks) => {
      const canvas = document.querySelector('[data-visual-layout="review"]')
      for (const { element, selector, styles } of checks) {
        const matches = canvas.querySelectorAll(selector)
        if (matches.length !== 1) return 'Could not locate styled element ' + element + ' in the preview.'
        const node = matches[0]
        for (const [property, value] of Object.entries(styles)) {
          if (!CSS.supports(property, value)) return 'Invalid value for ' + property + ' on element ' + element + '.'
          const actual = getComputedStyle(node).getPropertyValue(property)
          const inline = node.getAttribute('style')
          // Ask the browser to resolve relative units, shorthands, and CSS variables
          // on this same element with only the requested property forced to win.
          node.style.setProperty(property, value, 'important')
          const expected = getComputedStyle(node).getPropertyValue(property)
          if (inline === null) node.removeAttribute('style')
          else node.setAttribute('style', inline)
          if (actual !== expected)
            return 'Existing CSS overrides ' + property + ' on element ' + element + ' in the preview.'
        }
      }
      return null
    }, checks)
  })
  need(!failure, failure)
}
export function coverPanelPreview(book, panel, width) {
  need(coverPanels.includes(panel), 'Unknown cover panel.', 404)
  const design = {
    ...book.design,
    width:
      panel === 'spine'
        ? Math.min(
            150,
            Math.max(1, Number(width) || book.design.wrap?.spine || 15),
          )
        : book.design.width,
    cover: [],
    coverBuilders: { front: book.design.coverBuilders?.[panel] },
  }
  const drawing = coverArt({ ...book, design }, null, getUrls(book, 'data'))
  return document(book, book.meta.title, drawing.body, drawing.css)
}
async function coverImage(book, body, css, selector = '.cover') {
  if (!body) ({ body, css } = coverArt(book, null, getUrls(book, 'data')))
  const instance = await browser()
  const page = await instance.newPage({
    javaScriptEnabled: false,
    deviceScaleFactor: 3.2,
    viewport: { width: 2600, height: 3000 },
  })
  try {
    await page.route('**/*', (route) => route.abort())
    await page.setContent(document(book, book.meta.title, body, css))
    return await page
      .locator(selector)
      .screenshot({ type: 'jpeg', quality: 95 })
  } finally {
    await page.close()
  }
}
async function prepareWordImages(book, images) {
  return tab(async (page) => {
    await page.setContent(document(book, 'Word images', ''))
    const prepared = new Map()
    for (const info of images) {
      const original = asset(book.id, info.id)
      const source = 'data:' + original.mime + ';base64,' + original.bytes.toString('base64')
      const decoded = await page.evaluate(async ({ source, convert }) => {
        const image = new Image()
        image.src = source
        try { await image.decode() } catch { return null }
        const { naturalWidth: width, naturalHeight: height } = image
        if (!width || !height) return null
        if (!convert) return { width, height }
        const scale = Math.min(1, 2400 / Math.max(width, height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(width * scale))
        canvas.height = Math.max(1, Math.round(height * scale))
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
        return { width, height, png: canvas.toDataURL('image/png').split(',')[1] }
      }, { source, convert: original.mime === 'image/webp' })
      need(decoded, 'Unable to include “' + info.name + '” in Word export. Replace the image and try again.')
      const scale = Math.min(240 / decoded.width, 160 / decoded.height)
      prepared.set('/asset/' + info.id, {
        name: info.name,
        alt: info.alt,
        data: decoded.png ? Buffer.from(decoded.png, 'base64') : original.bytes,
        type: original.mime === 'image/jpeg' ? 'jpg' : 'png',
        transformation: {
          width: Math.max(1, Math.round(decoded.width * scale)),
          height: Math.max(1, Math.round(decoded.height * scale)),
        },
      })
    }
    return prepared
  })
}

export async function exportBook(book, type) {
  const name = safeTitle(book)
  if (type === 'docx') return {
    name: name + '.docx',
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    bytes: await exportWord(book, (images) => prepareWordImages(book, images)),
  }
  if (type === 'epub')
    return {
      name: name + '.epub',
      mime: 'application/epub+zip',
      bytes: await epub(book),
    }
  if (type === 'cover') {
    need(hasFrontCover(book.design), 'Add a front-cover layer first.')
    return {
      name: name + '-cover.jpg',
      mime: 'image/jpeg',
      bytes: await coverImage(book),
    }
  }
  if (type === 'wrap') {
    const wrap = book.design.wrap
    need(
      wrap?.revision === fingerprint(book),
      'Confirm the wrap dimensions against the current interior first.',
      409,
    )
    const { body, css } = coverArt(book, wrap, getUrls(book, 'data'))
    return {
      name: name + '-wrap-proof.pdf',
      mime: 'application/pdf',
      bytes: await renderPdf(document(book, book.meta.title, body, css)),
    }
  }
  need(
    ['html', 'pdf', 'kdp', 'notion'].includes(type),
    'Unknown edition format.',
    404,
  )
  const layout = await paginate(book)
  const css = bookRenderCss(book) + masterCss(book.design)
  const pdf = () => {
    const images = getUrls(book, 'data')
    return renderPdf(
      document(
        book,
        book.meta.title,
        layout.pages.map((page, i) => pageBody(page, i, book, images)).join(''),
        css +
          Object.entries(book.design.overrides)
            .map(([key]) => pageStyle(book.design, key))
            .join(''),
      ),
    )
  }
  if (type === 'pdf')
    return {
      name: name + '-interior-proof.pdf',
      mime: 'application/pdf',
      bytes: await pdf(),
    }
  const zip = new JSZip()
  zip.file('book.css', bookRenderCss(book, 'fonts/') + masterCss(book.design))
  addIndicFonts(zip, 'fonts/')
  const manifest = []
  zip.file(
    'manuscript/reader.css',
    indicFontCss('../fonts/') +
      `body{font-family:Georgia,${indicFamilies},serif}` +
      manuscriptStyleCss(book.design.manuscriptStyles),
  )
  const urls = getUrls(book, '../assets/')
  const track = (page, i) => {
    const file = 'pages/page-' + String(i + 1).padStart(4, '0') + '.html'
    manifest.push({
      file,
      order: i + 1,
      folio: i + 1,
      master: page.master || null,
      role: page.role,
      id: page.key,
      widthMm: book.design.width,
      heightMm: book.design.height,
    })
    zip.file(
      file,
      document(
        book,
        book.meta.title,
        pageBody(page, i, book, urls),
        pageStyle(book.design, page.key),
        '<link rel="stylesheet" href="../book.css">',
      ),
    )
  }
  layout.pages.forEach(track)
  zip.file('pages.json', JSON.stringify(manifest, null, 2))
  zip.file(
    'index.html',
    document(
      book,
      book.meta.title,
      `<h1>${escape(book.meta.title)}</h1><ol>${manifest.map((item) => `<li><a href="${item.file}">Page ${item.folio}</a></li>`).join('')}</ol>`,
    ),
  )
  book.chapters.forEach((ch, i) =>
    zip.file(
      'manuscript/chapter-' + (i + 1) + '.html',
      document(
        book,
        ch.title,
        `<main><h1>${escape(ch.title)}</h1>${resolveAssets(renderedNotes(latest(ch).html, ch.id), urls)}</main>`,
        '',
        '<link rel="stylesheet" href="reader.css">',
      ),
    ),
  )
  book.assets.forEach((info) =>
    zip.file('assets/' + assetName(info), asset(book.id, info.id).bytes),
  )
  if (hasFrontCover(book.design)) {
    const front = coverArt(book, null, getUrls(book, 'assets/'), 'fonts/')
    zip.file(
      'cover.html',
      document(book, book.meta.title, front.body, front.css),
    )
  }
  if (type !== 'html') {
    zip.file('interior-proof.pdf', await pdf())
    if (type === 'kdp') zip.file(name + '.epub', await epub(book))
    if (hasFrontCover(book.design))
      zip.file('front-cover.jpg', await coverImage(book))
    if (book.design.wrap?.revision === layout.revision)
      zip.file('wrap-proof.pdf', (await exportBook(book, 'wrap')).bytes)
    zip.file(
      'metadata.json',
      JSON.stringify(
        { ...book.meta, platform: type === 'kdp' ? 'KDP' : 'Notion Press' },
        null,
        2,
      ),
    )
    zip.file('preflight.txt', proofReport(book, layout, type).join('\n'))
  }
  return {
    name: name + '-' + type + '.zip',
    mime: 'application/zip',
    bytes: await zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    }),
  }
}
export function proofReport(book, layout, type) {
  return [
    'Interior revision ' + layout.revision,
    layout.count + ' pages',
    book.design.width + ' × ' + book.design.height + ' mm',
    ...layout.problems,
    ...(book.omega?.warnings || []),
    ...book.assets
      .filter((info) => !info.alt || !info.credit)
      .map((info) => 'Review image description and rights: ' + info.name),
    ...(book.design.wrap?.revision === layout.revision
      ? []
      : ['Confirm wrap against the current interior.']),
    type === 'notion'
      ? 'Verify the current Notion Press template and selected upload route.'
      : 'Verify the current KDP trim, bleed, cover template and disclosure requirements.',
    'Review font embedding, PDF production standards, image resolution, platform preview and physical proof before submission.',
  ]
}
