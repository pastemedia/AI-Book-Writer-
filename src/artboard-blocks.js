import {
  AlignLeft, Columns2, Columns3, Heading, Image, LayoutPanelLeft, LayoutPanelTop,
  List, Quote, SeparatorHorizontal, Table2,
} from 'lucide-react'

const column = (text, className = '') =>
  `<div class="layout-column${className ? ' ' + className : ''}"><p>${text}</p></div>`
const row = (...columns) => `<div class="layout-columns">${columns.join('')}</div>`

export const artboardBlocks = [
  {
    label: 'Structure',
    blocks: [
      ['section', 'Single column', LayoutPanelTop, '<section><p>Start a new section.</p></section>'],
      ['columns', 'Two columns', Columns2, row(column('First column'), column('Second column'))],
      ['three-columns', 'Three columns', Columns3, row(column('First column'), column('Second column'), column('Third column'))],
      ['sidebar', 'Text and sidebar', LayoutPanelLeft,
        row(column('Main story'), column('Sidebar note', 'layout-column-narrow'))],
      ['photo-frame', 'Photo frame', Image, '<figure class="layout-photo-frame"><p>Drop a book image here</p></figure>'],
      ['divider', 'Divider', SeparatorHorizontal, '<hr>'],
    ],
  },
  {
    label: 'Text',
    blocks: [
      ['heading', 'Heading', Heading, '<h2>Section heading</h2>'],
      ['paragraph', 'Paragraph', AlignLeft, '<p>Write your text here.</p>'],
      ['text-section', 'Heading and text', LayoutPanelTop, '<section><h2>Section heading</h2><p>Introduce the section.</p></section>'],
      ['quote', 'Pull quote', Quote, '<blockquote class="layout-quote">Add a quotation.</blockquote>'],
      ['callout', 'Callout', LayoutPanelTop, '<section class="layout-callout"><h3>Key takeaway</h3><p>Add a note.</p></section>'],
      ['list', 'List', List, '<ul><li>First item</li><li>Second item</li></ul>'],
      ['table', 'Table', Table2, '<table class="layout-table"><thead><tr><th>Item</th><th>Details</th></tr></thead><tbody><tr><td>Entry</td><td>Add details</td></tr></tbody></table>'],
    ],
  },
]
