export const coverPanels = ['front', 'spine', 'back']

export function hasFrontCover(design) {
  return Boolean(
    design.coverBuilders?.front?.html ||
    design.cover.some((layer) => layer.panel === 'front'),
  )
}

// The builder and the print renderer share the same typography and block defaults.
export function visualLayoutStyle(font = 'Georgia', size = 11, leading = 1.55) {
  return `.visual-layout{box-sizing:border-box;font:${size}pt/${leading} ${font},'Noto Sans Meetei Mayek','Noto Sans Bengali',serif;color:#28271f;overflow-wrap:anywhere}
.visual-layout *{box-sizing:border-box}.visual-layout p{margin:0 0 .8em}.visual-layout :is(h1,h2,h3,blockquote,figure){margin:0 0 .8em}
.visual-layout img{display:block;max-width:100%;height:auto}.visual-layout figure img{width:100%}
.visual-layout .layout-starter-image img{height:10em;object-fit:cover}
.visual-layout figcaption{font-size:.85em;margin-top:.5em}.visual-layout .layout-columns{display:flex;gap:1em}.visual-layout .layout-column{flex:1 1 0;min-width:0}
.visual-layout .layout-callout{padding:1em;background:#e9eee5}.visual-layout .layout-quote{padding-inline-start:.8em;border-inline-start:2px solid #748b66}`
}
