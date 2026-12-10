import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { after, test } from 'node:test'
import JSZip from 'jszip'
import { asAccount } from '../server/account-context.js'
import { readOmegaArchive } from '../server/omega-archive.js'

const temporaryRoot = resolve(tmpdir())
const directory = mkdtempSync(join(temporaryRoot, 'abw-omega-test-'))
process.env.DATA_DIR = directory
const { db, change, get, latest, revise } = await import('../server/books.js')
const { exportOmegaPackage, importOmegaPackage, inspectOmegaPackage, originalOmegaDownload } =
  await import('../server/omega-project.js')

after(() => {
  db.close()
  if (dirname(resolve(directory)) === temporaryRoot) rmSync(directory, { recursive: true, force: true })
})

const diagram = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 30"><rect width="50" height="30" fill="#246"/></svg>'
const manifest = {
  schemaVersion: '1.0', title: 'Fixture book', author: 'Sample Author', publisher: 'Sample Press',
  language: 'en', layoutMode: 'hybrid', pageSize: { width: 148, height: 210, unit: 'mm' },
  bleedMm: 0,
  readingOrder: [
    { id: 'cover', path: 'cover.html', kind: 'fixed', role: 'cover', label: 'Cover' },
    { id: 'one', path: 'chapters/one.html', kind: 'flow', role: 'chapter', label: 'One' },
    { id: 'two', path: 'chapters/two.html', kind: 'flow', role: 'chapter', label: 'Two' },
  ],
  stylesheets: ['styles/book.css'], extensions: { keep: 'sample metadata' },
}

async function fixture({ prefix = '', extra, document = manifest } = {}) {
  const zip = new JSZip()
  const entries = {
    'project.json': JSON.stringify(document),
    'cover.html': '<html><body><h1>Cover</h1></body></html>',
    'chapters/one.html': '<html><head><!-- keep head --><link rel="stylesheet" href="../styles/book.css"></head><body><h1>One</h1><p>Original.</p><img src="../assets/diagram.svg" alt="Diagram"><script>void 0</script></body></html>',
    'chapters/two.html': '<html><body><!-- untouched --><h1>Two</h1><p>Second section.</p></body></html>',
    'styles/book.css': '@page{size:148mm 210mm} h1 {color:#234}',
    'assets/diagram.svg': diagram,
    'notes/private-note.txt': 'An original source file outside the reading order.',
    ...extra,
  }
  for (const [name, text] of Object.entries(entries)) zip.file(prefix + name, text, { createFolders: false })
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
}

test('review and round-trip an edited project without changing its original or untouched files', async () => {
  const bytes = await fixture({ prefix: 'enclosing-project/' })
  const inspected = await inspectOmegaPackage(bytes)
  assert.deepEqual(inspected.readingOrder.map(entry => entry.kind), ['fixed', 'flow', 'flow'])
  const imported = await asAccount('omega-author', () => importOmegaPackage(bytes, true))
  assert.deepEqual(imported.chapters.map(chapter => chapter.title), ['Cover', 'One', 'Two'])
  assert.equal(imported.design.width, 148)
  assert.equal(imported.assets[0].mime, 'image/png')
  assert.doesNotMatch(latest(imported.chapters[1]).html, /<script/)
  assert.deepEqual(asAccount('omega-author', () => originalOmegaDownload(imported)).bytes, bytes)

  const edited = asAccount('omega-author', () => change(imported.id, book => {
    const chapter = book.chapters[1]
    const saved = latest(chapter)
    revise(chapter, saved.html.replace('Original.', 'Edited in the workspace.'), saved.id)
  }).book)
  const exported = await asAccount('omega-author', () => exportOmegaPackage(edited))
  const [{ files: old }, { files, manifest: result }] = await Promise.all([
    readOmegaArchive(bytes), readOmegaArchive(exported.bytes),
  ])
  assert.deepEqual(result.readingOrder.map(entry => entry.id), ['cover', 'one', 'two'])
  assert.deepEqual(result.extensions, manifest.extensions)
  const changed = files.get('chapters/one.html').toString()
  assert.match(changed, /Edited in the workspace/)
  assert.match(changed, /<!-- keep head -->/)
  assert.match(changed, /src="\.\.\/assets\/diagram\.svg"/)
  assert.doesNotMatch(changed, /<script/)
  for (const path of ['cover.html', 'chapters/two.html', 'assets/diagram.svg', 'notes/private-note.txt']) {
    assert.deepEqual(files.get(path), old.get(path))
  }
  const reimported = await asAccount('omega-author', () => importOmegaPackage(exported.bytes, true))
  assert.match(latest(reimported.chapters[1]).html, /Edited in the workspace/)
  assert.throws(() => asAccount('other-author', () => get(imported.id)), { status: 404 })
  assert.throws(() => asAccount('other-author', () => originalOmegaDownload(imported)), { status: 404 })
})

test('omitting the cover leaves it in the portable source package', async () => {
  const bytes = await fixture()
  const book = await asAccount('omega-author', () => importOmegaPackage(bytes, false))
  assert.deepEqual(book.chapters.map(chapter => chapter.title), ['One', 'Two'])
  const result = await asAccount('omega-author', () => exportOmegaPackage(book))
  assert.equal((await readOmegaArchive(result.bytes)).manifest.readingOrder[0].role, 'cover')
})

test('reject a missing reading-order file and case collisions before importing', async () => {
  const missing = structuredClone(manifest)
  missing.readingOrder[0].path = 'missing.html'
  await assert.rejects(readOmegaArchive(await fixture({ document: missing })), /Missing package file/)
  await assert.rejects(readOmegaArchive(await fixture({ extra: { 'Assets/second.txt': 'duplicate folder casing' } })),
    /colliding file paths/)
})
