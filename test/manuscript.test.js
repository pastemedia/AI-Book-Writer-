import assert from 'node:assert/strict'
import test from 'node:test'
import JSZip from 'jszip'
import { Document, FootnoteReferenceRun, HeadingLevel, Packer, Paragraph, TextRun } from 'docx'
import { chapter, designSettings } from '../server/books.js'
import { ebookPreview, epub } from '../server/editions.js'
import { exportWord, readWord, renderedNotes } from '../server/manuscript.js'

test('Word import splits styled headings and preserves accessible notes on a Word round trip', async () => {
  const heading = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_1 })
  const source = await Packer.toBuffer(new Document({
    footnotes: { 1: { children: [new Paragraph('A note <with> markup characters.')] } },
    sections: [{ children: [
      heading('Empty chapter'),
      heading('Chapter two'),
      new Paragraph({ children: [new TextRun({ text: 'Important', bold: true }), new FootnoteReferenceRun(1)] }),
    ] }],
  }))
  const inspected = await readWord(source, 'Sample')
  assert.deepEqual(inspected.sections.map(({ title }) => title), ['Empty chapter', 'Chapter two'])
  assert.match(inspected.sections[1].html, /<strong>Important<\/strong>/)
  assert.match(inspected.sections[1].html, /data-footnote=/)
  const book = {
    meta: { title: 'Sample', author: 'Author' },
    assets: [],
    chapters: inspected.sections.map(({ title, html }) => chapter(title, 'chapter', html)),
  }
  const restored = await readWord(await exportWord(book), 'Sample')
  assert.deepEqual(restored.sections, inspected.sections)
  assert.equal((await readWord(source, 'Sample', 'none')).sections.length, 1)
})

test('notes are escaped and linked, and chapter groups and themes appear in ebook output', async () => {
  const first = chapter('First chapter', 'chapter', '<p>Note <sup data-footnote="&lt;b&gt;Literal&lt;/b&gt;">⁕</sup></p>')
  first.volume = 'Volume A'
  first.part = 'Part I'
  const book = {
    id: 'sample',
    updated: '2026-12-10T00:00:00.000Z',
    meta: { title: 'Sample', author: 'Author', language: 'en' },
    assets: [],
    chapters: [first, chapter('Unassigned chapter')],
    design: designSettings({ chapterTheme: { align: 'center', color: '#365547', size: 2.5, spacing: 1, rule: true } }),
  }
  const html = renderedNotes(first.revisions[0].html, first.id)
  assert.match(html, /href="#note-/)
  assert.match(html, /&lt;b&gt;Literal&lt;\/b&gt;/)
  const reader = ebookPreview(book, first.id, 150)
  assert.match(reader, /font-size:150%/)
  assert.match(reader, /text-align:center;color:#365547/)
  assert.match(reader, /Volume A \/ Part I/)
  const archive = await JSZip.loadAsync(await epub(book))
  const contents = await archive.file('EPUB/nav.xhtml').async('string')
  assert.match(contents, /Volume A<\/span><ol><li><span>Part I<\/span><ol>/)
  assert.match(contents, /Unassigned chapter/)
  const section = await archive.file('EPUB/section-1.xhtml').async('string')
  assert.match(section, /epub:type="noteref"/)
  assert.match(section, /epub:type="footnote"/)
})

test('named manuscript styles survive sanitization and export as EPUB CSS and Word styles', async () => {
  const paragraph = '11111111-1111-1111-1111-111111111111'
  const character = '22222222-2222-2222-2222-222222222222'
  const section = chapter('Styled chapter', 'chapter',
    `<p data-paragraph-style="${paragraph}">Text <span data-character-style="${character}">accent</span></p>
    <h2 data-paragraph-style="${paragraph}">Subheading</h2>
    <p data-paragraph-style="invalid"><span data-character-style="invalid">Default</span></p>`)
  const book = {
    id: 'styles',
    updated: '2026-12-10T00:00:00.000Z',
    meta: { title: 'Typography', author: 'Author', language: 'en' },
    chapters: [section],
    assets: [],
    design: designSettings({ manuscriptStyles: [
      { id: paragraph, name: 'Opening', kind: 'paragraph', align: 'center', spacing: 8, indent: 4 },
      { id: character, name: 'Accent', kind: 'character', color: '#456789', bold: true },
      { id: 'invalid', name: 'Invalid', kind: 'character', color: '<style>' },
    ] }),
  }
  assert.equal(book.design.manuscriptStyles.length, 2)
  assert.doesNotMatch(section.revisions[0].html, /style="invalid"/)
  const css = ebookPreview(book, section.id, 100)
  assert.match(css, /text-align:center;text-align-last:auto;margin-block-end:8pt;text-indent:4pt/)
  assert.match(css, /color:#456789;font-weight:bold/)
  const archive = await JSZip.loadAsync(await epub(book))
  assert.match(await archive.file('EPUB/section-1.xhtml').async('string'), /data-character-style="22222222/)
  assert.match(await archive.file('EPUB/reader.css').async('string'), /color:#456789/)
  const word = await JSZip.loadAsync(await exportWord(book))
  const definitions = await word.file('word/styles.xml').async('string')
  const document = await word.file('word/document.xml').async('string')
  assert.match(definitions, /w:name w:val="Opening"/)
  assert.match(definitions, /w:name w:val="Opening \(Heading 2\)"/)
  assert.match(definitions, /w:name w:val="Accent"/)
  assert.match(document, /w:pStyle w:val="Manuscript1{32}"/)
  assert.match(document, /w:rStyle w:val="Manuscript2{32}"/)
})
