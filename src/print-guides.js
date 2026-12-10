const rect = (kind, label, left, top, right, bottom) => ({
  kind, label, left, top, right, bottom,
})

export function printGuides(settings, width, height, { panel, bleed, verso }) {
  const trim = rect('trim', panel === 'spine' ? 'Spine folds' : 'Trim', 0, 0, width, height)
  if (panel) {
    const safe = Math.min(5, width / 4, height / 4)
    return [
      ...(bleed > 0 ? [rect(
        'bleed', `Bleed · ${bleed} mm`,
        panel === 'back' ? -bleed : 0,
        -bleed,
        width + (panel === 'front' ? bleed : 0),
        height + bleed,
      )] : []),
      trim,
      rect('content', `Safe area · ${safe} mm inset`, safe, safe, width - safe, height - safe),
    ]
  }

  const left = Number(verso ? settings.outside : settings.inside)
  const right = width - Number(verso ? settings.inside : settings.outside)
  const top = Number(settings.top)
  const bottom = height - Number(settings.bottom)
  const content = rect('content', 'Page margins', left, top, right, bottom)
  const gutter = rect('gutter', `Binding side · ${verso ? 'right' : 'left'}`,
    verso ? right : 0, 0, verso ? width : left, height)
  return [gutter, trim, content]
}

export function snapToPrintGuide(position, extent, scale, guides, axis, max = 100) {
  const edges = axis === 'x' ? ['left', 'right'] : ['top', 'bottom']
  let closest = Math.max(0, Math.min(max, position))
  // The hit area stays the same size on screen.
  let distance = (6 * 100) / scale.pixels
  for (const guide of guides) {
    for (const edge of edges) {
      const line = (guide[edge] * 100) / scale.mm
      for (const offset of [0, extent]) {
        const candidate = line - offset
        const delta = Math.abs(candidate - position)
        if (candidate >= 0 && candidate <= max && delta < distance) {
          closest = candidate
          distance = delta
        }
      }
    }
  }
  return closest
}
