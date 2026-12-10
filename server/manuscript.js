import { normalizeManuscriptStyles } from '../shared/manuscript-styles.js'
import { randomUUID } from 'node:crypto'
import { load } from 'cheerio'
import mammoth from 'mammoth'
import {
  Document, ExternalHyperlink, FootnoteReferenceRun, HeadingLevel, ImageRun, Packer, Paragraph,
  Table, TableCell, TableRow, TextRun, WidthType,
} from 'docx'
import { cleanHtml, escape, latest, need, saveImportedBook } from './books.js'
import { readZip } from './omega-archive.js'
import { chapterGroup } from '../shared/chapter-theme.js'

export async function readWord(bytes, title, splitLevel = '1') {
  const files = await readZip(bytes)
  need(files.has('word/document.xml') && files.has('[Content_Types].xml'), 'Choose a valid Word .docx manuscript.')
  const assets = []
  const warnings = []
  const result = await mammoth.convertToHtml({ buffer: bytes }, {
    externalFileAccess: false,
    convertImage: mammoth.images.imgElement(async (image) => {
      const data = await image.readAsBuffer()
      const png = data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      const jpg = data[0] === 255 && data[1] === 216 && data[2] === 255
      if (!png && !jpg) {
        warnings.push('An image was skipped. Word import supports PNG and JPEG images.')
        return {}
      }
      const id = randomUUID()
      assets.push({ id, bytes: data, mime: png ? 'image/png' : 'image/jpeg',
        name: 'Word image ' + (assets.length + 1), alt: image.altText || '', credit: '' })
      return { src: '/asset/' + id }
    }),
  })
  const sections = []
  let active = null
  const root = load(result.value, null, false)
  root('li[id^="footnote-"],li[id^="endnote-"]').each((_, node) => {
    const note = root(node)
    const id = note.attr('id')
    if (!/^(footnote|endnote)-[0-9]+$/.test(id)) return
    note.find('a[href^="#footnote-ref-"],a[href^="#endnote-ref-"]').remove()
    root(`a[href="#${id}"]`).each((_, link) => {
      const reference = root(link)
      const marker = root('<sup>⁕</sup>').attr('data-footnote', note.text().trim().slice(0, 4000))
      if (reference.parent().is('sup')) reference.parent().replaceWith(marker)
      else reference.replaceWith(marker)
    })
    const list = note.parent()
    note.remove()
    if (!list.children().length) list.remove()
  })
  for (const node of root.root().contents().toArray()) {
    const heading = root(node).text().trim()
    if (splitLevel !== 'none' && node.name === 'h' + splitLevel && heading) {
      if (active) sections.push(active)
      active = { title: heading, role: 'chapter', html: '' }
    } else if (node.type !== 'text' || heading) {
      active ||= { title: 'Chapter 1', role: 'chapter', html: '' }
      active.html += root.html(node)
    }
  }
  if (active) sections.push(active)
  need(sections.length <= 500, 'A Word manuscript can contain up to 500 sections.')
  for (const entry of sections) entry.html = cleanHtml(entry.html)
  need(sections.length > 0, 'This Word document appears empty.')
  return { title, sections, assets, warnings: [...new Set([...warnings, ...result.messages.map((item) => item.message)])] }
}

export function importWord(manuscript, metadata) {
  return saveImportedBook({ ...metadata, title: manuscript.title }, manuscript.sections, manuscript.assets)
}

function numberNotes(html, id, ebook = false) {
  const root = load(html, null, false)
  const notes = []
  root('sup[data-footnote]').each((_, node) => {
    const text = root(node).attr('data-footnote').trim()
    if (!text) return root(node).remove()
    notes.push(text)
    const tag = id + '-' + notes.length
    root(node).replaceWith(`<sup id="ref-${tag}"><a href="#note-${tag}" role="doc-noteref"${ebook ? ' epub:type="noteref"' : ''}>${notes.length}</a></sup>`)
  })
  return { root, notes }
}

