import { Extension, Mark } from '@tiptap/react'
import { manuscriptStyleId } from '../shared/manuscript-styles.js'

export const manuscriptParagraphStyle = Extension.create({
  name: 'manuscriptParagraphStyle',
  addGlobalAttributes() {
    return [{
      types: ['paragraph', 'heading'],
      attributes: {
        paragraphStyle: {
          default: null,
          parseHTML: (node) => {
            const id = node.getAttribute('data-paragraph-style')
            return manuscriptStyleId.test(id) ? id : null
          },
          renderHTML: ({ paragraphStyle }) => paragraphStyle
            ? { 'data-paragraph-style': paragraphStyle } : {},
        },
      },
    }]
  },
})

export const manuscriptCharacterStyle = Mark.create({
  name: 'manuscriptCharacterStyle',
  addAttributes() {
    return {
      id: {
        default: null,
        parseHTML: (node) => node.getAttribute('data-character-style'),
        renderHTML: ({ id }) => ({ 'data-character-style': id }),
      },
    }
  },
  parseHTML() {
    return [{
      tag: 'span[data-character-style]',
      getAttrs: (node) => manuscriptStyleId.test(node.getAttribute('data-character-style')) ? null : false,
    }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['span', HTMLAttributes, 0]
  },
})

export function applyParagraphStyle(editor, id) {
  editor.chain().focus().command(({ tr }) => {
    const { from, to } = tr.selection
    tr.doc.nodesBetween(from, to, (node, position) => {
      if (!['paragraph', 'heading'].includes(node.type.name)) return
      if (node.attrs.paragraphStyle !== id)
        tr.setNodeMarkup(position, undefined, { ...node.attrs, paragraphStyle: id })
      return false
    })
    return true
  }).run()
}
