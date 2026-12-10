import assert from 'node:assert/strict'
import test from 'node:test'
import { designSettings } from '../server/books.js'
import { artboardSnapshot, proposeArtboard, reviewArtboard } from '../server/design-review.js'
import { designBrief, designTokens, normalizeDesignSystem } from '../shared/design-system.js'

const source = { html: '<h1 onclick="alert(1)">A cover</h1>', css: 'h1{color:#333}' }
const front = { kind: 'cover', panel: 'front' }

test('visual proposals keep the published artboard unchanged until explicit approval', () => {
  const book = { design: designSettings() }
  const baseRevision = artboardSnapshot(book, front).revision
  const proposal = proposeArtboard(book, { target: front, source, baseRevision })
  assert.equal(artboardSnapshot(book, front).artboard, null)
  assert.equal(proposal.source.html, '<h1>A cover</h1>')
  reviewArtboard(book, proposal, { action: 'accept', source: { ...source, html: '<h1>Author-approved cover</h1>' } })
  assert.equal(proposal.status, 'accepted')
  assert.equal(book.design.coverBuilders.front.html, '<h1>Author-approved cover</h1>')
  assert.throws(() => reviewArtboard(book, proposal, { action: 'accept' }), /already been reviewed/)
})

test('stale proposals cannot overwrite a changed artboard and remain rejectable', () => {
  const book = { design: designSettings() }
  const baseRevision = artboardSnapshot(book, front).revision
  const older = proposeArtboard(book, { target: front, source, baseRevision })
  const newer = proposeArtboard(book, { target: front, source, baseRevision })
  reviewArtboard(book, newer, { action: 'accept' })
  assert.throws(() => reviewArtboard(book, older, { action: 'accept' }), { status: 409 })
  assert.equal(older.status, 'pending')
  assert.doesNotThrow(() => reviewArtboard(book, older, { action: 'reject' }))
})

test('portable design systems normalize print tokens and preserve artwork direction', () => {
  const system = normalizeDesignSystem({ name: ' Series A ', headingFont: 'Arial', accent: '#115544',
    ink: 'red;}', spacing: 12, artwork: 'Use original botanical illustrations.' })
  assert.equal(system.spacing, 1.5)
  assert.match(designBrief(system), /^# Series A/)
  assert.match(designBrief(system), /botanical illustrations/)
  assert.match(designTokens(system), /--book-accent:#115544/)
  assert.doesNotMatch(designTokens(system), /red/)
  assert.deepEqual(designSettings({ designSystem: system }).designSystem, system)
})

test('page proposals require review again when the page moves or its inherited master changes', () => {
  const target = { kind: 'page', pageKey: 'chapter:opener:0' }
  const book = { design: designSettings() }
  const context = { number: 2, master: 'verso', html: '<p>Chapter</p>' }
  const baseRevision = artboardSnapshot(book, target, context).revision
  const proposal = proposeArtboard(book, { target, source, baseRevision }, context)
  for (const change of [{ number: 3 }, { master: 'recto' }, { html: '<p>Reflowed chapter</p>' }]) {
    assert.throws(() => reviewArtboard(book, proposal, { action: 'accept' }, { ...context, ...change }),
      { status: 409 })
    assert.equal(proposal.status, 'pending')
  }
  assert.doesNotThrow(() => reviewArtboard(book, proposal, { action: 'accept' }, context))
})