export function printNotes(html, id) {
  const { root, notes } = numberNotes(html, id)
  return {
    html: root.html(),
    notes: Object.fromEntries(notes.map((text, index) => [
      'note-' + id + '-' + (index + 1), { number: index + 1, text },
    ])),
  }
}

export function renderedNotes(html, id, ebook = false) {
  const { root, notes } = numberNotes(html, id, ebook)
  if (notes.length) root.root().append(
    `<section role="doc-endnotes"><h2>Notes</h2><ol>${notes.map((text, i) => {
      const tag = id + '-' + (i + 1)
      return `<li id="note-${tag}"${ebook ? ' epub:type="footnote"' : ''}>${escape(text)} <a href="#ref-${tag}" aria-label="Back to reference">↩</a></li>`
    }).join('')}</ol></section>`,
  )
  return root.html()
}

function wordStyleDefinition(style, base = 'Normal') {
  const id = 'Manuscript' + style.id.replaceAll('-', '') + (base.startsWith('Heading') ? base : '')
  const run = {
    ...(style.size != null && { size: Math.round(style.size * 2) }),
    ...(style.color && { color: style.color.slice(1) }),
    ...(style.bold && { bold: true }),
    ...(style.italic && { italics: true }),
  }
  if (style.kind === 'character')
    return { id, name: style.name, basedOn: 'DefaultParagraphFont', run }
  return {
    id,
    name: base.startsWith('Heading') ? style.name + ' (' + base.replace('Heading', 'Heading ') + ')' : style.name,
    basedOn: base,
    run,
    paragraph: {
      ...(style.align && { alignment: style.align === 'justify' ? 'both' : style.align }),
      ...(style.spacing != null && { spacing: { after: Math.round(style.spacing * 20) } }),
      ...(style.indent != null && { indent: { firstLine: Math.round(style.indent * 20) } }),
    },
  }
}

