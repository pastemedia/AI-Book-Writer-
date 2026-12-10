import ArtboardBlockControls from './ArtboardBlockControls.jsx'
import ArtboardArrange from './ArtboardArrange.jsx'
import PhotoFrameControls, { findPhotoFrame, photoFrameClass } from './PhotoFrameControls.jsx'
import { containsLockedLayer, lockedAncestor, syncLayerLocks } from './artboard-arrange.js'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, Check, Code2, Copy, Eye, EyeOff, FileText, Heading,
  Image, Layers, LayoutPanelTop, List, Maximize, Minus, Plus, Scan,
  Redo2, SlidersHorizontal, Trash2, Undo2,
} from 'lucide-react'
import grapesjs from 'grapesjs'
import { artboardBlocks, filterArtboardBlocks } from './artboard-blocks.js'
import 'grapesjs/dist/css/grapes.min.css'
import mayek from '@fontsource/noto-sans-meetei-mayek/files/noto-sans-meetei-mayek-meetei-mayek-400-normal.woff2?url'
import bengali from '@fontsource/noto-sans-bengali/files/noto-sans-bengali-bengali-400-normal.woff2?url'
import { PrintGuideLegend, PrintGuideOverlay, PrintGuideToggle } from './PrintGuides.jsx'
import { starterLayouts } from './starter-layouts.js'
import { visualLayoutStyle } from '../shared/visual-layout.js'

const Source = lazy(() => import('./ArtboardSource.jsx'))

const runningBlocks = [
  ['bookTitle', 'Book title', Heading],
  ['sectionTitle', 'Section title', FileText],
  ['pageNumber', 'Page number', List],
].map(([id, label, icon]) => [id, label, icon, `<p data-running="${id}">${label}</p>`])

