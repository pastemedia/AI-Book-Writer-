import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { defaultDesignSystem, designBrief, designFonts, designTokens, normalizeDesignSystem } from '../shared/design-system.js'
import { masterScopes } from '../shared/master-pages.js'
import { printGuides } from './print-guides.js'

const Builder = lazy(() => import('./VisualLayoutBuilder.jsx'))

function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function BookDesignSystem({ value, onChange }) {
  const [error, setError] = useState('')
  const kit = value || defaultDesignSystem
  const set = (key, next) => onChange({ ...kit, [key]: next })
  async function importSystem(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      if (file.size > 32000) throw new Error('Choose a design-system JSON file under 32 KB.')
      const data = JSON.parse(await file.text())
      if (data?.format !== 'abw-design-system-v1' || !data.system || typeof data.system !== 'object')
        throw new Error('Choose a design system exported from AI Book Writer.')
      onChange(normalizeDesignSystem(data.system))
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }
  return (
    <details className="chapter-theme book-design-system">
      <summary>Book design system</summary>
      <p>Use shared typography, colors, and artwork direction across this book. Save design to publish these settings to the builder, proofs, and MCP.</p>
      <label className="chapter-theme-rule">
        <input type="checkbox" checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked ? { ...defaultDesignSystem } : null)} />
        Apply design system
      </label>
      {value && <>
        <div className="design-system-sample" style={{
          color: kit.ink, backgroundColor: kit.paper, borderColor: kit.accent,
          fontFamily: kit.bodyFont, padding: kit.spacing + 'em',
        }}>
          <strong style={{ fontFamily: kit.headingFont }}>Chapter title</strong>
          <p>A sample of the book’s typography and paper color.</p>
        </div>
        <label className="field"><span>System name</span>
          <input maxLength={80} value={kit.name} onChange={(event) => set('name', event.target.value)} />
        </label>
        <div className="form-grid">
          {[['bodyFont', 'Body font'], ['headingFont', 'Heading font']].map(([key, label]) => (
            <label className="field" key={key}><span>{label}</span>
              <select value={kit[key]} onChange={(event) => set(key, event.target.value)}>
                {designFonts.map((font) => <option key={font}>{font}</option>)}
              </select>
            </label>
          ))}
          {[['ink', 'Ink'], ['paper', 'Paper'], ['accent', 'Accent']].map(([key, label]) => (
            <label className="field" key={key}><span>{label}</span>
              <input type="color" value={kit[key]} onChange={(event) => set(key, event.target.value)} />
            </label>
          ))}
          <label className="field"><span>Spacing scale</span>
            <input type="number" min=".75" max="1.5" step=".05" value={kit.spacing}
              onChange={(event) => set('spacing', event.target.value)} />
          </label>
        </div>
        <label className="field"><span>Artwork direction</span>
          <textarea maxLength={4000} rows={3} value={kit.artwork}
            onChange={(event) => set('artwork', event.target.value)} />
        </label>
        <div className="actions">
          <button type="button" className="button" onClick={() => download(
            'book-design-system.json', JSON.stringify({ format: 'abw-design-system-v1', system: normalizeDesignSystem(kit) }, null, 2), 'application/json',
          )}>Export design system</button>
          <button type="button" className="button" onClick={() => download('DESIGN.md', designBrief(kit), 'text/markdown')}>Export DESIGN.md</button>
          <button type="button" className="button" onClick={() => download('tokens.css', designTokens(kit), 'text/css')}>Export tokens.css</button>
        </div>
      </>}
      <label className="field"><span>Import design system</span>
        <input type="file" accept=".json,application/json" onChange={importSystem} />
      </label>
      {error && <p role="alert">{error}</p>}
    </details>
  )
}

const workflows = [
  ['Design a front cover', 'book-cover-design', 'Design an editable front cover.'],
  ['Design a chapter opener', 'design-book-layouts', 'Design an editable chapter opener.'],
  ['Style a textbook page', 'write-nep-aligned-textbooks', 'Design an editable textbook lesson page.'],
  ['Design a recipe page', 'cookbook-studio', 'Design an editable recipe page.'],
]

