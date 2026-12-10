// The canvas and edition renderer use the same block styles and defaults.
export const blocks = {
  frame: { label: 'Text frame', text: '', size: 12, width: 45, height: 25 },
  heading: {
    label: 'Heading',
    text: 'Section heading',
    size: 25,
    weight: 'bold',
  },
  text: { label: 'Text', text: 'Write your text here.', size: 13 },
  quote: {
    label: 'Pull quote',
    text: 'Add a quotation.',
    size: 18,
    italic: true,
    align: 'center',
  },
  caption: { label: 'Caption', text: 'Add a caption.', size: 9, italic: true },
  callout: {
    label: 'Callout',
    text: 'Add a note or key takeaway.',
    size: 12,
    background: '#e9eee5',
  },
  divider: { label: 'Divider', text: '', size: 6, width: 45 },
  bookTitle: {
    label: 'Running book title',
    text: '',
    size: 9,
    align: 'center',
    width: 80,
    y: 3,
  },
  sectionTitle: {
    label: 'Running section title',
    text: '',
    size: 9,
    align: 'center',
    width: 80,
    y: 3,
  },
  pageNumber: {
    label: 'Page number',
    text: '',
    size: 9,
    align: 'center',
    width: 80,
    y: 95,
  },
  image: { label: 'Image', text: '', size: 12 },
}
export const pageLayouts = {
  title: {
    label: 'Title page',
    panel: 'page',
    blocks: [
      ['heading', 12, 25, 76, 'title'],
      ['text', 12, 45, 76, 'subtitle'],
      ['divider', 32, 57, 36],
      ['caption', 12, 65, 76, 'author'],
    ],
  },
  quote: {
    label: 'Epigraph',
    panel: 'page',
    blocks: [
      ['quote', 15, 34, 70],
      ['caption', 15, 51, 70],
    ],
  },
  feature: {
    label: 'Feature sidebar',
    panel: 'page',
    blocks: [
      ['callout', 60, 16, 32],
      ['caption', 60, 35, 32],
    ],
  },
  cover: {
    label: 'Editorial cover',
    panel: 'front',
    blocks: [
      ['heading', 10, 22, 80, 'title'],
      ['text', 10, 43, 80, 'subtitle'],
      ['divider', 10, 60, 45],
      ['caption', 10, 73, 80, 'author'],
    ],
  },
  back: {
    label: 'Back cover blurb',
    panel: 'back',
    blocks: [
      ['heading', 10, 14, 80, 'title'],
      ['divider', 10, 26, 34],
      ['text', 10, 33, 80, 'description'],
    ],
  },
  spine: {
    label: 'Spine title',
    panel: 'spine',
    blocks: [['heading', 10, 15, 80, 'title']],
  },
}
export const manuscriptBlocks = {
  Heading: '<h2>Section heading</h2>',
  Text: '<p>Write your text here.</p>',
  Quote: '<blockquote><p>Add a quotation.</p></blockquote>',
  Divider: '<hr>',
  'Bulleted list': '<ul><li><p>List item</p></li></ul>',
  Table:
    '<table><tbody><tr><th><p>Heading</p></th><th><p>Heading</p></th></tr><tr><td><p>Value</p></td><td><p>Value</p></td></tr></tbody></table>',
}
export function blockStyle(layer) {
  const spec = blocks[layer.kind]
  return {
    left: layer.x + '%',
    top: layer.y + '%',
    width: layer.width + '%',
    fontSize: layer.size + 'pt',
    color: layer.color,
    textAlign: layer.align || spec?.align || 'left',
    ...(spec?.weight && { fontWeight: spec.weight }),
    ...(spec?.italic && { fontStyle: 'italic' }),
    ...(spec?.background && {
      backgroundColor: spec.background,
      padding: '0.65em',
    }),
    ...(layer.kind === 'frame' && {
      height: (layer.height || 25) + '%',
      overflow: 'hidden',
    }),
    ...(layer.vertical && {
      writingMode: 'vertical-rl',
      overflowWrap: 'normal',
      whiteSpace: 'nowrap',
    }),
    ...(layer.kind === 'divider' && {
      borderTop: '1pt solid currentColor',
      minHeight: '7px',
    }),
  }
}
