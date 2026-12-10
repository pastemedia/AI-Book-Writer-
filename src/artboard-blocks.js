import {
  AlignLeft, BookOpen, Circle, Clock3, Columns2, Columns3, Heading, Image,
  Images, LayoutPanelLeft, LayoutPanelTop, List, ListChecks, Quote,
  SeparatorHorizontal, Square, Table2, UserRound,
} from 'lucide-react'

const slot = (content, className = '') =>
  `<div class="layout-column${className ? ' ' + className : ''}">${content}</div>`
const column = (text, className) => slot(`<p>${text}</p>`, className)
const row = (...columns) => `<div class="layout-columns">${columns.join('')}</div>`
const photo = (shape = '') =>
  `<div class="layout-photo-frame${shape ? ' ' + shape : ''}"><p>Drop a book image here</p></div>`

export const artboardBlocks = [
  {
    label: 'Structure',
    blocks: [
      ['section', 'Single column', LayoutPanelTop, '<section><p>Start a new section.</p></section>',
        { preview: 'one', terms: 'page row container' }],
      ['columns', 'Two columns', Columns2, row(column('First column'), column('Second column')),
        { preview: 'two', terms: 'split grid 2 equal' }],
      ['three-columns', 'Three columns', Columns3, row(column('First column'), column('Second column'), column('Third column')),
        { preview: 'three', terms: 'grid 3 equal' }],
      ['sidebar', 'Text and sidebar', LayoutPanelLeft,
        row(column('Main story'), column('Sidebar note', 'layout-column-narrow')),
        { preview: 'sidebar', terms: 'two columns asymmetric margin note' }],
      ['divider', 'Divider', SeparatorHorizontal, '<hr>',
        { preview: 'rule', terms: 'separator horizontal line' }],
    ],
  },
  {
    label: 'Book elements',
    blocks: [
      ['chapter-heading', 'Chapter heading', BookOpen,
        '<header class="layout-chapter"><p class="layout-eyebrow">Chapter one</p><h1>Chapter title</h1><p>Write a short introduction.</p></header>',
        { preview: 'chapter', terms: 'opener title kicker introduction' }],
      ['part-title', 'Part divider', BookOpen,
        '<header class="layout-part"><p class="layout-eyebrow">Part one</p><h1>Part title</h1><hr></header>',
        { preview: 'part', terms: 'section title separator opener' }],
      ['epigraph', 'Epigraph', Quote,
        '<figure class="layout-epigraph"><blockquote><p>Add a short opening quotation.</p></blockquote><figcaption>Author or source</figcaption></figure>',
        { terms: 'opening quote attribution' }],
      ['author-bio', 'Author bio', UserRound,
        row(slot(photo('layout-photo-square'), 'layout-column-narrow'),
          slot('<section><h2>About the author</h2><p>Add a short biography.</p></section>')),
        { preview: 'bio', terms: 'back matter author photo profile' }],
      ['learning-objectives', 'Learning objectives', ListChecks,
        '<section class="layout-callout layout-study-card"><h2>Learning objectives</h2><ul><li>Explain the main idea.</li><li>Apply it in a new example.</li></ul></section>',
        { terms: 'textbook lesson teaching classroom outcomes' }],
      ['timeline', 'Timeline', Clock3,
        '<section class="layout-timeline"><h2>Timeline</h2><ol><li><strong>First milestone</strong><p>Describe what happened.</p></li><li><strong>Next milestone</strong><p>Describe what changed.</p></li></ol></section>',
        { terms: 'chronology dates history events steps' }],
      ['credits', 'Credits', AlignLeft,
        '<section class="layout-credits"><h2>Credits</h2><dl><dt>Illustration</dt><dd>Contributor name</dd><dt>Photography</dt><dd>Photographer name</dd></dl></section>',
        { terms: 'front matter back matter attribution acknowledgments' }],
    ],
  },
  {
    label: 'Images',
    blocks: [
      ['photo-frame', 'Photo frame', Image, '<figure class="layout-photo-frame"><p>Drop a book image here</p></figure>',
        { preview: 'photo', terms: 'image landscape crop' }],
      ['photo-caption', 'Photo and caption', Image,
        `<figure class="layout-captioned-photo">${photo()}<figcaption>Write a caption or image credit.</figcaption></figure>`,
        { preview: 'caption', terms: 'illustration image attribution figure credit' }],
      ['portrait-frame', 'Portrait frame', Image, photo('layout-photo-portrait'),
        { preview: 'portrait', terms: 'vertical image crop photo' }],
      ['photo-pair', 'Photo pair', Images,
        row(slot(photo('layout-photo-square')), slot(photo('layout-photo-square'))),
        { preview: 'pair', terms: 'diptych two images photos comparison spread' }],
    ],
  },
  {
    label: 'Text',
    blocks: [
      ['heading', 'Heading', Heading, '<h2>Section heading</h2>', { terms: 'title' }],
      ['paragraph', 'Paragraph', AlignLeft, '<p>Write your text here.</p>', { terms: 'body copy' }],
      ['text-section', 'Heading and text', LayoutPanelTop, '<section><h2>Section heading</h2><p>Introduce the section.</p></section>'],
      ['quote', 'Pull quote', Quote, '<blockquote class="layout-quote">Add a quotation.</blockquote>'],
      ['callout', 'Callout', LayoutPanelTop, '<section class="layout-callout"><h3>Key takeaway</h3><p>Add a note.</p></section>'],
      ['list', 'List', List, '<ul><li>First item</li><li>Second item</li></ul>', { terms: 'bullets' }],
      ['numbered-list', 'Numbered list', ListChecks, '<ol><li>First step</li><li>Second step</li></ol>',
        { terms: 'ordered steps instructions' }],
      ['table', 'Table', Table2, '<table class="layout-table"><thead><tr><th scope="col"><p>Item</p></th><th scope="col"><p>Details</p></th><th scope="col"><p>Notes</p></th></tr></thead><tbody>' +
        '<tr><td><p>Entry</p></td><td><p>Add details</p></td><td><p>Add a note</p></td></tr>'.repeat(3) + '</tbody></table>'],
    ],
  },
  {
    label: 'Graphics',
    blocks: [
      ['rectangle', 'Rectangle', Square, '<div class="layout-shape layout-rectangle"></div>',
        { preview: 'rectangle', terms: 'shape background banner graphic' }],
      ['circle', 'Circle', Circle, '<div class="layout-shape layout-circle"></div>',
        { preview: 'circle', terms: 'oval shape graphic' }],
      ['accent-rule', 'Accent rule', SeparatorHorizontal, '<hr class="layout-accent-rule">',
        { preview: 'accent', terms: 'separator color shape line' }],
    ],
  },
]

export function filterArtboardBlocks(groups, category, query) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  return groups.filter(({ label }) => !category || label === category).map((group) => ({
    ...group,
    blocks: group.blocks.filter(([id, label, , , metadata]) => {
      const searchable = [group.label, id, label, metadata?.terms].join(' ').toLowerCase()
      return words.every((word) => searchable.includes(word))
    }),
  })).filter(({ blocks }) => blocks.length)
}