export function DesignLauncher({ book, pageNumber }) {
  const [workflow, setWorkflow] = useState(0)
  const [page, setPage] = useState(pageNumber)
  const [direction, setDirection] = useState('')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const [, skill, task] = workflows[workflow]
  const target = workflow === 0 ? { kind: 'cover', panel: 'front' }
    : { kind: 'page', number: Math.max(1, Math.min(2000, Math.trunc(Number(page)) || 1)) }
  const prompt = [
    task, `Book: ${book.meta.title} (ID ${book.id}).`,
    `In AI Book Writer MCP, load ${skill} with get_skill, then read get_book_context and get_visual_artboard for target ${JSON.stringify(target)}.`,
    'Use the saved design system and existing book assets where appropriate. Keep text and images editable.',
    ...(direction.trim() ? ['Art direction: ' + direction.trim()] : []),
    'Submit the complete HTML and CSS through propose_visual_artboard using the returned proposalTarget and revision. Leave the saved artboard in place for the author to compare and review.',
  ].join('\n')
  return (
    <div className="design-launcher">
      <p>Copy a prepared brief into your connected MCP assistant. The resulting draft appears in Design Review.</p>
      <label className="field"><span>Workflow</span>
        <select value={workflow} onChange={(event) => { setWorkflow(Number(event.target.value)); setCopied(false) }}>
          {workflows.map(([label], index) => <option key={label} value={index}>{label}</option>)}
        </select>
      </label>
      {workflow !== 0 && <label className="field"><span>Print page</span>
        <input type="number" min="1" max="2000" value={page}
          onChange={(event) => { setPage(event.target.value); setCopied(false) }} />
      </label>}
      <label className="field"><span>Art direction</span>
        <textarea rows={3} maxLength={2000} value={direction}
          onChange={(event) => { setDirection(event.target.value); setCopied(false) }} />
      </label>
      <label className="field"><span>MCP brief</span><textarea readOnly rows={7} value={prompt} /></label>
      <button type="button" className="button primary" onClick={async () => {
        try {
          await navigator.clipboard.writeText(prompt)
          setCopyError(false)
          setCopied(true)
        } catch {
          setCopyError(true)
          setCopied(false)
        }
      }}>Copy MCP brief</button>
      {copied && <p role="status">Brief copied</p>}
      {copyError && <p role="status">Select and copy the MCP brief from the text field.</p>}
    </div>
  )
}

function targetLabel(target, layout) {
  if (target.kind === 'cover') return 'Cover · ' + target.panel
  if (target.kind === 'master') return 'Master · ' + masterScopes[target.scope]
  const index = layout?.pages.findIndex(({ key }) => key === target.pageKey)
  return index >= 0 ? 'Print page ' + (index + 1) : 'Interior page'
}

