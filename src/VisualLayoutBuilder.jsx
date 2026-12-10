import { useEffect, useRef, useState } from 'react'
import grapesjs from 'grapesjs'
import 'grapesjs/dist/css/grapes.min.css'
import mayek from '@fontsource/noto-sans-meetei-mayek/files/noto-sans-meetei-mayek-meetei-mayek-400-normal.woff2?url'
import bengali from '@fontsource/noto-sans-bengali/files/noto-sans-bengali-bengali-400-normal.woff2?url'
import { visualLayoutStyle } from '../shared/visual-layout.js'

const blocks = [
  ['heading', 'Heading', '<h2>Section heading</h2>'],
  ['paragraph', 'Paragraph', '<p>Write your text here.</p>'],
  [
    'columns',
    'Two columns',
    '<div class="layout-columns"><div class="layout-column"><p>First column</p></div><div class="layout-column"><p>Second column</p></div></div>',
  ],
  [
    'quote',
    'Pull quote',
    '<blockquote class="layout-quote">Add a quotation.</blockquote>',
  ],
  [
    'callout',
    'Callout',
    '<section class="layout-callout"><h3>Key takeaway</h3><p>Add a note.</p></section>',
  ],
  ['divider', 'Divider', '<hr>'],
  ['list', 'List', '<ul><li>First item</li><li>Second item</li></ul>'],
]
const encode = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        char
      ],
  )
const assetPattern = /\/api\/books\/[a-f0-9-]+\/assets\//g

function prepareFrame(doc, style) {
  doc?.body?.classList.add('visual-layout')
  if (!doc?.head || doc.querySelector('[data-book-canvas-policy]')) return
  const policy = doc.createElement('meta')
  policy.dataset.bookCanvasPolicy = ''
  policy.httpEquiv = 'Content-Security-Policy'
  policy.content =
    "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; font-src 'self'; base-uri 'none'; form-action 'none'"
  doc.head.prepend(policy)
  const css = doc.createElement('style')
  css.textContent = style
  doc.head.append(css)
}

