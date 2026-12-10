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
.visual-layout .layout-photo-square{aspect-ratio:1/1}.visual-layout .layout-photo-portrait{aspect-ratio:2/3}
.visual-layout .layout-captioned-photo figcaption{border-inline-start:2px solid var(--book-accent,#748b66);padding-inline-start:.65em}
.visual-layout .layout-chapter,.visual-layout .layout-part{padding-block:1.1em .55em}
.visual-layout .layout-part{text-align:center}.visual-layout .layout-eyebrow{font-size:.78em;letter-spacing:.12em;text-transform:uppercase}
.visual-layout .layout-epigraph{max-width:75%;margin:1.25em auto;text-align:center}.visual-layout .layout-epigraph blockquote{font-style:italic;margin:0}
.visual-layout .layout-study-card{border-inline-start:3px solid var(--book-accent,#748b66)}
.visual-layout .layout-timeline ol{padding-inline-start:1.5em;border-inline-start:2px solid var(--book-accent,#748b66)}
.visual-layout .layout-credits dt{font-weight:bold}.visual-layout .layout-credits dd{margin:0 0 .55em}
.visual-layout .layout-shape,.visual-layout .layout-accent-rule{background:var(--book-accent,#748b66)}
.visual-layout .layout-rectangle{width:min(100%,12em);height:3em}
.visual-layout .layout-circle{width:min(100%,5em);aspect-ratio:1;border-radius:50%}
.visual-layout .layout-accent-rule{height:.25em;width:25%;border:0;margin:.7em auto .7em 0}
.visual-layout .layout-layer-group{isolation:isolate}
.visual-layout figcaption{font-size:.85em;margin-top:.5em}.visual-layout .layout-columns{display:flex;gap:var(--book-spacing,1em)}.visual-layout .layout-column{flex:1 1 0;min-width:0}
.visual-layout .layout-column-narrow{flex-grow:.55}.visual-layout .layout-table{border-collapse:collapse;width:100%}
.visual-layout .layout-table :is(th,td){text-align:start;vertical-align:top;padding:.4em;border:1px solid #b5b8ac}
.visual-layout .layout-table :is(th,td)>p{margin:0}.visual-layout .layout-table thead th{background:#e9eee5}
.visual-layout .layout-table-striped tbody tr:nth-child(even){background:#f1f3ed}
.visual-layout .layout-table-minimal :is(th,td){border:0;border-bottom:1px solid #b5b8ac}
.visual-layout .layout-table-minimal thead th{background:transparent;border-bottom:2px solid var(--book-accent,#748b66)}
.visual-layout .layout-table-compact :is(th,td){padding:.18em .3em}
.visual-layout .layout-callout{padding:1em;background:#e9eee5}.visual-layout .layout-quote{padding-inline-start:.8em;border-inline-start:2px solid var(--book-accent,#748b66)}`
}
