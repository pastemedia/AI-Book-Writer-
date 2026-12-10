import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import JSZip from 'jszip'
import { asAccount } from '../server/account-context.js'

const directory = mkdtempSync(join(tmpdir(), 'abw-integrity-'))
process.env.DATA_DIR = directory
const {
  addAsset, applyDesignPatch, asset, change, create, db, designRevision, designSettings, revise,
} = await import('../server/books.js')
const { exportBook, shutdownRenderer } = await import('../server/editions.js')
const { proof, requestProof } = await import('../server/proofs.js')

after(async () => {
  await shutdownRenderer()
  db.close()
  rmSync(directory, { recursive: true, force: true })
})

test('a stale design patch cannot overwrite a newer cover', () => {
  const book = { design: designSettings() }
  const baseRevision = designRevision(book.design)
  const coverBuilders = { front: { html: '<h1>New cover</h1>', css: '' } }
  applyDesignPatch(book, { baseRevision, changes: { coverBuilders } })
  assert.throws(() => applyDesignPatch(book, { baseRevision, changes: { size: 15 } }), { status: 409 })
  applyDesignPatch(book, { baseRevision: designRevision(book.design), changes: { size: 15 } })
  assert.equal(book.design.coverBuilders.front.html, coverBuilders.front.html)
  assert.equal(book.design.size, 15)
})

const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j82sAAAAASUVORK5CYII='
function createIllustratedBook(owner) {
  return asAccount(owner, () => {
    const book = create({ title: owner }, false)
    const image = addAsset(book.id, { data: png, name: 'Illustration' })
    return { book, image }
  })
}

test('asset access follows the owning account', () => {
  const { book, image } = createIllustratedBook('first-author')
  assert.equal(asAccount('first-author', () => asset(book.id, image.id)).mime, 'image/png')
  assert.throws(() => asAccount('second-author', () => asset(book.id, image.id)), { status: 404 })
})

test('each queued proof renders with the book owner’s asset access', {
  skip: process.env.BOOK_WRITER_TEST_RENDERER !== '1' && 'Set BOOK_WRITER_TEST_RENDERER=1 to run Chromium checks.',
}, async () => {
  const owners = ['proof-author-a', 'proof-author-b']
  const jobs = owners.map((owner) => {
    const { book } = createIllustratedBook(owner)
    return asAccount(owner, () => requestProof(book.id))
  })
  for (const [index, job] of jobs.entries()) {
    let current
    for (let attempt = 0; attempt < 100; attempt++) {
      current = asAccount(owners[index], () => proof(job.bookId, job.id))
      if (current.status !== 'queued' && current.status !== 'rendering') break
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    assert.equal(current.status, 'ready', current.error)
  }
})


test('Word embeds WebP as PNG and preserves a wide image’s aspect ratio', {
  skip: process.env.BOOK_WRITER_TEST_RENDERER !== '1' && 'Set BOOK_WRITER_TEST_RENDERER=1 to run Chromium checks.',
}, async () => {
  const result = await asAccount('word-author', async () => {
    const book = create({ title: 'Word images' }, false)
    const data = 'UklGRkQAAABXRUJQVlA4IDgAAADwAgCdASoeAAoAPpE4l0eloyIhMAgAsBIJQA7AACBsAAD+8QqP/+HM67SrG//+Ic6HOhzJIAAAAA=='
    const image = addAsset(book.id, { data, name: 'Wide WebP' })
    const saved = change(book.id, (current) => {
      const chapter = current.chapters[0]
      revise(chapter, '<img src="/asset/' + image.id + '" alt="Illustration">', chapter.revisions.at(-1).id)
    }).book
    return exportBook(saved, 'docx')
  })
  const zip = await JSZip.loadAsync(result.bytes)
  const image = zip.file(/^word\/media\/.*\.png$/)[0]
  assert.ok(image)
  assert.equal((await image.async('nodebuffer')).subarray(1, 4).toString(), 'PNG')
  assert.match(await zip.file('word/document.xml').async('string'), /cx="2286000" cy="762000"/)
})
