import { useEffect, useRef, useState } from 'react'
import {
  AlignLeft, ArrowLeft, BookOpenText, Check, Columns2, FileText, Heading,
  Image, Layers, LayoutPanelTop, List, Maximize, Minus, Plus, Quote,
  Redo2, SeparatorHorizontal, SlidersHorizontal, Trash2, Undo2,
} from 'lucide-react'
import grapesjs from 'grapesjs'
import 'grapesjs/dist/css/grapes.min.css'
import mayek from '@fontsource/noto-sans-meetei-mayek/files/noto-sans-meetei-mayek-meetei-mayek-400-normal.woff2?url'
import bengali from '@fontsource/noto-sans-bengali/files/noto-sans-bengali-bengali-400-normal.woff2?url'
import { PrintGuideLegend, PrintGuideOverlay, PrintGuideToggle } from './PrintGuides.jsx'
import { visualLayoutStyle } from '../shared/visual-layout.js'

const blocks = [
  ['heading', 'Heading', Heading, '<h2>Section heading</h2>'],
  ['paragraph', 'Paragraph', AlignLeft, '<p>Write your text here.</p>'],
  [
    'columns',
    'Two columns',
    Columns2,
    '<div class="layout-columns"><div class="layout-column"><p>First column</p></div><div class="layout-column"><p>Second column</p></div></div>',
  ],
  [
    'quote',
    'Pull quote',
    Quote,
    '<blockquote class="layout-quote">Add a quotation.</blockquote>',
  ],
  [
    'callout',
    'Callout',
    LayoutPanelTop,
    '<section class="layout-callout"><h3>Key takeaway</h3><p>Add a note.</p></section>',
  ],
  ['divider', 'Divider', SeparatorHorizontal, '<hr>'],
  ['list', 'List', List, '<ul><li>First item</li><li>Second item</li></ul>'],
]
const starterLayouts = [
  [
    'Chapter opener',
    BookOpenText,
    '<section><p>CHAPTER ONE</p><h1>Chapter title</h1><hr><p>Open your chapter here.</p></section>',
  ],
  [
    'Title page',
    FileText,
    '<section style="text-align:center;padding:18% 8%"><h1>Book title</h1><p>Subtitle</p><hr><p>Author name</p></section>',
  ],
]

const libraries = [
  ['Blocks', LayoutPanelTop],
  ['Layers', Layers],
  ['Images', Image],
]

