import assert from 'node:assert/strict'
import test from 'node:test'
import { printGuides, snapToPrintGuide } from '../src/print-guides.js'

const margins = { inside: 23, outside: 18, top: 16, bottom: 20 }

test('interior guides mirror the binding margin on facing pages', () => {
  const recto = printGuides(margins, 150, 230, { verso: false })
  const verso = printGuides(margins, 150, 230, { verso: true })
  assert.deepEqual(recto.map(({ left, right }) => [left, right]), [[0, 23], [0, 150], [23, 132]])
  assert.deepEqual(verso.map(({ left, right }) => [left, right]), [[127, 150], [0, 150], [18, 127]])
})

test('cover bleed extends on wrap edges and leaves the folds aligned', () => {
  const bleed = (panel, width) => printGuides(margins, width, 230, { panel, bleed: 3 })[0]
  assert.deepEqual([bleed('back', 150).left, bleed('back', 150).right], [-3, 150])
  assert.deepEqual([bleed('front', 150).left, bleed('front', 150).right], [0, 153])
  assert.deepEqual([bleed('spine', 10).left, bleed('spine', 10).right], [0, 10])
  assert.deepEqual([bleed('spine', 10).top, bleed('spine', 10).bottom], [-3, 233])
})

test('snapping considers both element edges at a six-pixel threshold', () => {
  const guides = printGuides(margins, 100, 100, {})
  const scale = { mm: 100, pixels: 500 }
  assert.equal(snapToPrintGuide(22, 20, scale, guides, 'x'), 23)
  assert.equal(snapToPrintGuide(61, 20, scale, guides, 'x'), 62)
  assert.equal(snapToPrintGuide(21, 20, scale, guides, 'x'), 21)
  assert.equal(snapToPrintGuide(79, 20, scale, guides, 'x', 79), 79)
})