export default function VisualLayoutBuilder({
  book,
  width,
  height,
  current,
  onSave,
  onClose,
}) {
  const shell = useRef(null)
  const layers = useRef(null)
  const styles = useRef(null)
  const editor = useRef(null)
  const blockDrag = useRef(null)
  const dragged = useRef(false)
  const [ready, setReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const assetPath = '/api/books/' + book.id + '/assets/'
  useEffect(() => {
    const fontStyle = `@font-face{font-family:'Noto Sans Meetei Mayek';src:url('${new URL(mayek, location.origin).href}') format('woff2');unicode-range:U+AAE0-AAFF,U+ABC0-ABFF}
    @font-face{font-family:'Noto Sans Bengali';src:url('${new URL(bengali, location.origin).href}') format('woff2');unicode-range:U+0980-09FF,U+1CD0-1CFF}`
    const style =
      fontStyle +
      visualLayoutStyle(
        book.design.font,
        book.design.size,
        book.design.leading,
      ) +
      'body{margin:0;min-height:100vh;background:white}'
    const instance = grapesjs.init({
      container: shell.current,
      height: '100%',
      width: '100%',
      storageManager: false,
      noticeOnUnload: false,
      panels: { defaults: [] },
      layerManager: { appendTo: layers.current },
      styleManager: {
        appendTo: styles.current,
        sectors: [
          {
            name: 'Typography',
            open: true,
            buildProps: [
              'font-size',
              'font-weight',
              'line-height',
              'color',
              'text-align',
            ],
          },
          {
            name: 'Size and spacing',
            open: false,
            buildProps: ['width', 'height', 'padding', 'margin'],
          },
          {
            name: 'Background and border',
            open: false,
            buildProps: ['background-color', 'border', 'border-radius'],
          },
        ],
      },
      deviceManager: {
        devices: [
          {
            id: 'artboard',
            name: 'Print artboard',
            width: width + 'mm',
            height: height + 'mm',
            widthMedia: '',
          },
        ],
      },
      canvas: { scripts: [], styles: [] },
      parser: {
        optionsHtml: {
          allowScripts: false,
          allowUnsafeAttr: false,
          allowUnsafeAttrValue: false,
        },
      },
      assetManager: {
        upload: false,
        showUrlInput: false,
        assets: book.assets.map((item) => ({
          src: assetPath + item.id,
          name: item.name,
        })),
      },
      blockManager: {
        blocks: blocks.map(([id, label, content]) => ({ id, label, content })),
      },
    })
    editor.current = instance
    const protect = () => prepareFrame(instance.Canvas.getDocument(), style)
    instance.on('canvas:frame:load:head', protect)
    instance.on('canvas:frame:load:body', protect)
    instance.on('load', () => {
      protect()
      // Rehydrate the saved project from canonical, sanitized artboard markup.
      if (current?.project?.pages?.length) {
        instance.loadProjectData({
          pages: current.project.pages.map((page) => ({
            component: page.component.replaceAll(
              'src="/asset/',
              'src="' + assetPath,
            ),
            styles: page.styles,
          })),
        })
      } else if (current?.html) {
        instance.setComponents(
          current.html.replaceAll('src="/asset/', 'src="' + assetPath),
        )
        instance.setStyle(current.css || '')
      }
      instance.clearDirtyCount()
      setReady(true)
    })
    return () => {
      editor.current = null
      instance.destroy()
    }
  }, [])
  function cancel() {
    if (
      !editor.current?.getDirtyCount() ||
      window.confirm('Discard unsaved artboard changes?')
    )
      onClose()
  }
  function insert(html, position) {
    const instance = editor.current
    if (!instance) return
    let items
    if (position) {
      const wrapper = instance.getWrapper()
      const frame = instance.Canvas.getFrameEl()
      const bounds = frame.getBoundingClientRect()
      if (
        position.x < bounds.left ||
        position.x > bounds.right ||
        position.y < bounds.top ||
        position.y > bounds.bottom
      )
        return
      const canvasX =
        ((position.x - bounds.left) * frame.clientWidth) / bounds.width
      const canvasY =
        ((position.y - bounds.top) * frame.clientHeight) / bounds.height
      const element = instance.Canvas.getDocument()?.elementFromPoint(
        canvasX,
        canvasY,
      )
      const siblings = wrapper.components().models
      const target = siblings.find((item) => item.getEl()?.contains(element))
      const at = target ? siblings.indexOf(target) + 1 : siblings.length
      const column = target
        ?.find('.layout-column')
        .find((item) => item.getEl()?.contains(element))
      items = column ? column.append(html) : wrapper.append(html, { at })
    } else {
      items = instance.addComponents(html)
    }
    if (items?.length) instance.select(items[0])
  }
  function beginBlock(event) {
    if (event.button !== 0) return
    dragged.current = false
    blockDrag.current = { x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function endBlock(event, html) {
    const origin = blockDrag.current
    blockDrag.current = null
    if (
      !origin ||
      Math.hypot(event.clientX - origin.x, event.clientY - origin.y) < 6
    )
      return
    dragged.current = true
    insert(html, { x: event.clientX, y: event.clientY })
  }
  async function save() {
    if (!editor.current || saving) return
    setSaving(true)
    setError('')
    try {
      await onSave({
        html: editor.current.getHtml().replace(assetPattern, '/asset/'),
        css: editor.current.getCss({ avoidProtected: true }) || '',
      })
    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }
  return (
    <div className="visual-builder">
      <div className="builder-toolbar">
        <div className="actions">
          <button
            className="button"
            disabled={!ready || saving}
            onClick={() => editor.current?.UndoManager.undo()}
          >
            Undo
          </button>
          <button
            className="button"
            disabled={!ready || saving}
            onClick={() => editor.current?.UndoManager.redo()}
          >
            Redo
          </button>
          <button
            className="button"
            disabled={!ready || saving}
            onClick={() => editor.current?.getSelected()?.remove()}
          >
            Remove selected
          </button>
        </div>
        <div className="actions">
          <button className="button" onClick={cancel} disabled={saving}>
            Cancel
          </button>
          <button
            className="button primary"
            disabled={!ready || saving}
            onClick={save}
          >
            {saving ? 'Saving…' : 'Save artboard'}
          </button>
        </div>
      </div>
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      <div className="builder-grid" aria-busy={!ready}>
        <aside className="builder-sidebar">
          <h3>Blocks</h3>
          <div className="block-tiles">
            {blocks.map(([key, label, html]) => (
              <button
                key={key}
                type="button"
                disabled={!ready}
                onPointerDown={beginBlock}
                onPointerUp={(event) => endBlock(event, html)}
                onPointerCancel={() => {
                  blockDrag.current = null
                  dragged.current = false
                }}
                onClick={(event) => {
                  if (!dragged.current || event.detail === 0) insert(html)
                  dragged.current = false
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="field">
            <span>Insert book image</span>
            <select
              value=""
              disabled={!ready || !book.assets.length}
              onChange={(event) => {
                const image = book.assets.find(
                  (item) => item.id === event.target.value,
                )
                if (image)
                  insert(
                    `<figure><img src="${assetPath + image.id}" alt="${encode(image.alt)}"><figcaption>${encode(image.name)}</figcaption></figure>`,
                  )
              }}
            >
              <option value="">
                {book.assets.length
                  ? 'Choose an image'
                  : 'Upload images in Assets'}
              </option>
              {book.assets.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <h3>Layers</h3>
          <div ref={layers} />
        </aside>
        <div className="builder-canvas" ref={shell} />
        <aside className="builder-sidebar">
          <h3>Element styles</h3>
          <div ref={styles} />
        </aside>
      </div>
    </div>
  )
}