function ArtboardComparison({ src, label, width, height }) {
  const container = useRef(null)
  const [scale, setScale] = useState(.5)
  const pixelsPerMm = 96 / 25.4
  useEffect(() => {
    const element = container.current
    const observer = new ResizeObserver(() => {
      setScale(Math.min(1, element.clientWidth / (width * pixelsPerMm), 440 / (height * pixelsPerMm)))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [width, height])
  return (
    <section className="design-review-side">
      <h3>{label}</h3>
      <div ref={container} className="design-review-frame" style={{ height: height * pixelsPerMm * scale }}>
        <iframe title={label} src={src} sandbox="" style={{
          width: width + 'mm', height: height + 'mm', transform: `scale(${scale})`,
          left: `calc(50% - ${width * pixelsPerMm * scale / 2}px)`,
        }} />
      </div>
    </section>
  )
}

export function DesignReview({ book, initialId, layout, api, onClose, onApplied }) {
  const endpoint = '/books/' + book.id + '/design-proposals'
  const [proposals, setProposals] = useState(null)
  const [id, setId] = useState(initialId || '')
  const [refreshVersion, setRefreshVersion] = useState(0)
  const [detail, setDetail] = useState(null)
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [showGuides, setShowGuides] = useState(true)
  function reload() {
    setError('')
    api(endpoint).then((items) => {
      setProposals(items)
      if (!id) setId(items.find(({ status }) => status === 'pending')?.id || '')
      setRefreshVersion((previous) => previous + 1)
    }).catch((err) => setError(err.message))
  }
  useEffect(reload, [endpoint])
  useEffect(() => {
    if (!id) return
    let active = true
    setDetail(null)
    api(endpoint + '/' + id).then((value) => { if (active) setDetail(value) })
      .catch((err) => { if (active) setError(err.message) })
    return () => { active = false }
  }, [endpoint, id, refreshVersion])
  async function decide(action, source) {
    if (!detail || busy) return
    setBusy(true)
    setError('')
    try {
      const saved = await api(endpoint + '/' + detail.id + '/review', 'POST', { action, source })
      onApplied(saved, detail.target, action)
    } catch (err) {
      setError(err.message)
      if (editing) throw err
    } finally {
      setBusy(false)
    }
  }
  if (editing && detail) {
    const target = detail.target
    const { widthMm, heightMm } = detail.current
    const cover = target.kind === 'cover'
    const verso = target.kind === 'master' ? target.scope === 'verso'
      : layout?.pages.findIndex(({ key }) => key === target.pageKey) % 2 === 1
    const guides = printGuides(book.design, cover ? widthMm : book.design.width,
      cover ? heightMm : book.design.height, {
        panel: cover ? target.panel : '', bleed: cover ? book.design.wrap?.bleed || 0 : 0, verso,
      })
    return (
      <section className="stage design-stage builder-stage">
        <Suspense fallback={<p role="status">Loading visual layout builder…</p>}>
          <Builder book={book} width={widthMm} height={heightMm} current={detail.source}
            panel={cover ? target.panel : 'page'} master={target.kind === 'master'}
            reusableLayouts={[]} guides={guides}
            guideAnchor={guides.find(({ kind }) => kind === (cover ? 'trim' : 'content'))}
            guidesVisible={showGuides} onToggleGuides={() => setShowGuides(!showGuides)}
            artboardLabel={targetLabel(target, layout)} approval
            onSave={(source) => decide('accept', source)} onClose={() => setEditing(false)} />
        </Suspense>
      </section>
    )
  }
  return (
    <section className="stage design-stage">
      <div className="stage-title">
        <div><h1>Design review</h1><p>Compare the proposed artboard with the saved version before applying it to the book.</p></div>
        <div className="actions">
          <button type="button" className="button" onClick={reload}>Refresh proposals</button>
          <button type="button" className="button" onClick={onClose}>Back to design</button>
        </div>
      </div>
      {error && <p className="notice" role="alert">{error}</p>}
      {!proposals && !error && <p role="status">Loading design proposals…</p>}
      {proposals?.length === 0 && <p>There are no design proposals yet.</p>}
      {proposals?.length > 0 && (
        <label className="field">
          <span>Design proposal</span>
          <select value={id} disabled={busy} onChange={(event) => { setId(event.target.value); setError('') }}>
            <option value="">Choose a proposal</option>
            {[...proposals].reverse().map((item) => (
              <option key={item.id} value={item.id}>{targetLabel(item.target, layout)} · {item.status} · {new Date(item.at).toLocaleString()}</option>
            ))}
          </select>
        </label>
      )}
      {detail && <>
        {detail.note && <p>{detail.note}</p>}
        {detail.stale && detail.status === 'pending' &&
          <p className="notice">The saved artboard changed. Request a new proposal before applying a design.</p>}
        <div className="design-review-pair">
          {['saved', 'proposed'].map((side) => <ArtboardComparison key={side}
            label={side === 'saved' ? 'Saved artboard' : 'Proposed artboard'}
            src={'/api' + endpoint + '/' + id + '/preview/' + side}
            width={detail.current.widthMm} height={detail.current.heightMm} />)}
        </div>
        {detail.status === 'pending' && <div className="actions design-review-actions">
          <button type="button" className="button" disabled={busy} onClick={() => decide('reject')}>Reject design</button>
          <button type="button" className="button" disabled={busy || detail.stale} onClick={() => setEditing(true)}>Edit in GrapesJS</button>
          <button type="button" className="button primary" disabled={busy || detail.stale} onClick={() => decide('accept')}>Apply design</button>
        </div>}
      </>}
    </section>
  )
}
