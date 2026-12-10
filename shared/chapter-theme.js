export function chapterThemeCss(theme, selector) {
  if (!theme) return ''
  const { align, color, size, spacing, rule } = theme
  return `${selector} {
    text-align:${align};color:${color};font-size:${size}em;
    margin:0 0 ${spacing}em;
    ${rule ? 'padding-bottom:.35em;border-bottom:1px solid currentColor;' : ''}
  }`
}

export function chapterGroup(chapter) {
  return [chapter.volume, chapter.part].filter(Boolean).join(' / ')
}
