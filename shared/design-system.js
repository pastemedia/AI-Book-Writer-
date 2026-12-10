export const designFonts = ['Georgia', 'Arial', 'Times New Roman', 'Verdana', 'Trebuchet MS']
export const defaultDesignSystem = {
  name: 'Editorial',
  bodyFont: 'Georgia',
  headingFont: 'Georgia',
  ink: '#28271f',
  paper: '#ffffff',
  accent: '#315b47',
  spacing: 1,
  artwork: '',
}

export function normalizeDesignSystem(input = {}) {
  const font = (value) => designFonts.includes(value) ? value : 'Georgia'
  const color = (key) => /^#[0-9a-f]{6}$/i.test(input?.[key]) ? input[key] : defaultDesignSystem[key]
  const text = (key, limit) => typeof input?.[key] === 'string' ? input[key].trim().slice(0, limit) : ''
  return {
    name: text('name', 80) || defaultDesignSystem.name,
    bodyFont: font(input?.bodyFont),
    headingFont: font(input?.headingFont),
    ink: color('ink'),
    paper: color('paper'),
    accent: color('accent'),
    spacing: Math.max(.75, Math.min(1.5, Number(input?.spacing) || 1)),
    artwork: text('artwork', 4000),
  }
}

// Used by the print renderer, browser canvas, and exported token file.
export function designTokens(system, selector = ':root') {
  if (!system) return ''
  const { bodyFont, headingFont, ink, paper, accent, spacing } = normalizeDesignSystem(system)
  return `${selector}{--book-body-font:"${bodyFont}";--book-heading-font:"${headingFont}";--book-ink:${ink};--book-paper:${paper};--book-accent:${accent};--book-spacing:${spacing}em}`
}

export function designBrief(system) {
  if (!system) return ''
  const { name, bodyFont, headingFont, ink, paper, accent, spacing, artwork } = normalizeDesignSystem(system)
  return [
    '# ' + name, '',
    '- Body font: ' + bodyFont,
    '- Heading font: ' + headingFont,
    '- Ink: ' + ink,
    '- Paper: ' + paper,
    '- Accent: ' + accent,
    '- Spacing unit: ' + spacing + 'em',
    ...(artwork ? ['', '## Artwork direction', '', artwork] : []),
  ].join('\n')
}
