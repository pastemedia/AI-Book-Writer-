import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, test } from 'node:test'
import { load } from 'cheerio'
import JSZip from 'jszip'
import { chapter, designSettings } from '../server/books.js'
import { exportBook, paginate, preview, shutdownRenderer } from '../server/editions.js'
import { textThreads, threadTargets } from '../shared/text-threads.js'

after(shutdownRenderer)

test('thread links reject cycles and protect independently authored text', () => {
  const source = { id: 'a', text: '', nextFrame: 'b' }
  const other = { id: 'b', text: '', nextFrame: 'a' }
  assert.deepEqual(textThreads([source, other]), { stories: [], invalid: ['a', 'b'] })
  const blank = { id: 'c', text: '' }
  const populated = { id: 'd', text: 'Keep this copy' }
  assert.deepEqual(threadTargets([source, other, blank, populated], source), [blank])
})

test('linked frames flow across print pages, appear in HTML export, and report overset', {
  skip: process.env.BOOK_WRITER_TEST_RENDERER !== '1' && 'Set BOOK_WRITER_TEST_RENDERER=1 to run Chromium checks.',
}, async () => {
  const book = {
    id: randomUUID(),
    meta: { title: 'Threaded pages', language: 'en' },
    chapters: [
      chapter('First', 'chapter', '<p>One</p>'),
      chapter('Second', 'chapter', '<p>Two</p>'),
    ],
    assets: [],
    design: designSettings(),
  }
  const { pages } = await paginate(book)
  assert.equal(pages.length, 2)
  const a = randomUUID()
  const b = randomUUID()
  const text = 'この文章 café বাংলা goes across the linked frames. '.repeat(10)
  const designWithHeights = (height) => designSettings({
    overrides: {
      [pages[0].key]: { layers: [
        { id: a, kind: 'frame', text, x: 5, y: 40, width: 35, height: 8, size: 12, nextFrame: b },
      ] },
      [pages[1].key]: { layers: [
        { id: b, kind: 'frame', x: 5, y: 40, width: 85, height, size: 12 },
      ] },
    },
  })
  book.design = designWithHeights(50)
  const first = load(await preview(book, 0))('.text-frame').text()
  const second = load(await preview(book, 1))('.text-frame').text()
  assert.ok(first.length > 0)
  assert.ok(second.length > 0)
  assert.equal(first + second, text)
  assert.equal((await paginate(book)).problems.some((message) => message.includes('overflows')), false)

  const edition = await exportBook(book, 'html')
  const zip = await JSZip.loadAsync(edition.bytes)
  const html = await zip.file('pages/page-0002.html').async('string')
  assert.equal(load(html)('.text-frame').text(), second)
  const proof = await exportBook(book, 'pdf')
  assert.equal(proof.bytes.subarray(0, 5).toString(), '%PDF-')
  book.design = designWithHeights(4)
  assert.ok((await paginate(book)).problems.some((message) => /Page 2.*text frame overflows/.test(message)))
})
