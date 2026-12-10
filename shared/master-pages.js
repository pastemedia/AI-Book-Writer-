export const masterScopes = {
  all: 'All interior pages',
  opener: 'Chapter openers',
  verso: 'Left-hand pages',
  recto: 'Right-hand pages',
}

// Priority runs from the most specific page type to the general fallback.
export function masterFor(masters, index, role, opener) {
  if (role === 'chapter' && opener && masters?.opener && masters.opener.enabled !== false) return 'opener'
  const side = index % 2 === 0 ? 'recto' : 'verso'
  if (masters?.[side] && masters[side].enabled !== false) return side
  return masters?.all && masters.all.enabled !== false ? 'all' : ''
}

export function runningText(layer, bookTitle, sectionTitle, index) {
  if (layer.kind === 'bookTitle') return bookTitle
  if (layer.kind === 'sectionTitle') return sectionTitle
  if (layer.kind === 'pageNumber') return String(index + 1)
  return layer.text
}
