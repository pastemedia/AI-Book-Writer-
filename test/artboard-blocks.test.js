import assert from 'node:assert/strict'
import test from 'node:test'
import { artboardBlocks, filterArtboardBlocks } from '../src/artboard-blocks.js'
import { prepareArtboardSource } from '../server/artboard-source.js'

test('book blocks can be found by category and by related search terms', () => {
  assert.deepEqual(filterArtboardBlocks(artboardBlocks, '', 'two equal').flatMap(({ blocks }) =>
    blocks.map(([id]) => id)), ['columns'])
  assert.deepEqual(filterArtboardBlocks(artboardBlocks, '', 'image attribution').flatMap(({ blocks }) =>
    blocks.map(([id]) => id)), ['photo-caption'])
  assert.equal(filterArtboardBlocks(artboardBlocks, 'Graphics', 'section heading').length, 0)
})

test('the block catalog has stable unique IDs and canonical editable markup', () => {
  const blocks = artboardBlocks.flatMap((group) => group.blocks)
  assert.equal(new Set(blocks.map(([id]) => id)).size, blocks.length)
  for (const [id, , , markup] of blocks) {
    const canonical = prepareArtboardSource({ html: markup, css: '' })
    assert(canonical.html.length > 0, id)
  }
  const pair = blocks.find(([id]) => id === 'photo-pair')
  assert.equal((prepareArtboardSource({ html: pair[3], css: '' }).html.match(/layout-photo-frame/g) || []).length, 2)
})
