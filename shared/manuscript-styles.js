export const manuscriptStyleLimit = 40
export const manuscriptStyleId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/
export const manuscriptParagraphTags = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']
export const alignments = ['left', 'center', 'right', 'justify']

function bounded(value, min, max) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return undefined
  if (!Number.isFinite(Number(value))) return undefined
  return Math.min(max, Math.max(min, Number(value)))
}

export function normalizeManuscriptStyles(input) {
  const styles = []
  const ids = new Set()
  for (const item of Array.isArray(input) ? input.slice(0, manuscriptStyleLimit) : []) {
    if (typeof item?.id !== 'string' || !manuscriptStyleId.test(item.id) || ids.has(item.id)) continue
    const name = typeof item.name === 'string' ? item.name.replace(/[\x00-\x1f]/g, '').trim().slice(0, 80) : ''
    if (!name || !['paragraph', 'character'].includes(item.kind)) continue
    const { id, kind } = item
    ids.add(id)
    styles.push({
      id, kind, name,
      size: bounded(item.size, 6, 100),
      color: typeof item.color === 'string' && /^#[a-f0-9]{6}$/i.test(item.color) ? item.color : undefined,
      bold: item.bold === true,
      italic: item.italic === true,
      ...(kind === 'paragraph' && {
        align: alignments.includes(item.align) ? item.align : undefined,
        spacing: bounded(item.spacing, 0, 72),
        indent: bounded(item.indent, 0, 72),
      }),
    })
  }
  return styles
}

export function manuscriptStyleCss(styles, scope = '') {
  return normalizeManuscriptStyles(styles).map((style) => {
    const selector = `${scope ? scope + ' ' : ''}[data-${style.kind}-style="${style.id}"]`
    const declarations = [
      style.size && `font-size:${style.size}pt`,
      style.color && `color:${style.color}`,
      style.bold && 'font-weight:bold',
      style.italic && 'font-style:italic',
      style.align && `text-align:${style.align};text-align-last:auto`,
      style.spacing != null && `margin-block-end:${style.spacing}pt`,
      style.indent != null && `text-indent:${style.indent}pt`,
    ].filter(Boolean)
    return `${selector}{${declarations.join(';')}}`
  }).join('\n')
}
