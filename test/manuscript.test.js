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
