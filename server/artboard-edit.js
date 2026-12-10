import { load } from 'cheerio'
import postcss from 'postcss'
import { z } from 'zod'
import { need } from './books.js'

const handle = z.number().int().positive()
const properties = [
  'position', 'left', 'top', 'right', 'bottom', 'width', 'height', 'max-width', 'min-height', 'z-index',
  'color', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing',
  'text-align', 'text-transform', 'text-decoration', 'white-space',
  'background-color', 'border', 'border-radius', 'padding', 'margin',
  'display', 'gap', 'align-items', 'justify-content', 'flex-direction',
  'object-fit', 'object-position', 'opacity', 'overflow',
]
export const artboardEdits = z.array(z.discriminatedUnion('op', [
  z.object({ op: z.literal('set_text'), element: handle, text: z.string().max(30000),
    textNode: z.number().int().min(0).optional().describe('Zero-based direct text node index. Omit for a text-only element.') }),
  z.object({ op: z.literal('set_style'), element: handle,
    styles: z.partialRecord(z.enum(properties), z.string().trim().min(1).max(240)) }),
  z.object({ op: z.literal('set_image'), element: handle, assetId: z.string().uuid(),
    alt: z.string().max(500).optional() }),
  z.object({ op: z.literal('move'), element: handle, sibling: handle,
    position: z.enum(['before', 'after']) }),
  z.object({ op: z.literal('remove'), element: handle }),
])).min(1).max(30)

// Structural containers such as tables and lists need text in their child blocks.
const textElements = new Set([
  'a', 'abbr', 'address', 'article', 'aside', 'b', 'bdi', 'bdo', 'blockquote', 'caption',
  'cite', 'code', 'dd', 'del', 'dfn', 'div', 'dt', 'em', 'figcaption', 'footer',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'i', 'ins', 'kbd', 'li', 'main',
  'mark', 'nav', 'p', 'pre', 'q', 's', 'samp', 'section', 'small', 'span', 'strong',
  'sub', 'summary', 'sup', 'td', 'th', 'time', 'u', 'var',
])

const locked = (element) => element.closest('[data-layer-locked="true"]').length > 0

export function inspectArtboardElements(artboard, offset = 0) {
  const $ = load(artboard?.html || '', null, false)
  const nodes = $('*').toArray()
  const handles = new Map(nodes.map((node, index) => [node, index + 1]))
  return {
    total: nodes.length,
    nextOffset: offset + 100 < nodes.length ? offset + 100 : null,
    items: nodes.slice(offset, offset + 100).map((node) => {
      const element = $(node)
      const attributes = node.attribs
      const textNodes = node.children.filter(({ type }) => type === 'text')
      return {
        element: handles.get(node),
        parent: handles.get(node.parent) ?? null,
        tag: node.name,
        id: attributes.id,
        classes: attributes.class,
        locked: locked(element),
        containsLocked: element.find('[data-layer-locked="true"]').length > 0,
        running: attributes['data-running'],
        childElements: element.children().length,
        acceptsText: textElements.has(node.name) && !element.closest('[data-running]').length,
        textNodes: textNodes.slice(0, 12).map(({ data }, index) => ({ index, text: data.slice(0, 160) })),
        ...(node.name === 'img' && { assetId: attributes.src?.slice('/asset/'.length), alt: attributes.alt }),
      }
    }),
  }
}