export async function exportWord(book, prepareImages) {
  const chapters = book.chapters.map((chapter) => ({
    chapter, root: load(latest(chapter).html, null, false),
  }))
  const sources = new Set(chapters.flatMap(({ root }) =>
    root('img').toArray().map((node) => node.attribs.src)))
  const images = book.assets.filter(({ id }) => sources.has('/asset/' + id))
  const prepared = images.length ? await prepareImages(images) : new Map()
  const named = normalizeManuscriptStyles(book.design?.manuscriptStyles)
  const paragraphs = new Map(named.filter(({ kind }) => kind === 'paragraph')
    .map((style) => [style.id, style]))
  const characterStyles = named.filter(({ kind }) => kind === 'character')
    .map((style) => wordStyleDefinition(style))
  const characterIds = new Map(named.filter(({ kind }) => kind === 'character')
    .map((style, i) => [style.id, characterStyles[i].id]))
  const paragraphStyles = new Map([...paragraphs.values()].map((style) => {
    const definition = wordStyleDefinition(style)
    return [definition.id, definition]
  }))
  function paragraphStyle(node, base) {
    const style = paragraphs.get(node?.attribs?.['data-paragraph-style'])
    if (!style) return undefined
    const definition = wordStyleDefinition(style, base)
    paragraphStyles.set(definition.id, definition)
    return definition.id
  }
  const footnotes = {}
  let noteNumber = 0
  const children = []
  const numbering = { config: [{
    reference: 'steps',
    levels: [{ level: 0, format: 'decimal', text: '%1.', alignment: 'start',
      style: { paragraph: { indent: { left: 480, hanging: 240 } } } }],
  }] }
  let listNumber = 0
  function runs(nodes, style = {}) {
    return nodes.flatMap((node) => {
      if (node.type === 'text') return [new TextRun({ ...style, text: node.data })]
      if (node.name === 'br') return [new TextRun({ break: 1 })]
      if (node.name === 'img') {
        const image = prepared.get(node.attribs.src)
        if (!image) return [new TextRun(node.attribs.alt || '[Image]')]
        const { data, type, transformation, name, alt } = image
        return [new ImageRun({ data, type, transformation,
          altText: { title: name, description: node.attribs.alt ?? alt ?? '', name } })]
      }
      if (node.name === 'sup' && node.attribs['data-footnote']) {
        const id = ++noteNumber
        footnotes[id] = { children: [new Paragraph(node.attribs['data-footnote'])] }
        return [new FootnoteReferenceRun(id)]
      }
      const namedStyle = node.name === 'span' && characterIds.get(node.attribs['data-character-style'])
      const nested = runs(node.children || [], {
        ...style,
        ...(namedStyle && { style: namedStyle }),
        ...(node.name === 'strong' || node.name === 'b' ? { bold: true } : {}),
        ...(node.name === 'em' || node.name === 'i' ? { italics: true } : {}),
        ...(node.name === 's' ? { strike: true } : {}),
        ...(node.name === 'sup' ? { superScript: true } : {}),
        ...(node.name === 'sub' ? { subScript: true } : {}),
      })
      if (node.name === 'a' && /^https?:\/\//i.test(node.attribs.href || ''))
        return [new ExternalHyperlink({ link: node.attribs.href, children: nested })]
      return nested
    })
  }
  function blocks(nodes) {
    return nodes.flatMap((node) => {
      if (node.type === 'text') return node.data.trim() ? [new Paragraph(node.data)] : []
      const content = node.children || []
      if (['figure', 'div', 'section', 'article', 'tbody'].includes(node.name)) return blocks(content)
      if (node.name === 'ul' || node.name === 'ol') {
        const instance = ++listNumber
        return content.filter((item) => item.name === 'li').flatMap((item) => {
          const nested = item.children.filter((child) => ['ol', 'ul'].includes(child.name))
          const inline = item.children.filter((child) => !nested.includes(child))
          return [new Paragraph({
            children: runs(inline),
            style: paragraphStyle(inline.find((child) => child.name === 'p')),
            ...(node.name === 'ol' ? { numbering: { reference: 'steps', level: 0, instance } }
              : { bullet: { level: 0 } }),
          }), ...blocks(nested)]
        })
      }
      if (node.name === 'table') {
        const root = load(node, null, false)
        const rows = root('table').first().children('tr,thead,tbody,tfoot').toArray()
          .flatMap((item) => item.name === 'tr' ? [item] : root(item).children('tr').toArray())
          .map((row) => new TableRow({ children: root(row).children('td,th').toArray().map((cell) => {
            const contents = blocks(cell.children)
            return new TableCell({ children: contents.length ? contents : [new Paragraph('')] })
          }) }))
        return rows.length ? [new Table({ rows, width: { size: 100, type: WidthType.PERCENTAGE } })] : []
      }
      const heading = /^h[1-6]$/.test(node.name) ? HeadingLevel['HEADING_' + node.name[1]] : undefined
      return [new Paragraph({
        children: runs(node.name === 'img' ? [node] : content),
        heading, style: paragraphStyle(node, heading),
      })]
    })
  }
  let group = ''
  for (const { chapter, root } of chapters) {
    const next = chapterGroup(chapter)
    if (next && next !== group) children.push(new Paragraph({ text: next, style: 'Subtitle', pageBreakBefore: children.length > 0 }))
    children.push(new Paragraph({ text: chapter.title, heading: HeadingLevel.HEADING_1,
      pageBreakBefore: children.length > 0 && (!next || next === group) }))
    group = next
    children.push(...blocks(root.root().contents().toArray()))
  }
  return Packer.toBuffer(new Document({ title: book.meta.title, creator: book.meta.author,
    footnotes, numbering,
    styles: { paragraphStyles: [...paragraphStyles.values()], characterStyles },
    sections: [{ children }] }))
}