const libraries = [
  ['Blocks', LayoutPanelTop],
  ['Layouts', FileText],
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
  panel,
  master,
  reusableLayouts,
  layoutLimitReached,
  guides,
  guideAnchor,
  guidesVisible,
  onToggleGuides,
  onSave,
  approval = false,
  onClose,
  onDirtyChange,
}) {
  const shell = useRef(null)
  const layers = useRef(null)
  const styles = useRef(null)
  const traits = useRef(null)
  const editor = useRef(null)
  const blockDrag = useRef(null)
  const dragged = useRef(false)
  const [ready, setReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [library, setLibrary] = useState('Blocks')
  const [search, setSearch] = useState('')
  const [blockCategory, setBlockCategory] = useState('')
  const [previewing, setPreviewing] = useState(false)
  const [outlines, setOutlines] = useState(false)
  const [source, setSource] = useState(null)
  const [dropHint, setDropHint] = useState(null)
  const [templateImage, setTemplateImage] = useState('')
  const [layoutName, setLayoutName] = useState('')
  const [selection, setSelection] = useState('')
  const [, updateSelection] = useState(0)
  const [imageSelected, setImageSelected] = useState(false)
  const [freePlacement, setFreePlacement] = useState(false)
  const [history, setHistory] = useState(initialHistory)
  useEffect(() => { onDirtyChange?.(history.dirty) }, [history.dirty, onDirtyChange])
  const [zoom, setZoom] = useState(100)
  const [fit, setFit] = useState(true)
  const [guideBounds, setGuideBounds] = useState(null)
  const blockGroups = master ? [...artboardBlocks, { label: 'Running content', blocks: runningBlocks }]
    : artboardBlocks
  const visibleGroups = filterArtboardBlocks(blockGroups, blockCategory, search)
  const assetPath = '/api/books/' + book.id + '/assets/'
  const chosenImage = book.assets.find((item) => item.id === templateImage)
  const templates = starterLayouts(panel, chosenImage && imageMarkup(chosenImage, 'layout-starter-image'))
  const usesPhoto = templates.some(({ id }) => ['editorial', 'recipe', 'photo'].includes(id))
  useEffect(() => {
    const fontStyle = `@font-face{font-family:'Noto Sans Meetei Mayek';src:url('${new URL(mayek, location.origin).href}') format('woff2');unicode-range:U+AAE0-AAFF,U+ABC0-ABFF}
    @font-face{font-family:'Noto Sans Bengali';src:url('${new URL(bengali, location.origin).href}') format('woff2');unicode-range:U+0980-09FF,U+1CD0-1CFF}`
    const style =
      fontStyle +
      visualLayoutStyle(
        book.design.font,
        book.design.size,
        book.design.leading,
        book.design.designSystem,
      ) +
      'body{margin:0;min-height:100vh;background:var(--book-paper,white)}' +
      '[data-cropping="true"],[data-cropping="true"] img{cursor:grab;touch-action:none}' +
      '[data-cropping="true"] img:active{cursor:grabbing}'
    const instance = grapesjs.init({
      container: shell.current,
      height: '100%',
      width: '100%',
      storageManager: false,
      noticeOnUnload: false,
      panels: { defaults: [] },
      blockManager: {
        custom: true,
        blocks: blockGroups.flatMap(({ label: category, blocks }) =>
          blocks.map(([id, label, , content]) => ({ id, label, category, content, select: true }))),
      },
      richTextEditor: { actions: ['bold', 'italic', 'underline', 'strikethrough'] },
      layerManager: { appendTo: layers.current },
      traitManager: { appendTo: traits.current },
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
            buildProps: ['width', 'height', 'max-width', 'padding', 'margin'],
          },
          {
            name: 'Layout',
            open: false,
            buildProps: ['display', 'flex-direction', 'justify-content', 'align-items', 'gap'],
          },
          {
            name: 'Position',
            open: false,
            buildProps: ['position', 'left', 'top', 'z-index'],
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
    // Import through the component parser so GrapesJS remaps duplicate IDs and
    // copies their styles without changing the rules for the original elements.
    instance.Commands.add('tlb-clone', (editor) => {
      const selected = editor.getSelected()
      const parent = selected?.parent()
      if (!parent || !selected.get('copyable') || lockedAncestor(selected)) return
      const [copy] = parent.append(selected.toHTML(), { at: selected.index() + 1 })
      if (copy) editor.select(copy)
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
      updateSelection((previous) => previous + 1)
      setImageSelected(Boolean(selected?.is('image')))
    }
    instance.on('update undo redo', syncHistory)
    const syncLocks = () => {
      const wrapper = instance.getWrapper()
      if (wrapper) syncLayerLocks(wrapper)
    }
    instance.on('undo redo', syncLocks)
    instance.on('component:add', (component) => {
      if (lockedAncestor(component) || containsLockedLayer(component)) syncLocks()
    })
    instance.on('component:selected component:deselected', syncSelection)
    instance.on('load', () => {
      protect()
      // Rehydrate the saved project from canonical, sanitized artboard markup.
      if (current?.project?.pages?.length) {
        instance.loadProjectData({
          assets: book.assets.map(({ id, name }) => ({ src: assetPath + id, name })),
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
      syncLocks()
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
  function dropTarget(position, image) {
    const instance = editor.current
    const frame = instance.Canvas.getFrameEl()
    const bounds = frame.getBoundingClientRect()
    if (position.x < bounds.left || position.x > bounds.right
      || position.y < bounds.top || position.y > bounds.bottom) return null
    const x = ((position.x - bounds.left) * frame.clientWidth) / bounds.width
    const y = ((position.y - bounds.top) * frame.clientHeight) / bounds.height
    const wrapper = instance.getWrapper()
    const hit = instance.Canvas.getDocument()?.elementFromPoint(x, y)
    const photo = image && wrapper.find('.' + photoFrameClass).find((item) =>
      item.getEl()?.contains(hit) && !lockedAncestor(item))
    if (photo) {
      const rect = photo.getEl().getBoundingClientRect()
      return { frame, bounds, x: rect.x, y: rect.y, width: rect.width, height: rect.height, photo }
    }
    if (freePlacement) return { frame, bounds, x, y, parent: wrapper }
    const column = wrapper.find('.layout-column').find((item) => item.getEl()?.contains(hit) && !lockedAncestor(item))
    const parent = column || wrapper
    const children = parent.components().models
    const next = children.findIndex((child) => {
      const rect = child.getEl()?.getBoundingClientRect()
      return rect && y < (rect.top + rect.bottom) / 2
    })
    const at = next < 0 ? children.length : next
    const before = children[at]?.getEl()?.getBoundingClientRect()
    const after = children[at - 1]?.getEl()?.getBoundingClientRect()
    const area = parent.getEl().getBoundingClientRect()
    return { frame, bounds, x: area.left, y: before?.top ?? after?.bottom ?? area.top,
      width: area.width, parent, at }
  }

  function insert(html, position) {
    const instance = editor.current
    if (!instance) return
    let items
    if (position) {
      const target = dropTarget(position)
      if (!target) return
      items = target.parent.append(html, { at: target.at })
      if (freePlacement) for (const item of items) item.addStyle({
        position: 'absolute',
        left: `${(100 * target.x / target.frame.clientWidth).toFixed(2)}%`,
        top: `${(100 * target.y / target.frame.clientHeight).toFixed(2)}%`,
      })
    } else {
      items = instance.addComponents(html)
    }
    if (items?.length) instance.select(items[0])
  }

  function showDropHint(event, image) {
    const origin = blockDrag.current
    if (!origin || Math.hypot(event.clientX - origin.x, event.clientY - origin.y) < 6) return
    const target = dropTarget({ x: event.clientX, y: event.clientY }, image)
    if (!target) return setDropHint(null)
    const artboard = shell.current.parentElement.getBoundingClientRect()
    const { bounds, frame } = target
    const scaleX = bounds.width / frame.clientWidth
    const scaleY = bounds.height / frame.clientHeight
    setDropHint({
      left: bounds.left - artboard.left + target.x * scaleX,
      top: bounds.top - artboard.top + target.y * scaleY,
      width: freePlacement && !target.photo ? 12 : target.width * scaleX,
      ...(target.photo && { height: target.height * scaleY }),
    })
  }

  function beginBlock(event) {
    if (event.button !== 0) return
    dragged.current = false
    blockDrag.current = { x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function endBlock(event, html, image) {
    const origin = blockDrag.current
    blockDrag.current = null
    setDropHint(null)
    if (
      !origin ||
      Math.hypot(event.clientX - origin.x, event.clientY - origin.y) < 6
    )
      return
    dragged.current = true
    const position = { x: event.clientX, y: event.clientY }
    const target = image && dropTarget(position, image)
    if (target?.photo) insertPhoto(target.photo, image)
    else insert(html, position)
  }

  function insertPhoto(frame, image) {
    if (lockedAncestor(frame)) return
    const src = assetPath + image.id
    const previous = frame.find('img')[0]
    if (previous) {
      previous.set('src', src)
      previous.addAttributes({ alt: image.alt })
    } else {
      frame.components(`<img src="${src}" alt="${encode(image.alt)}">`)
    }
    editor.current.select(frame)
  }

  function chooseImage(image) {
    const frame = findPhotoFrame(editor.current.getSelected())
    if (frame) {
      if (!lockedAncestor(frame)) insertPhoto(frame, image)
    } else insert(imageMarkup(image))
  }

  function artboardSource() {
    return {
      html: editor.current.getHtml().replace(assetPattern, '/asset/'),
      css: editor.current.getCss({ avoidProtected: true }) || '',
    }
  }

  function loadSource(value) {
    const instance = editor.current
    instance.select()
    instance.setComponents(value.html.replaceAll('src="/asset/', 'src="' + assetPath))
    instance.setStyle(value.css)
    syncLayerLocks(instance.getWrapper())
    setSource(null)
    setError('')
  }

  function togglePreview() {
    const next = !previewing
    const instance = editor.current
    if (next) instance.runCommand('core:preview')
    else instance.stopCommand('core:preview')
    setPreviewing(next)
  }

  async function save(name = '') {
    if (!editor.current || saving) return
    setSaving(true)
    setError('')
    try {
      await onSave(artboardSource(), name)
    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }
  function imageMarkup(image, className = '') {
    return `<figure${className ? ` class="${className}"` : ''}><img src="${assetPath + image.id}" alt="${encode(image.alt)}"><figcaption>${encode(image.name)}</figcaption></figure>`
  }

  function insertSaved(builder) {
    const instance = editor.current
    if (instance.getWrapper().components().length) {
      setError('Open an empty artboard to insert a saved layout.')
      return
    }
    setError('')
    instance.setStyle(builder.css || '')
    insert(builder.html.replaceAll('src="/asset/', 'src="' + assetPath))
  }

  function blockTile(key, label, Icon, fallback, metadata) {
    const block = editor.current?.BlockManager.get(key)
    const html = block?.get('content') || fallback
    return (
      <button
        key={key}
        type="button"
        disabled={!ready || saving || previewing}
        onPointerDown={beginBlock}
        onPointerMove={(event) => showDropHint(event)}
        onPointerUp={(event) => endBlock(event, html)}
        onPointerCancel={() => {
          blockDrag.current = null
          dragged.current = false
          setDropHint(null)
        }}
        onClick={(event) => {
          if (!dragged.current || event.detail === 0) insert(html)
          dragged.current = false
        }}
      >
        <span className="builder-block-preview" aria-hidden="true" data-layout-preview={metadata?.preview}>
          {metadata?.preview ? <><i /><i /><i /></> : <Icon size={20} />}
        </span>
        <span>{label}</span>
      </button>
    )
  }

  const instance = ready ? editor.current : null
  const selected = instance?.getSelected()
  const selectedLayers = instance?.getSelectedAll() || []
  const locked = selected && lockedAncestor(selected)
  const photoFrame = selectedLayers.length === 1 ? findPhotoFrame(selected) : null
  const trail = []
  for (let component = selected; component && !component.is('wrapper'); component = component.parent())
    trail.unshift(component)
  const layouts = instance?.getWrapper().find('[data-layout]') || []
  const focusedLayout = layouts.find((item) =>
    selected && (item === selected || item.getEl()?.contains(selected.getEl()))) || layouts[0]

  return (
    <div className={`visual-builder${previewing ? ' builder-previewing' : ''}`}>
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
            disabled={!ready || saving || previewing || !history.undo}
            onClick={() => editor.current.UndoManager.undo()}>
            <Undo2 size={18} />
          </button>
          <button className="builder-icon" aria-label="Redo" title="Redo"
            disabled={!ready || saving || previewing || !history.redo}
            onClick={() => editor.current.UndoManager.redo()}>
            <Redo2 size={18} />
          </button>
          <button className="builder-icon" aria-label="Duplicate selected" title="Duplicate selected"
            disabled={!ready || saving || previewing || !selection || Boolean(locked)}
            onClick={() => editor.current.runCommand('tlb-clone')}>
            <Copy size={17} />
          </button>
          <button className="builder-icon" aria-label="Remove selected" title="Remove selected"
            disabled={!ready || saving || previewing || !selection || Boolean(locked)}
            onClick={() => editor.current.getSelectedAll()
              .filter((component) => !lockedAncestor(component)).forEach((component) => component.remove())}>
            <Trash2 size={17} />
          </button>
        </div>
        <div className="builder-view-tools" role="group" aria-label="Canvas tools">
          <button type="button" className="builder-fit" aria-pressed={outlines} disabled={!ready || previewing}
            onClick={() => {
              const next = !outlines
              if (next) editor.current.runCommand('core:component-outline')
              else editor.current.stopCommand('core:component-outline')
              setOutlines(next)
            }}>
            <Scan size={16} aria-hidden="true" /> Outlines
          </button>
          <button type="button" className="builder-fit" aria-pressed={previewing} disabled={!ready || saving}
            onClick={togglePreview}>
            {previewing ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
            {previewing ? 'Back to editing' : 'Preview artboard'}
          </button>
          <button type="button" className="builder-fit" disabled={!ready || saving || previewing}
            onClick={() => setSource(artboardSource())}>
            <Code2 size={16} aria-hidden="true" /> Source
          </button>
        </div>
        <div className="builder-save">
          {ready && <span role="status">{history.dirty ? 'Unsaved changes' : 'No unsaved changes'}</span>}
          <button className="button primary" disabled={!ready || saving} onClick={() => save()}>
            <Check size={16} aria-hidden="true" />
            {saving ? 'Saving…' : approval ? 'Apply edited design' : 'Save artboard'}
          </button>
        </div>
      </header>
      {error && <p className="notice" role="alert">{error}</p>}
      {!previewing && trail.length > 0 && (
        <nav className="builder-component-path" aria-label="Selected element path">
          {trail.map((component) => <button type="button" key={component.cid}
            aria-current={component === selected ? 'true' : undefined}
            onClick={() => editor.current.select(component)}>{component.getName()}</button>)}
        </nav>
      )}
      {source && <Suspense fallback={<p role="status">Loading source editor…</p>}>
        <Source bookId={book.id} source={source} onLoad={loadSource} onClose={() => setSource(null)} />
      </Suspense>}
      <div className="builder-grid" aria-busy={!ready}>
        <aside className="builder-sidebar builder-library" aria-label="Artboard library" hidden={previewing}>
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
            <p className="builder-block-help">Click or drag to add a block. Double-click text to edit it.</p>
            <div className="builder-block-filters">
              <label className="field builder-block-search">
                <span>Find a block</span>
                <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
              </label>
              <label className="field builder-block-category">
                <span>Block category</span>
                <select value={blockCategory} onChange={(event) => setBlockCategory(event.target.value)}>
                  <option value="">All categories</option>
                  {blockGroups.map(({ label }) => <option key={label}>{label}</option>)}
                </select>
              </label>
            </div>
            {!visibleGroups.length && <p>No blocks match your filters.</p>}
            {visibleGroups.map(({ label, blocks }) => (
              <section key={label} className="builder-block-group">
                <h3>{label}</h3>
                <div className="builder-blocks">{blocks.map((block) => blockTile(...block))}</div>
              </section>
            ))}
          </div>
          <div className="builder-library-panel" hidden={library !== 'Layouts'}>
            <h2>Starter layouts</h2>
            <p>Add an editable layout to the current artboard.</p>
            {usesPhoto && book.assets.length > 0 && (
              <label className="field builder-layout-field">
                <span>Photo for starter layout</span>
                <select value={templateImage} onChange={(event) => setTemplateImage(event.target.value)}>
                  <option value="">Use an image placeholder</option>
                  {book.assets.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
            )}
            <div className="builder-template-gallery">
              {templates.map(({ id, label, html }) => (
                <button key={id} type="button" disabled={!ready || saving}
                  onClick={() => { setError(''); insert(html) }}>
                  <span className={`builder-template-thumb thumb-${id}`} aria-hidden="true">
                    <i /><i /><i /><i />
                  </span>
                  {label}
                </button>
              ))}
            </div>
            {!approval && <><h2>Saved layouts</h2>
            {reusableLayouts.length > 0 && (
              <ul className="builder-saved-layouts">
                {reusableLayouts.map(({ id, name, builder }) => (
                  <li key={id}>
                    <button className="button" type="button" disabled={!ready || saving}
                      onClick={() => insertSaved(builder)}>{name}</button>
                  </li>
                ))}
              </ul>
            )}
            {layoutLimitReached ? <p>This book has reached the 50-layout limit.</p> : (
              <form className="builder-layout-field" onSubmit={(event) => {
                event.preventDefault()
                if (layoutName.trim()) save(layoutName.trim())
              }}>
                <label className="field">
                  <span>Layout name</span>
                  <input value={layoutName} maxLength={80}
                    onChange={(event) => setLayoutName(event.target.value)} />
                </label>
                <button className="button" disabled={!ready || saving || !layoutName.trim()}>
                  Save artboard as layout
                </button>
              </form>
            )}</>}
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
                    onPointerDown={beginBlock}
                    onPointerMove={(event) => showDropHint(event, image)}
                    onPointerUp={(event) => endBlock(event, imageMarkup(image), image)}
                    onPointerCancel={() => { blockDrag.current = null; dragged.current = false; setDropHint(null) }}
                    onClick={(event) => {
                      if (!dragged.current || event.detail === 0) chooseImage(image)
                      dragged.current = false
                    }} title={image.name}>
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
            {dropHint && <div className={`builder-drop-hint${dropHint.height ? ' photo' : freePlacement ? ' free' : ''}`}
              style={dropHint} aria-hidden="true" />}
            {guidesVisible && !previewing && guideBounds && (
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
            <button type="button" className="builder-fit" aria-pressed={freePlacement} disabled={!ready || saving || previewing}
              onClick={() => {
                const next = !freePlacement
                editor.current.setDragMode(next ? 'absolute' : '')
                setFreePlacement(next)
              }}>Free placement</button>
            {!previewing && <PrintGuideToggle visible={guidesVisible} onToggle={onToggleGuides} />}
            <button className="builder-fit" aria-pressed={fit} disabled={!ready}
              onClick={() => setFit(true)}>
              <Maximize size={14} aria-hidden="true" /> Fit page
            </button>
          </footer>
        </div>
        <aside className="builder-sidebar builder-inspector" aria-label="Element inspector" hidden={previewing}>
          <h2><SlidersHorizontal size={16} aria-hidden="true" /> Inspector</h2>
          <p className="builder-selection">{selectedLayers.length > 1 ? selectedLayers.length + ' layers selected'
            : selection || 'Select an element. Ctrl/⌘-click to select multiple layers.'}</p>
          {instance && <ArtboardArrange editor={instance} selected={selectedLayers} disabled={saving}
            onChange={() => updateSelection((previous) => previous + 1)} />}
          {instance && selectedLayers.length === 1 && (
            <ArtboardBlockControls editor={instance} selected={selected} disabled={saving} />
          )}
          {photoFrame && <PhotoFrameControls key={photoFrame.getId()} frame={photoFrame}
            assets={book.assets} insertPhoto={insertPhoto} disabled={saving || Boolean(locked)} />}
          {imageSelected && !photoFrame && !locked && book.assets.length > 0 && (
            <label className="field">
              <span>Replace selected image</span>
              <select value="" disabled={saving} onChange={(event) => {
                const image = book.assets.find(({ id }) => id === event.target.value)
                const component = editor.current.getSelected()
                if (image && component?.is('image')) {
                  component.set('src', assetPath + image.id)
                  component.addAttributes({ alt: image.alt })
                }
              }}>
                <option value="">Choose a book image</option>
                {book.assets.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
          )}
          {focusedLayout && !locked && <FocusedLayoutControls key={focusedLayout.getId()} component={focusedLayout} />}
          <div ref={styles} hidden={!selection || Boolean(locked) || selectedLayers.length > 1} />
          <details className="builder-traits" hidden={!selection || Boolean(locked) || selectedLayers.length > 1}>
            <summary>Element attributes</summary>
            <div ref={traits} />
          </details>
          {guidesVisible && <PrintGuideLegend guides={guides} />}
        </aside>
      </div>
    </div>
  )
}

function FocusedLayoutControls({ component }) {
  const [, setControlRevision] = useState(0)
  function style(target, properties) {
    target.addStyle(properties)
    setControlRevision((previous) => previous + 1)
  }
  const type = component.getAttributes()['data-layout']
  if (type !== 'editorial' && type !== 'recipe') return null
  const fields = type === 'editorial'
    ? [['title', 'Cover title'], ['subtitle', 'Cover subtitle'], ['author', 'Author name']]
    : [['title', 'Recipe title'], ['timing', 'Yield and timing']]
  const image = component.find('img')[0]
  const columns = component.find('.layout-column')
  const accent = component.getStyle()['background-color']
  return (
    <details className="builder-traits" open>
      <summary>Layout controls</summary>
      {fields.map(([key, label]) => {
        const field = component.find(`[data-layout-field="${key}"]`)[0]
        return field && <label key={key} className="field">
          <span>{label}</span>
          <input value={field.getEl()?.textContent || ''} maxLength={300}
            onChange={(event) => field.components(encode(event.target.value))} />
        </label>
      })}
      {type === 'editorial' && <label className="field"><span>Cover accent</span>
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(accent) ? accent
          : '#263d34'} onChange={(event) => style(component, { 'background-color': event.target.value })} />
      </label>}
      {image && <>
        <label className="field"><span>Photo crop</span>
          <select value={image.getStyle()['object-position'] || 'center'}
            onChange={(event) => style(image, { 'object-position': event.target.value })}>
            <option>center</option><option>top</option><option>bottom</option>
          </select>
        </label>
        {type === 'recipe' && <label className="field"><span>Photo height (em)</span>
          <input type="range" min="4" max="18" step="1" value={parseFloat(image.getStyle().height) || 10}
            onChange={(event) => style(image, { height: event.target.value + 'em' })} />
        </label>}
      </>}
      {type === 'recipe' && columns.length === 2 && <label className="field"><span>Ingredients column share</span>
        <input type="range" min="30" max="70" step="5"
          value={parseFloat(columns[0].getStyle()['flex-grow']) || 50}
          onChange={(event) => {
            const share = Number(event.target.value)
            columns[0].addStyle({ 'flex-grow': String(share) })
            style(columns[1], { 'flex-grow': String(100 - share) })
          }} />
      </label>}
    </details>
  )
}
