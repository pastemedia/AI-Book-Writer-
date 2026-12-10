import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { checkArtboardStyles, shutdownRenderer } from '../server/editions.js'
import { load } from 'cheerio'
import { artboardEdits, editArtboardSource, inspectArtboardElements } from '../server/artboard-edit.js'
import { designSettings } from '../server/books.js'
import { artboardSnapshot, proposeArtboard, reviewArtboard } from '../server/design-review.js'

const asset = { id: '12345678-1234-4234-8234-123456789abc', alt: 'New cover photograph' }
const artboard = {
  html: '<main><h1 class="title">Old title <em>emphasis</em></h1><p id="abw-mcp-1">Caption</p>' +
    '<img src="/asset/87654321-4321-4321-8321-cba987654321" alt="Old photograph">' +
    '<section data-layer-locked="true"><p>Keep</p></section></main>',
  css: '.title{color:#333}p{font-size:12pt}',
}
const target = { kind: 'cover', panel: 'front' }
after(shutdownRenderer)

test('element handles stay usable after a move and targeted changes pass through design review', () => {
  const book = { design: designSettings({ coverBuilders: { front: artboard } }) }
  const saved = artboardSnapshot(book, target)
  const inventory = inspectArtboardElements(saved.artboard)
  assert.deepEqual(inventory.items.map(({ element, parent }) => [element, parent]),
    [[1, null], [2, 1], [3, 2], [4, 1], [5, 1], [6, 1], [7, 6]])
  assert.equal(inventory.items[6].locked, true)
  const source = editArtboardSource(saved.artboard, artboardEdits.parse([
    { op: 'move', element: 5, sibling: 2, position: 'before' },
    { op: 'set_text', element: 2, textNode: 0, text: 'Revised <title> ' },
    { op: 'set_style', element: 2, styles: { color: '#745821', 'font-size': '28pt' } },
    { op: 'set_style', element: 2, styles: { color: '#345233' } },
    { op: 'set_image', element: 5, assetId: asset.id },
    { op: 'remove', element: 4 },
  ]), [asset])
  const dom = load(source.html, null, false)
  assert.deepEqual(dom('main').children().toArray().map(({ name }) => name), ['img', 'h1', 'section'])
  assert.equal(dom('h1').html(), 'Revised &lt;title&gt; <em>emphasis</em>')
  assert.equal(dom('h1').attr('id'), 'abw-mcp-2')
  assert.equal(dom('img').attr('alt'), asset.alt)
  assert.equal(dom('img').attr('src'), '/asset/' + asset.id)
  assert.match(source.css, /#abw-mcp-2\s*\{[^}]*font-size:\s*28pt[^}]*color:\s*#345233/)
  assert.doesNotMatch(source.css, /#745821/)
  const proposal = proposeArtboard(book, { target, baseRevision: saved.revision, source })
  assert.deepEqual(artboardSnapshot(book, target), saved)
  reviewArtboard(book, proposal, { action: 'accept' })
  assert.equal(artboardSnapshot(book, target).artboard.html, proposal.source.html)
})

test('invalid operations fail without damaging the source', () => {
  const edit = (operations) => editArtboardSource(artboard, artboardEdits.parse(operations), [])
  assert.throws(() => edit([{ op: 'set_text', element: 7, text: 'Locked' }]), /locked/)
  assert.throws(() => edit([{ op: 'remove', element: 1 }]), /locked layer/)
  assert.throws(() => edit([{ op: 'set_style', element: 2, styles: { color: 'red;display:none' } }]), /one CSS value/)
  assert.throws(() => edit([{ op: 'set_image', element: 5, assetId: asset.id }]), /asset library/)
  assert.throws(() => edit([
    { op: 'remove', element: 2 }, { op: 'set_text', element: 3, text: 'Removed' },
  ]), /unavailable/)
  assert.throws(() => edit([{ op: 'set_text', element: 2, text: 'Has formatting' }]), /text node/)
  assert.match(artboard.html, /Old title/)
})

test('element inventory offsets preserve original element handles', () => {
  const inventory = inspectArtboardElements({ html: '<p></p>'.repeat(110) })
  assert.equal(inventory.nextOffset, 100)
  const remaining = inspectArtboardElements({ html: '<p></p>'.repeat(110) }, inventory.nextOffset)
  assert.equal(remaining.items[0].element, 101)
  assert.equal(remaining.items.length, 10)
  assert.equal(remaining.nextOffset, null)
})


test('structural elements cannot receive text but table cells can', () => {
  const source = { html: '<table><tbody><tr><td></td></tr></tbody></table><ul></ul>', css: '' }
  const { items } = inspectArtboardElements(source)
  assert.deepEqual(items.map(({ acceptsText }) => acceptsText), [false, false, false, true, false])
  for (const element of [1, 2, 3, 5])
    assert.throws(() => editArtboardSource(source, [{ op: 'set_text', element, text: 'Text' }], []),
      /can contain text directly/)
  assert.match(editArtboardSource(source, [{ op: 'set_text', element: 4, text: 'Cell' }], []).html,
    /<td>Cell<\/td>/)
})

test('renderer rejects overridden and invalid styles and accepts resolved values', {
  skip: process.env.BOOK_WRITER_TEST_RENDERER !== '1' && 'Set BOOK_WRITER_TEST_RENDERER=1 to run Chromium checks.',
}, async () => {
  const book = { meta: { title: 'Style audit' }, design: designSettings(), assets: [] }
  const size = { widthMm: 145, heightMm: 200 }
  const source = { html: '<p id="title" class="title">Title</p>', css: '.title#title{color:red}' }
  async function verify(styles) {
    const draft = editArtboardSource(source, artboardEdits.parse([{ op: 'set_style', element: 1, styles }]), [])
    return checkArtboardStyles(book, size, draft, draft.styleChecks, true)
  }
  await assert.rejects(verify({ color: 'blue' }), /Existing CSS overrides color on element 1/)
  await assert.rejects(verify({ color: '20px' }), /Invalid value for color on element 1/)
  await assert.doesNotReject(verify({ color: '#f00', 'font-size': '20pt', margin: '1em 2em' }))
})