const initialHistory = { undo: false, redo: false, dirty: false }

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
  artboardLabel,
  guides,
  guideAnchor,
  guidesVisible,
  onToggleGuides,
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
  const [library, setLibrary] = useState('Blocks')
  const [selection, setSelection] = useState('')
  const [history, setHistory] = useState(initialHistory)
  const [zoom, setZoom] = useState(100)
  const [fit, setFit] = useState(true)
  const [guideBounds, setGuideBounds] = useState(null)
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
              'font-family',
              'font-size',
              'font-weight',
              'line-height',
              'color',
              'text-align',
              'letter-spacing',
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
    })
    editor.current = instance
    const protect = () => prepareFrame(instance.Canvas.getDocument(), style)
    instance.on('canvas:frame:load:head', protect)
    instance.on('canvas:frame:load:body', protect)
    const syncHistory = () =>
      setHistory({
        undo: instance.UndoManager.hasUndo(),
        redo: instance.UndoManager.hasRedo(),
        dirty: Boolean(instance.getDirtyCount()),
      })
    const syncSelection = () => {
      const selected = instance.getSelected()
      setSelection(selected ? selected.getName() : '')
    }
    instance.on('update undo redo', syncHistory)
    instance.on('component:selected component:deselected', syncSelection)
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
      instance.UndoManager.clear()
      instance.clearDirtyCount()
      syncHistory()
      setReady(true)
    })
    return () => {
      editor.current = null
      instance.destroy()
    }
  }, [])
  useEffect(() => {
    if (!ready || !fit) return
    const instance = editor.current
    const viewport = instance.Canvas.getElement()
    const extra = guidesVisible ? {
      x: Math.max(...guides.map(({ left, right }) =>
        Math.max(guideAnchor.left - left, right - guideAnchor.right))),
      y: Math.max(...guides.map(({ top, bottom }) =>
        Math.max(guideAnchor.top - top, bottom - guideAnchor.bottom))),
    } : { x: 0, y: 0 }
    const mmToPx = 96 / 25.4
    const resize = () => {
      instance.Canvas.fitViewport({
        gap: { x: 24 + extra.x * mmToPx, y: 24 + extra.y * mmToPx },
        zoom: (scale) => Math.max(10, Math.min(100, Math.floor(scale))),
      })
      setZoom(instance.Canvas.getZoom())
    }
    const observer = new ResizeObserver(resize)
    observer.observe(viewport)
    resize()
    return () => observer.disconnect()
  }, [ready, fit, guides, guideAnchor, guidesVisible])

  useEffect(() => {
    if (!ready || !guidesVisible) return
    const { Canvas } = editor.current
    const host = shell.current.parentElement
    const measure = () => {
      const frame = Canvas.getFrameEl()
      if (!frame) return
      const bounds = frame.getBoundingClientRect()
      const area = host.getBoundingClientRect()
      setGuideBounds({
        left: bounds.left - area.left,
        top: bounds.top - area.top,
        width: bounds.width,
        height: bounds.height,
      })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(host)
    editor.current.on('canvas:update canvas:frame:load:body', measure)
    const instance = editor.current
    measure()
    return () => {
      observer.disconnect()
      instance.off('canvas:update canvas:frame:load:body', measure)
    }
  }, [ready, guidesVisible])

  function changeZoom(amount) {
    const percent = Math.max(10, Math.min(150, zoom + amount))
    setFit(false)
    editor.current.Canvas.fitViewport({ zoom: percent })
    setZoom(percent)
  }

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
  function insertImage(image) {
    insert(
      `<figure><img src="${assetPath + image.id}" alt="${encode(image.alt)}"><figcaption>${encode(image.name)}</figcaption></figure>`,
    )
  }

  function blockTile(key, label, Icon, html) {
    return (
      <button
        key={key}
        type="button"
        disabled={!ready || saving}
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
        <Icon size={18} aria-hidden="true" />
        {label}
      </button>
    )
  }

  return (
    <div className="visual-builder">
      <header className="builder-toolbar">
        <div className="builder-heading">
          <button className="builder-icon" onClick={cancel} disabled={saving}
            aria-label="Back to book layout" title="Back to book layout">
            <ArrowLeft size={19} />
          </button>
          <div>
            <h1>Visual Layout Builder</h1>
            <p>{artboardLabel} · {Number(width.toFixed(1))} × {Number(height.toFixed(1))} mm</p>
          </div>
        </div>
        <div className="builder-tools">
          <button className="builder-icon" aria-label="Undo" title="Undo"
            disabled={!ready || saving || !history.undo}
            onClick={() => editor.current.UndoManager.undo()}>
            <Undo2 size={18} />
          </button>
          <button className="builder-icon" aria-label="Redo" title="Redo"
            disabled={!ready || saving || !history.redo}
            onClick={() => editor.current.UndoManager.redo()}>
            <Redo2 size={18} />
          </button>
          <button className="builder-icon" aria-label="Remove selected" title="Remove selected"
            disabled={!ready || saving || !selection}
            onClick={() => editor.current.getSelected()?.remove()}>
            <Trash2 size={17} />
          </button>
        </div>
        <div className="builder-save">
          {ready && <span role="status">{history.dirty ? 'Unsaved changes' : 'No unsaved changes'}</span>}
          <button className="button primary" disabled={!ready || saving} onClick={save}>
            <Check size={16} aria-hidden="true" />
            {saving ? 'Saving…' : 'Save artboard'}
          </button>
        </div>
      </header>
      {error && <p className="notice" role="alert">{error}</p>}
      <div className="builder-grid" aria-busy={!ready}>
        <aside className="builder-sidebar builder-library" aria-label="Artboard library">
          <div className="builder-library-nav" aria-label="Library views" role="group">
            {libraries.map(([label, Icon]) => (
              <button key={label} type="button" aria-pressed={library === label}
                onClick={() => setLibrary(label)}>
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
          <div className="builder-library-panel" hidden={library !== 'Blocks'}>
            <h2>Elements</h2>
            <p>Click to insert or drag onto the page.</p>
            <div className="builder-blocks">{blocks.map((block) => blockTile(...block))}</div>
            <h2>Starter layouts</h2>
            <div className="builder-blocks builder-starters">
              {starterLayouts.map(([label, Icon, html]) => blockTile(label, label, Icon, html))}
            </div>
          </div>
          <div className="builder-library-panel" hidden={library !== 'Layers'}>
            <h2>Layer order</h2>
            <div ref={layers} />
          </div>
          <div className="builder-library-panel" hidden={library !== 'Images'}>
            <h2>Book images</h2>
            {book.assets.length ? (
              <div className="builder-images">
                {book.assets.map((image) => (
                  <button key={image.id} type="button" disabled={!ready || saving}
                    onClick={() => insertImage(image)} title={image.name}>
                    <img src={assetPath + image.id} alt="" loading="lazy" />
                    <span>{image.name}</span>
                  </button>
                ))}
              </div>
            ) : <p>Upload images under Design → Assets to use them here.</p>}
          </div>
        </aside>
        <div className="builder-workspace">
          <div className="builder-artboard">
            <div className="builder-canvas" ref={shell} />
            {guidesVisible && guideBounds && (
              <PrintGuideOverlay guides={guides} anchor={guideAnchor} style={guideBounds} />
            )}
          </div>
          <footer className="builder-canvas-controls" aria-label="Canvas zoom">
            <button className="builder-icon" title="Zoom out" aria-label="Zoom out"
              disabled={!ready || zoom <= 10} onClick={() => changeZoom(-10)}>
              <Minus size={16} />
            </button>
            <output aria-label="Zoom level">{zoom}%</output>
            <button className="builder-icon" title="Zoom in" aria-label="Zoom in"
              disabled={!ready || zoom >= 150} onClick={() => changeZoom(10)}>
              <Plus size={16} />
            </button>
            <PrintGuideToggle visible={guidesVisible} onToggle={onToggleGuides} />
            <button className="builder-fit" aria-pressed={fit} disabled={!ready}
              onClick={() => setFit(true)}>
              <Maximize size={14} aria-hidden="true" /> Fit page
            </button>
          </footer>
        </div>
        <aside className="builder-sidebar builder-inspector" aria-label="Element inspector">
          <h2><SlidersHorizontal size={16} aria-hidden="true" /> Inspector</h2>
          <p className="builder-selection">{selection || 'Select an element on the page or in Layers to edit its styles.'}</p>
          <div ref={styles} hidden={!selection} />
          {guidesVisible && <PrintGuideLegend guides={guides} />}
        </aside>
      </div>
    </div>
  )
}
