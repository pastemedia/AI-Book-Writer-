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

test('starter table includes a semantic header and editable cells beyond a two-by-two grid', () => {
  const [, , , markup] = artboardBlocks.flatMap(({ blocks }) => blocks).find(([id]) => id === 'table')
  const { html } = prepareArtboardSource({ html: markup, css: '' })
  assert.equal((html.match(/<tr>/g) || []).length, 4)
  assert.equal((html.match(/<th scope="col"><p>/g) || []).length, 3)
  assert.equal((html.match(/<td><p>/g) || []).length, 9)
})
