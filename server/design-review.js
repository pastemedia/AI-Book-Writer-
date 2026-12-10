import { createHash, randomUUID } from 'node:crypto'
import { z } from 'zod'
import { cleanBuilder, need, string } from './books.js'
import { masterScopes } from '../shared/master-pages.js'
import { coverPanels } from '../shared/visual-layout.js'

const cover = z.object({ kind: z.literal('cover'), panel: z.enum(coverPanels) })
const master = z.object({ kind: z.literal('master'), scope: z.enum(Object.keys(masterScopes)) })
export const artboardReadTarget = z.discriminatedUnion('kind', [
  cover, master, z.object({ kind: z.literal('page'), number: z.number().int().min(1).max(2000) }),
])
export const proposalTarget = z.discriminatedUnion('kind', [
  cover, master, z.object({ kind: z.literal('page'), pageKey: z.string().regex(/^[\w:-]{1,240}$/) }),
])
export const artboardSource = z.object({ html: z.string().max(600000), css: z.string().max(30000) })

export function artboardSnapshot(book, target, pageContext) {
  const { design } = book
  const isCover = target.kind === 'cover'
  const slot = isCover ? undefined
    : target.kind === 'page' ? design.overrides[target.pageKey]
    : design.masters?.[target.scope]
  const builder = isCover ? design.coverBuilders?.[target.panel] : slot?.builder
  const layers = isCover ? design.cover.filter((layer) => layer.panel === target.panel) : slot?.layers || []
  const widthMm = isCover ? (target.panel === 'spine' ? design.wrap?.spine || 15 : design.width)
    : design.width - design.inside - design.outside
  const heightMm = isCover ? design.height : design.height - design.top - design.bottom
  const artboard = builder ? { html: builder.html, css: builder.css } : null
  const revision = createHash('sha256').update(JSON.stringify([
    target, widthMm, heightMm, artboard, layers, slot?.css, slot?.enabled,
    design.font, design.size, design.leading, design.designSystem, isCover ? design.wrap : null,
    ...(pageContext ? [pageContext] : []),
  ])).digest('hex')
  return { widthMm, heightMm, artboard, layers, revision }
}

export function proposeArtboard(book, { target, baseRevision, source, note }, pageContext) {
  need(artboardSnapshot(book, target, pageContext).revision === baseRevision, 'The artboard changed. Reload it before proposing a design.', 409)
  need((book.designProposals || []).filter(({ status }) => status === 'pending').length < 50,
    'Review pending designs before submitting another proposal.')
  const builder = cleanBuilder(source)
  need(builder, 'Add editable content before submitting the design.')
  const proposal = { id: randomUUID(), target, baseRevision,
    source: { html: builder.html, css: builder.css }, note: string(note, 2000),
    status: 'pending', at: new Date().toISOString() }
  const previous = book.designProposals || []
  const discarded = new Set(previous.filter(({ status }) => status !== 'pending')
    .slice(0, Math.max(0, previous.length - 199)).map(({ id }) => id))
  book.designProposals = [...previous.filter(({ id }) => !discarded.has(id)), proposal]
  return proposal
}

export function findDesignProposal(book, id) {
  const proposal = book.designProposals?.find((item) => item.id === id)
  need(proposal, 'Design proposal not found.', 404)
  return proposal
}

export function reviewArtboard(book, proposal, { action, source }, pageContext) {
  need(proposal.status === 'pending', 'This design has already been reviewed.', 409)
  if (action === 'accept') {
    const { target } = proposal
    need(artboardSnapshot(book, target, pageContext).revision === proposal.baseRevision,
      'The saved artboard changed after this proposal. Request a new proposal against the current design.', 409)
    const builder = cleanBuilder(source || proposal.source)
    need(builder, 'Add editable content before applying this design.')
    const { design } = book
    if (target.kind === 'cover')
      design.coverBuilders = { ...design.coverBuilders, [target.panel]: builder }
    else if (target.kind === 'master')
      design.masters = { ...design.masters, [target.scope]: { ...design.masters?.[target.scope], builder } }
    else design.overrides = { ...design.overrides, [target.pageKey]: { ...design.overrides[target.pageKey], builder } }
  }
  proposal.status = action === 'accept' ? 'accepted' : 'rejected'
  proposal.reviewedAt = new Date().toISOString()
}

export const designProposalSummary = ({ source, ...summary }) => summary
