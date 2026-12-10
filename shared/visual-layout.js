import { designTokens } from './design-system.js'
export const coverPanels = ['front', 'spine', 'back']

export function hasFrontCover(design) {
  return Boolean(
    design.coverBuilders?.front?.html ||
    design.cover.some((layer) => layer.panel === 'front'),
  )
}

// The builder and the print renderer share the same typography and block defaults.
export function visualLayoutStyle(font = 'Georgia', size = 11, leading = 1.55, system) {
  return `${designTokens(system, '.visual-layout')}.visual-layout{box-sizing:border-box;font:${size}pt/${leading} var(--book-body-font,${font}),'Noto Sans Meetei Mayek','Noto Sans Bengali',serif;color:var(--book-ink,#28271f);overflow-wrap:anywhere}
.visual-layout *{box-sizing:border-box}${system ? `.visual-layout :is(h1,h2,h3,h4){font-family:var(--book-heading-font,${font}),'Noto Sans Meetei Mayek','Noto Sans Bengali',serif}` : ''}.visual-layout p{margin:0 0 .8em}.visual-layout :is(h1,h2,h3,blockquote,figure){margin:0 0 .8em}
.visual-layout img{display:block;max-width:100%;height:auto}.visual-layout figure img{width:100%}
.visual-layout .layout-starter-image img{height:10em;object-fit:cover}
.visual-layout .layout-photo-frame{box-sizing:border-box;position:relative;aspect-ratio:4/3;width:100%;overflow:hidden;background:#eeeae0}
.visual-layout .layout-photo-frame>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.visual-layout .layout-photo-frame>p{margin:0;padding:1em}
.visual-layout .layout-layer-group{isolation:isolate}
.visual-layout figcaption{font-size:.85em;margin-top:.5em}.visual-layout .layout-columns{display:flex;gap:var(--book-spacing,1em)}.visual-layout .layout-column{flex:1 1 0;min-width:0}
.visual-layout .layout-column-narrow{flex-grow:.55}.visual-layout .layout-table{border-collapse:collapse;width:100%}
.visual-layout .layout-table :is(th,td){text-align:start;padding:.4em;border:1px solid #b5b8ac}
.visual-layout .layout-callout{padding:1em;background:#e9eee5}.visual-layout .layout-quote{padding-inline-start:.8em;border-inline-start:2px solid var(--book-accent,#748b66)}`
}
