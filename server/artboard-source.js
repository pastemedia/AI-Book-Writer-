import { load } from 'cheerio'
import postcss from 'postcss'
import { cleanBuilder, need } from './books.js'

export function prepareArtboardSource({ html, css }) {
  const content = load(html, null, false)
  const used = new Set(content('[class]').toArray().flatMap((node) => content(node).attr('class').split(/\s+/)))
  const inlineRules = []
  let nextId = 0
  content('[style]').each((_, node) => {
    const element = content(node)
    let name
    do name = 'abw-source-' + (++nextId)
    while (used.has(name) || css.includes('.' + name))
    let parsed
    try {
      parsed = postcss.parse(`.${name}{${element.attr('style')}}`)
    } catch {
      need(false, 'Fix the inline CSS syntax before importing the artboard.')
    }
    const [rule] = parsed.nodes
    need(parsed.nodes.length === 1 && rule.type === 'rule'
      && rule.nodes.every(({ type }) => type === 'decl' || type === 'comment'),
    'Artboard style attributes must contain CSS declarations only.')
    element.removeAttr('style')
    if (rule.nodes.some(({ type }) => type === 'decl')) {
      used.add(name)
      element.addClass(name)
      inlineRules.push(parsed.toString())
    }
  })
  const stylesheet = [css, ...inlineRules].filter(Boolean).join('\n')
  need(stylesheet.length <= 30000, 'Artboard CSS must be under 30,000 characters.')
  const builder = cleanBuilder({ html: content.html(), css: stylesheet })
  need(builder, 'Add editable content before loading artboard source.')
  return { html: builder.html, css: builder.css }
}