function editStyle($, css, element, styles) {
  need(Object.keys(styles).length, 'Provide at least one style property.')
  const id = element.attr('id')
  let selector
  if (id && /^[a-z_][\w-]*$/i.test(id) && $('[id]').filter((_, node) => node.attribs.id === id).length === 1) {
    selector = '#' + id
  } else {
    let name = id && element.attr('class')?.split(/\s+/).find((value) =>
      /^abw-mcp-\d+$/.test(value) && $('.' + value).length === 1)
    if (!name) {
      let index = 1
      do name = 'abw-mcp-' + index++
      while ($('.' + name).length || $('#' + name).length || css.toString().includes(name))
      if (!id) element.attr('id', name)
      else element.addClass(name)
    }
    selector = !id ? '#' + name : /^[a-z_][\w-]*$/i.test(id) ? '#' + id + '.' + name : '.' + name
  }
  const rule = css.last?.type === 'rule' && css.last.selector === selector
    ? css.last : postcss.rule({ selector })
  for (const [prop, value] of Object.entries(styles)) {
    // Build a single declaration and use the same CSS validation as saved artboards.
    need(!/[;{}<>\\]/.test(value) && !/\/\*|!\s*important/i.test(value), 'Use one CSS value per style property.')
    let parsed
    try {
      parsed = postcss.parse(`a{${prop}:${value}}`)
    } catch {
      need(false, 'Invalid CSS value for ' + prop + '.')
    }
    need(parsed.first.nodes.length === 1 && parsed.first.first.type === 'decl',
      'Use one CSS value per style property.')
    rule.nodes.filter((item) => item.type === 'decl' && item.prop === prop)
      .forEach((item) => item.remove())
    rule.append(parsed.first.first)
  }
  if (!rule.parent) css.append(rule)
  return selector
}

export function editArtboardSource(artboard, operations, assets) {
  need(artboard, 'Save an artboard or submit an initial artboard design first.')
  const $ = load(artboard.html, null, false)
  const originalHtml = $.html()
  const css = postcss.parse(artboard.css)
  // Handles always refer to the original source order, even after a move.
  const nodes = $('*').toArray()
  const removed = new Set()
  const styleChanges = new Map()
  function resolve(id) {
    const node = nodes[id - 1]
    need(node && !removed.has(node), 'Element ' + id + ' is unavailable.')
    const element = $(node)
    need(!locked(element), 'Element ' + id + ' is locked.')
    return element
  }
  for (const operation of operations) {
    const element = resolve(operation.element)
    need(!element.find('[data-layer-locked="true"]').length, 'This element contains a locked layer.')
    switch (operation.op) {
      case 'set_text': {
        need(!element.attr('data-running') && !element.parents('[data-running]').length,
          'Edit running content through its book or section settings.')
        need(textElements.has(element[0].name), 'Select an element that can contain text directly.')
        if (operation.textNode === undefined) {
          need(!element.children().length, 'Select a text-only element or specify a direct text node index.')
          element.text(operation.text)
        } else {
          const text = element[0].children.filter(({ type }) => type === 'text')[operation.textNode]
          need(text, 'Direct text node unavailable.')
          text.data = operation.text
        }
        break
      }
      case 'set_style': {
        const selector = editStyle($, css, element, operation.styles)
        const previous = styleChanges.get(element[0])
        styleChanges.set(element[0], { element: operation.element, selector,
          styles: { ...previous?.styles, ...operation.styles } })
        break
      }
      case 'set_image': {
        need(element.is('img'), 'Select an image element.')
        const asset = assets.find(({ id }) => id === operation.assetId)
        need(asset, 'Choose an image from this book’s asset library.')
        element.attr('src', '/asset/' + asset.id).attr('alt', operation.alt ?? asset.alt ?? '')
        break
      }
      case 'move': {
        const sibling = resolve(operation.sibling)
        need(element[0] !== sibling[0] && element[0].parent === sibling[0].parent,
          'Move an element before or after a different sibling in the same container.')
        if (operation.position === 'before') sibling.before(element)
        else sibling.after(element)
        break
      }
      case 'remove':
        removed.add(element[0])
        element.find('*').each((_, node) => { removed.add(node) })
        element.remove()
        break
    }
  }
  const source = { html: $.html(), css: css.toString() }
  need(source.css.length <= 30000, 'Artboard CSS must be under 30,000 characters.')
  need(source.html !== originalHtml || source.css !== artboard.css, 'These edits do not change the artboard.')
  return {
    ...source,
    styleChecks: [...styleChanges].filter(([node]) => !removed.has(node)).map(([, value]) => value),
  }
}
