import ManuscriptStyles from './ManuscriptStyles.jsx'
import { manuscriptStyleCss } from '../shared/manuscript-styles.js'
import { applyParagraphStyle, manuscriptCharacterStyle, manuscriptParagraphStyle } from './manuscript-style-editor.js'
import ThreadPreview from './ThreadPreview.jsx'
import { maxFrameStoryLength, textThreads, threadTargets } from '../shared/text-threads.js'
import { BookDesignSystem, DesignLauncher, DesignReview } from './DesignStudio.jsx'
import { chapterGroup, chapterThemeCss } from '../shared/chapter-theme.js'
import { readDraft, storeDraft, clearDraft } from './offline-drafts.js'
import { PrintGuideLegend, PrintGuideOverlay, PrintGuideToggle } from './PrintGuides.jsx'
import { printGuides, snapToPrintGuide } from './print-guides.js'
import { hasFrontCover } from '../shared/visual-layout.js'
import IndicTyping from './IndicTyping.jsx'
import { bookLanguages } from '../shared/indic-languages.js'
import '@fontsource/noto-sans-meetei-mayek/meetei-mayek-400.css'
import '@fontsource/noto-sans-bengali/bengali-400.css'
import { masterScopes, masterFor, runningText } from '../shared/master-pages.js'
import { bookTemplates, trimSizes } from '../shared/book-templates.js'
import {
  blocks,
  pageLayouts,
  manuscriptBlocks,
  blockStyle,
} from '../shared/design-blocks.js'
import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen,
  BookOpenText,
  Plus,
  Upload,
  PenLine,
  LayoutTemplate,
  PackageCheck,
  ListTree,
  ArrowLeft,
  ArrowRight,
  Check,
  GripVertical,
  Code2,
  History,
  Sparkles,
  PanelLeft,
  ImagePlus,
  Bold,
  Italic,
  List,
  Heading2,
  Download,
  Settings2,
  Maximize2,
  FileText,
  BookMarked,
  X,
} from 'lucide-react'
import { useEditor, EditorContent, Node, Extension } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { TableKit } from '@tiptap/extension-table'
import { diffLines } from 'diff'
import './style.css'

const api = async (path, method = 'GET', body) => {
  const res = await fetch('/api' + path, {
    method,
    headers: body === undefined ? {} : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!res.ok) {
    const error = await res.json().catch(() => ({}))
    if (res.status === 401 && error.error === 'Sign in to AI Book Writer.')
      window.dispatchEvent(new Event('abw-session-expired'))
    throw Object.assign(new Error(error.error || 'Request failed (' + res.status + ').'), { status: res.status })
  }
  return res.json()
}
const tools = [
  ['Plan', ListTree],
  ['Write', PenLine],
  ['Design', LayoutTemplate],
  ['Publish', PackageCheck],
]
const roleNames = {
  front: 'Front matter',
  chapter: 'Chapter',
  back: 'Back matter',
}
const path = (book) => '/books/' + book.id
const assetsInEditor = (html, book) =>
  html.replace(/src="\/asset\//g, 'src="/api' + path(book) + '/assets/')
const assetsInSource = (html) =>
  html.replace(/src="\/api\/books\/[a-f0-9-]+\/assets\//g, 'src="/asset/')
const WrappedImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      wrap: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-wrap'),
        renderHTML: (attrs) =>
          ['left', 'right'].includes(attrs.wrap)
            ? { 'data-wrap': attrs.wrap }
            : {},
      },
    }
  },
})
const ManuscriptFootnote = Node.create({
  name: 'manuscriptFootnote',
  inline: true,
  group: 'inline',
  atom: true,
  addAttributes() {
    return {
      text: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-footnote') || '',
        renderHTML: ({ text }) => ({ 'data-footnote': text }),
      },
    }
  },
  parseHTML: () => [{ tag: 'sup[data-footnote]' }],
  renderHTML: ({ HTMLAttributes }) => ['sup', HTMLAttributes, '⁕'],
})
const semanticNodes = ['figure', 'figcaption'].map((tag) =>
  Node.create({
    name: tag,
    group: 'block',
    content: 'block*',
    defining: true,
    parseHTML: () => [{ tag }],
    renderHTML: ({ HTMLAttributes }) => [tag, HTMLAttributes, 0],
  }),
)
const semanticAttributes = Extension.create({
  name: 'semanticAttributes',
  addGlobalAttributes() {
    return [
      {
        types: [
          'heading',
          'paragraph',
          'image',
          'figure',
          'figcaption',
          'table',
          'bulletList',
          'orderedList',
          'listItem',
          'blockquote',
        ],
        attributes: {
          id: { default: null },
          lang: { default: null },
          dir: { default: null },
        },
      },
    ]
  },
})
const textOnly = (html) =>
  new DOMParser().parseFromString(html, 'text/html').body.textContent
function withoutLinks(html) {
  const body = new DOMParser().parseFromString(html, 'text/html').body
  for (const link of body.querySelectorAll('a[href]'))
    link.removeAttribute('href')
  return body.innerHTML
}
const latest = (chapter) => chapter?.revisions.at(-1)
const date = (raw) =>
  raw
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
        new Date(raw),
      )
    : ''
const iconProps = { size: 16, strokeWidth: 1.7 }

const CodeEditorView = lazy(() => import('./CodeEditor.jsx'))
function CodeEditor(props) {
  return (
    <Suspense fallback={<p role="status">Loading code editor…</p>}>
      <CodeEditorView {...props} />
    </Suspense>
  )
}

function Field({ label, value, onChange, area = false, ...props }) {
  const Component = area ? 'textarea' : 'input'
  return (
    <label className="field">
      <span>{label}</span>
      <Component
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
    </label>
  )
}
function Button({ icon: Icon, children, kind = '', ...props }) {
  return (
    <button className={'button ' + kind} {...props}>
      {Icon && <Icon {...iconProps} />} {children}
    </button>
  )
}
function Modal({ title, close, children, locked = false }) {
  const dialog = useRef(null)
  useEffect(() => {
    const node = dialog.current
    const opener = document.activeElement
    node.showModal()
    return () => {
      node.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])
  return (
    <dialog ref={dialog} className="modal" aria-label={title}
      onKeyDown={(event) => {
        if (event.key !== 'Tab' || event.defaultPrevented) return
        const stops = [...event.currentTarget.querySelectorAll(
          'button, input, select, textarea, a[href], iframe, [tabindex], [contenteditable="true"]',
        )].filter((node) => node.tabIndex >= 0 && !node.matches(':disabled') &&
          node.getClientRects().length && getComputedStyle(node).visibility === 'visible')
        const edge = event.shiftKey ? stops.at(0) : stops.at(-1)
        if (edge && document.activeElement === edge) {
          event.preventDefault()
          const next = event.shiftKey ? stops.at(-1) : stops.at(0)
          next.focus()
        }
      }}
      onCancel={(event) => {
        event.preventDefault()
        if (!locked) close()
      }}
      onMouseDown={(event) => {
        if (locked || event.target !== event.currentTarget) return
        const bounds = event.currentTarget.getBoundingClientRect()
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) close()
      }}>
      <header>
        <h2>{title}</h2>
        <button className="icon" type="button" aria-label="Close" onClick={close} disabled={locked}>
          <X size={19} />
        </button>
      </header>
      {children}
    </dialog>
  )
}

async function sendOmegaFile(path, file, signal) {
  const response = await fetch('/api/omega/' + path, {
    method: 'POST', headers: { 'content-type': 'application/zip' }, body: file, signal,
  })
  const value = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(value.error || 'The Omega package could not be read.')
  return value
}

function OmegaImport({ close, onImported }) {
  const [file, setFile] = useState(null)
  const [summary, setSummary] = useState(null)
  const [includeCover, setIncludeCover] = useState(true)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const inspection = useRef(null)
  useEffect(() => () => inspection.current?.abort(), [])

  async function inspect(event) {
    const selected = event.target.files[0]
    setFile(selected || null)
    setError('')
    setSummary(null)
    setIncludeCover(true)
    if (!selected) return
    if (selected.size > 8 * 1024 * 1024) {
      setError('Choose a ZIP or OBSTUDIO file under 8 MB.')
      return
    }
    const controller = new AbortController()
    inspection.current = controller
    setBusy('inspection')
    try {
      setSummary(await sendOmegaFile('inspect', selected, controller.signal))
    } catch (error) {
      if (error.name !== 'AbortError') setError(error.message)
    } finally {
      if (!controller.signal.aborted) setBusy('')
    }
  }

  async function importBook(event) {
    event.preventDefault()
    if (!file || !summary || busy) return
    setBusy('import')
    setError('')
    try {
      onImported(await sendOmegaFile('import?cover=' + (includeCover ? 'include' : 'omit'), file))
    } catch (error) {
      setError(error.message)
      setBusy('')
    }
  }

  const canImport = summary && summary.readingOrder.some(entry => includeCover || entry.role !== 'cover')
  return (
    <Modal title="Import Omega project" close={close} locked={busy === 'import'}>
      <form onSubmit={importBook}>
        <p>Choose an Omega Book Studio ZIP or OBSTUDIO file with a project.json manifest. The original package stays intact.</p>
        <label className="field">
          <span>Project package</span>
          <input type="file" accept=".zip,.obstudio,application/zip" onChange={inspect} disabled={Boolean(busy)} />
        </label>
        {busy === 'inspection' && <p role="status">Checking files and reading order…</p>}
        {error && <p className="notice" role="alert">{error}</p>}
        {summary && (
          <div className="omega-summary">
            <h3>{summary.title}</h3>
            <p>{summary.author} · {summary.publisher}</p>
            <p>{summary.layoutMode} layout · {summary.pageSize.width} × {summary.pageSize.height} mm</p>
            <h3>Reading order</h3>
            <ol className="omega-order">
              {summary.readingOrder.map(entry => (
                <li key={entry.id}>
                  <strong>{entry.label}</strong>
                  <small>{entry.kind} · {entry.role} · {entry.path}</small>
                </li>
              ))}
            </ol>
            {summary.readingOrder.some(entry => entry.role === 'cover') && (
              <label className="omega-cover-choice">
                <input type="checkbox" checked={includeCover} onChange={e => setIncludeCover(e.target.checked)} disabled={Boolean(busy)} />
                Include the cover in the editable book and interior PDF
              </label>
            )}
            {summary.warnings.length > 0 && (
              <ul className="omega-warnings">{summary.warnings.map(item => <li key={item}>{item}</li>)}</ul>
            )}
          </div>
        )}
        <footer>
          <Button type="button" onClick={close} disabled={busy === 'import'}>Cancel</Button>
          <Button kind="primary" disabled={!canImport || Boolean(busy)}>
            {busy === 'import' ? 'Importing…' : 'Import as a new book'}
          </Button>
        </footer>
      </form>
    </Modal>
  )
}

function App() {
  const [session, setSession] = useState(undefined)
  const [query, setQuery] = useState('')
  const [books, setBooks] = useState([])
  const [book, setBook] = useState(null)
  const [tab, setTab] = useState('Write')
  const [chapter, setChapter] = useState('')
  const [modal, setModal] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [config, setConfig] = useState(null)
  const [sidebar, setSidebar] = useState(true)
  const file = useRef(null)
  const flushWriter = useRef(null)
  const leaveDesign = useRef(null)
  const report = (err) => setError(err.message)
  const notify = (message) => {
    setError('')
    setMessage(message)
  }
  function updateSession(next) {
    setBooks([])
    setBook(null)
    setConfig(null)
    setModal('')
    setQuery('')
    setError('')
    setSession(next)
  }
  useEffect(() => {
    api('/session')
      .then(setSession)
      .catch((error) => {
        setSession({ user: null })
        report(error)
      })
    const expired = () => updateSession({ user: null })
    window.addEventListener('abw-session-expired', expired)
    return () => window.removeEventListener('abw-session-expired', expired)
  }, [])
  useEffect(() => {
    if (!session?.user?.id) return
    let active = true
    api('/books')
      .then((value) => {
        if (active) setBooks(value)
      })
      .catch((error) => {
        if (active) report(error)
      })
    api('/config')
      .then((value) => {
        if (active) setConfig(value)
      })
      .catch((error) => {
        if (active) report(error)
      })
    return () => {
      active = false
    }
  }, [session?.user?.id])
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 3000)
    return () => clearTimeout(timer)
  }, [message])
  async function open(id, initialTab = 'Write') {
    const data = await api('/books/' + id)
    setBook(data)
    setChapter(data.chapters[0]?.id || '')
    setTab(initialTab)
  }
  function update(data, select = false) {
    setBook(data)
    if (select) setChapter(data.chapters.at(-1)?.id || '')
  }
  async function refresh() {
    if (book) update(await api(path(book)))
  }
  async function importBook(event) {
    const input = event.target
    try {
      const source = input.files[0]
      if (!source) return
      const result = await api(
        '/import',
        'POST',
        JSON.parse(await source.text()),
      )
      update(result, true)
      setTab('Plan')
      notify('BookForge project imported')
    } catch (err) {
      report(err)
    } finally {
      input.value = ''
    }
  }
  async function reorder(ids) {
    try {
      update(await api(path(book) + '/order', 'PUT', { ids }))
    } catch (err) {
      report(err)
    }
  }
  async function navigate(action, leavesView = true) {
    if (leavesView && leaveDesign.current && !leaveDesign.current()) return
    if (flushWriter.current && !(await flushWriter.current())) return
    action()
  }
  function library() {
    void navigate(() => {
      if (book) api('/books').then(setBooks).catch(report)
      setBook(null)
    })
  }
  const user = session?.user
  const visibleBooks = books.filter((item) =>
    [item.title, item.author, item.genre].some((value) =>
      value?.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
    ),
  )
  if (session === undefined)
    return (
      <main className="library">
        <p role="status">Loading your workspace…</p>
      </main>
    )
  if (!user)
    return (
      <SignIn
        initialError={error}
        preview={session.preview}
        onSignedIn={updateSession}
      />
    )
  const pending =
    book?.proposals.filter((p) => p.status === 'pending').length || 0
  return (
    <div className="shell">
      <header className="topbar">
        <button className="brand" onClick={library}>
          <span className="brand-mark">
            <BookOpen size={21} strokeWidth={1.7} />
          </span>
          <span>AI Book Writer</span>
        </button>
        <div className="top-actions">
          {book && (
            <Button
              icon={Sparkles}
              onClick={() =>
                navigate(() => {
                  setModal('review')
                  refresh().catch(report)
                }, false)
              }
            >
              AI review{' '}
              {pending > 0 && <span className="count">{pending}</span>}
            </Button>
          )}
          <Button icon={Settings2} onClick={() => setModal('connection')}>
            MCP connection
          </Button>
          <Button onClick={() => navigate(() => setModal('account'), false)}>
            {user.name}
          </Button>
        </div>
      </header>
      {!book ? (
        <main className="library">
          <div className="library-head">
            <div>
              <h1>Your books</h1>
              <p>
                Plan the story, shape the pages, and prepare your next edition.
              </p>
            </div>
            <div className="actions">
              <Button icon={Upload} onClick={() => setModal('word')}>Import Word</Button>
              <Button icon={Upload} onClick={() => setModal('omega')}>
                Import Omega project
              </Button>
              <Button icon={Upload} onClick={() => file.current.click()}>
                Import BookForge
              </Button>
              <Button
                kind="primary"
                icon={Plus}
                onClick={() => setModal('new')}
              >
                New book
              </Button>
            </div>
          </div>
          {books.length > 0 && (
            <label className="field project-search">
              <span>Find a book</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Title, author or genre"
              />
            </label>
          )}
          {visibleBooks.length ? (
            <div className="book-grid">
              {visibleBooks.map((item) => (
                <button
                  key={item.id}
                  className="book-card"
                  onClick={() => open(item.id).catch(report)}
                >
                  <span className="book-art">
                    <BookMarked size={28} strokeWidth={1.2} />
                  </span>
                  <strong>{item.title}</strong>
                  <span>
                    {item.author} · {item.count} sections
                  </span>
                  <small>Edited {date(item.updated)}</small>
                </button>
              ))}
            </div>
          ) : books.length ? (
            <p>No books match your search.</p>
          ) : (
            <section className="welcome">
              <div className="welcome-copy">
                <div className="welcome-icon">
                  <BookOpenText size={25} strokeWidth={1.45} />
                </div>
                <h2>Start your first book</h2>
                <p>
                  Create a new book or import an Omega or BookForge project
                  to keep writing and designing it here.
                </p>
                <Button
                  kind="primary"
                  icon={Plus}
                  onClick={() => setModal('new')}
                >
                  Create a book
                </Button>
              </div>
              <div className="illustration" aria-hidden="true">
                <div className="art-wrap">
                  <div className="art-shadow" />
                  <div className="art-book">
                    <span />
                    <strong>
                      THE
                      <br />
                      MANUSCRIPT
                    </strong>
                    <i />
                    <div className="art-orbit" />
                    <div className="art-orbit second" />
                    <div className="art-orbit third" />
                    <small>AUTHOR STUDIO</small>
                  </div>
                  <div className="art-page">
                    <div />
                    <div />
                    <div />
                    <div />
                    <div />
                    <div />
                  </div>
                </div>
              </div>
            </section>
          )}
          <div className="workflow">
            {[
              [ListTree, 'Plan', 'Outline chapters and keep research close.'],
              [
                PenLine,
                'Write',
                'Draft in HTML with ChatGPT and review revisions.',
              ],
              [LayoutTemplate, 'Design', 'Compose the interior and cover.'],
              [PackageCheck, 'Publish', 'Export print and ebook editions.'],
            ].map(([Icon, title, desc]) => (
              <div key={title}>
                <Icon size={19} />
                <strong>{title}</strong>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </main>
      ) : (
        <>
          <div className="projectbar">
            <div className="project-name">
              <button
                className="icon"
                aria-label="Back to library"
                onClick={library}
              >
                <ArrowLeft size={17} />
              </button>
              <span>{book.meta.title}</span>
            </div>
            <nav aria-label="Book workflow">
              {tools.map(([name, Icon]) => (
                <button
                  key={name}
                  onClick={() => { if (name !== tab) void navigate(() => setTab(name)) }}
                  className={tab === name ? 'active' : ''}
                >
                  <Icon size={16} />
                  {name}
                </button>
              ))}
            </nav>
            <button
              className="icon toggle-sidebar"
              aria-label={sidebar ? 'Hide outline' : 'Show outline'}
              onClick={() => setSidebar(!sidebar)}
            >
              <PanelLeft size={18} />
            </button>
          </div>
          <div className={'project ' + (!sidebar ? 'collapsed' : '')}>
            {sidebar && (
              <Outline
                book={book}
                active={chapter}
                select={(id) =>
                  navigate(() => {
                    setChapter(id)
                    setTab('Write')
                  })
                }
                add={() => navigate(() => setModal('chapter'))}
                reorder={reorder}
              />
            )}
            <main className={'view ' + tab.toLowerCase()}>
              {tab === 'Plan' && (
                <Plan
                  key={book.id}
                  book={book}
                  update={update}
                  notify={notify}
                  report={report}
                />
              )}
              {tab === 'Write' && chapter && (
                <Write
                  key={book.id + chapter}
                  book={book}
                  id={chapter}
                  userId={user.id}
                  flushWriter={flushWriter}
                  report={report}
                  notify={notify}
                  refresh={refresh}
                />
              )}
              {tab === 'Design' && (
                <Design
                  key={book.id}
                  book={book}
                  leaveDesign={leaveDesign}
                  update={update}
                  report={report}
                  notify={notify}
                />
              )}
              {tab === 'Publish' && (
                <Publish key={book.id} book={book} report={report} />
              )}
            </main>
          </div>
        </>
      )}
      <input
        type="file"
        accept=".ob,application/json"
        ref={file}
        hidden
        onChange={importBook}
      />
      {modal === 'word' && (
        <WordImport close={() => setModal('')} onImported={(result) => {
          update(result)
          setChapter(result.chapters[0]?.id || '')
          setTab('Plan')
          setModal('')
          notify('Word manuscript imported')
        }} />
      )}
      {modal === 'omega' && (
        <OmegaImport
          close={() => setModal('')}
          onImported={(result) => {
            update(result)
            setChapter(result.chapters[0]?.id || '')
            setTab('Plan')
            setModal('')
            notify('Omega project imported')
          }}
        />
      )}
      {modal === 'account' && (
        <Account
          user={user}
          preview={session.preview}
          close={() => setModal('')}
          onProfile={(next) => {
            setSession({ ...session, user: next })
            notify('Profile saved')
          }}
          onSignOut={async () => {
            if (leaveDesign.current && !leaveDesign.current()) return
            updateSession(await api('/session', 'DELETE'))
          }}
          notify={notify}
        />
      )}
      {modal === 'new' && (
        <NewBook
          defaultAuthor={user.penName || user.name}
          close={() => setModal('')}
          submit={async (value) => {
            try {
              const created = await api('/books', 'POST', value)
              update(created)
              setChapter(
                created.chapters.find((section) => section.role === 'chapter')
                  ?.id ||
                  created.chapters[0]?.id ||
                  '',
              )
              setTab('Plan')
              setModal('')
              notify('Book created')
            } catch (err) {
              report(err)
            }
          }}
        />
      )}
      {modal === 'chapter' && (
        <NewChapter
          close={() => setModal('')}
          submit={async (value) => {
            try {
              update(await api(path(book) + '/chapters', 'POST', value), true)
              setTab('Write')
              setModal('')
            } catch (err) {
              report(err)
            }
          }}
        />
      )}
      {modal === 'review' && book && (
        <Review
          book={book}
          close={() => setModal('')}
          update={update}
          report={report}
          notify={notify}
        />
      )}
      {modal === 'connection' && (
        <Modal title="ChatGPT connection" close={() => setModal('')}>
          <p>
            Connect AI Book Writer as a custom MCP app in ChatGPT. The
            connection can read your book brief and manuscript and submit
            chapter HTML for review.
          </p>
          <p>
            Writing, book design, and UI design skills are included in the MCP connection.
            Ask the assistant to load a workflow before it starts drafting or designing.
          </p>
          {config?.skills?.length > 0 && (
            <details>
              <summary>Included workflow skills ({config.skills.length})</summary>
              <ul>
                {config.skills.map(({ name }) => <li key={name}><code>{name}</code></li>)}
              </ul>
            </details>
          )}
          <label className="field">
            <span>MCP endpoint</span>
            <input
              readOnly
              value={config?.mcpUrl || location.origin + '/mcp'}
            />
          </label>
          <p className="muted">
            {config?.oauthReady
              ? 'OAuth is configured. Use OAuth when adding the app in ChatGPT.'
              : 'The server needs a private HTTPS address and OAuth configuration before ChatGPT can connect.'}
          </p>
        </Modal>
      )}
      {(error || message) && (
        <div
          className={'toast ' + (error ? 'error' : '')}
          role={error ? 'alert' : 'status'}
        >
          {error || message}
          <button
            className="icon"
            aria-label="Dismiss message"
            onClick={() => {
              setMessage('')
              setError('')
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
function SignIn({ initialError, preview, onSignedIn }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(initialError || '')
  const [busy, setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      onSignedIn(await api('/session', 'POST', { username, password }))
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="auth-page">
      <section className="card auth-card">
        <div className="brand-mark">
          <BookOpenText size={22} />
        </div>
        <h1>AI Book Writer</h1>
        <p>Sign in to your private book library.</p>
        <form onSubmit={submit}>
          <Field
            label="Username"
            value={username}
            onChange={setUsername}
            autoComplete="username"
            autoCapitalize="none"
            required
            autoFocus
          />
          <Field
            label="Password"
            value={password}
            onChange={setPassword}
            type="password"
            autoComplete="current-password"
            required
          />
          {error && (
            <p className="notice" role="alert">
              {error}
            </p>
          )}
          <Button kind="primary" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
        {preview && (
          <Button
            type="button"
            onClick={() =>
              api('/session')
                .then(onSignedIn)
                .catch((error) => setError(error.message))
            }
          >
            Return to preview owner
          </Button>
        )}
      </section>
    </main>
  )
}
function Account({ user, preview, close, onProfile, onSignOut, notify }) {
  const [page, setPage] = useState('Profile')
  const [form, setForm] = useState(user)
  const [credentials, setCredentials] = useState({
    currentPassword: '',
    newPassword: '',
  })
  const [newUser, setNewUser] = useState({
    name: '',
    username: '',
    password: '',
    oauthSubject: '',
  })
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (page !== 'Users') return
    let alive = true
    api('/users')
      .then((value) => {
        if (alive) setUsers(value)
      })
      .catch((error) => {
        if (alive) setError(error.message)
      })
    return () => {
      alive = false
    }
  }, [page])
  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }
  function profileField(label, key, props = {}) {
    return (
      <Field
        label={label}
        value={form[key]}
        onChange={(value) => setForm({ ...form, [key]: value })}
        {...props}
      />
    )
  }
  function userField(label, key, props = {}) {
    return (
      <Field
        label={label}
        value={newUser[key]}
        onChange={(value) => setNewUser({ ...newUser, [key]: value })}
        {...props}
      />
    )
  }
  return (
    <Modal title="Workspace account" close={close}>
      <div className="segmented account-tabs">
        {[
          'Profile',
          'Password',
          ...(user.role === 'owner' ? ['Users'] : []),
        ].map((label) => (
          <button
            key={label}
            className={page === label ? 'is-on' : ''}
            aria-pressed={page === label}
            onClick={() => {
              setPage(label)
              setError('')
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {page === 'Profile' && (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            void run(async () =>
              onProfile(await api('/profile', 'PATCH', form)),
            )
          }}
        >
          <p>
            Signed in as <strong>{user.username}</strong>
            {user.role === 'owner' ? ' · Workspace owner' : ''}
          </p>
          <div className="form-grid">
            {profileField('Display name', 'name', {
              required: true,
              maxLength: 100,
            })}
            {profileField('Pen name', 'penName', { maxLength: 100 })}
            {profileField('Contact email', 'email', { type: 'email' })}
            {profileField('Default book language', 'language', {
              required: true,
              placeholder: 'en or mni-Mtei',
            })}
          </div>
          {profileField('Author bio', 'bio', {
            area: true,
            rows: 3,
            maxLength: 1500,
          })}
          <Button kind="primary" disabled={busy}>
            Save profile
          </Button>
        </form>
      )}
      {page === 'Password' && (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            void run(async () => {
              await api('/profile/password', 'POST', credentials)
              setCredentials({ currentPassword: '', newPassword: '' })
              notify('Password changed')
            })
          }}
        >
          <Field
            label="Current password"
            value={credentials.currentPassword}
            type="password"
            autoComplete="current-password"
            required
            onChange={(currentPassword) =>
              setCredentials({ ...credentials, currentPassword })
            }
          />
          <Field
            label="New password"
            value={credentials.newPassword}
            type="password"
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={256}
            onChange={(newPassword) =>
              setCredentials({ ...credentials, newPassword })
            }
          />
          <Button kind="primary" disabled={busy}>
            Change password
          </Button>
        </form>
      )}
      {page === 'Users' && (
        <>
          <div className="history-list">
            {users.map((member) => (
              <div key={member.id}>
                <span>
                  <strong>{member.name}</strong>
                  <small>{member.username}</small>
                </span>
                <small>
                  {member.role === 'owner' ? 'Owner' : 'Author'}{' '}
                  {member.mcpConnected && '· MCP linked'}
                </small>
              </div>
            ))}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              void run(async () => {
                const member = await api('/users', 'POST', newUser)
                setUsers((previous) => [...previous, member])
                setNewUser({
                  name: '',
                  username: '',
                  password: '',
                  oauthSubject: '',
                })
                notify('Author account created')
              })
            }}
          >
            <h3>Add an author</h3>
            <div className="form-grid">
              {userField('Display name', 'name', {
                required: true,
                maxLength: 100,
              })}
              {userField('Username', 'username', {
                required: true,
                minLength: 3,
                maxLength: 40,
                autoComplete: 'off',
              })}
              {userField('Initial password', 'password', {
                required: true,
                type: 'password',
                autoComplete: 'new-password',
                minLength: 12,
                maxLength: 256,
              })}
              {userField('OAuth subject for MCP', 'oauthSubject', {
                maxLength: 300,
                placeholder: 'Optional',
              })}
            </div>
            <Button kind="primary" disabled={busy}>
              Create account
            </Button>
          </form>
        </>
      )}
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      <footer>
        <Button disabled={busy} onClick={() => run(onSignOut)}>
          {preview ? 'Switch account' : 'Sign out'}
        </Button>
      </footer>
    </Modal>
  )
}
function NewBook({ close, submit, defaultAuthor }) {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState(defaultAuthor || '')
  const [genre, setGenre] = useState('')
  const [trim, setTrim] = useState('152.4,228.6')
  const [template, setTemplate] = useState('')
  const templateInfo = bookTemplates[template]
  const [saving, setSaving] = useState(false)
  return (
    <Modal title="Create a new book" close={close}>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          setSaving(true)
          const [width, height] = trim.split(',').map(Number)
          await submit({
            title,
            author,
            genre,
            template,
            design: { width, height },
          })
          setSaving(false)
        }}
      >
        <Field
          label="Book title"
          value={title}
          onChange={setTitle}
          placeholder="Working title"
          required
          autoFocus
        />
        <div className="form-grid">
          <Field label="Author" value={author} onChange={setAuthor} />
          <Field
            label="Genre"
            value={genre}
            onChange={setGenre}
            placeholder="e.g. Fiction"
          />
        </div>
        <label className="field">
          <span>Book template</span>
          <select
            value={template}
            onChange={(event) => {
              const next = event.target.value
              setTemplate(next)
              setTrim(bookTemplates[next]?.trim || '152.4,228.6')
            }}
          >
            <option value="">Blank book</option>
            {Object.entries(bookTemplates).map(([key, item]) => (
              <option key={key} value={key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        {templateInfo && (
          <div className="template-summary">
            <p>{templateInfo.description}</p>
            <small>
              Starter sections:{' '}
              {templateInfo.sections.map(([name]) => name).join(' · ')}
            </small>
          </div>
        )}
        <label className="field">
          <span>Trim size</span>
          <select value={trim} onChange={(e) => setTrim(e.target.value)}>
            {Object.entries(trimSizes).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <footer>
          <Button onClick={close} type="button">
            Cancel
          </Button>
          <Button kind="primary" disabled={saving} icon={Plus}>
            Create book
          </Button>
        </footer>
      </form>
    </Modal>
  )
}
function NewChapter({ close, submit }) {
  const [title, setTitle] = useState('')
  const [role, setRole] = useState('chapter')
  return (
    <Modal title="Add a section" close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit({ title, role })
        }}
      >
        <Field
          label="Section title"
          value={title}
          onChange={setTitle}
          required
          autoFocus
        />
        <label className="field">
          <span>Section type</span>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            {Object.entries(roleNames).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <footer>
          <Button type="button" onClick={close}>
            Cancel
          </Button>
          <Button kind="primary" icon={Plus}>
            Add section
          </Button>
        </footer>
      </form>
    </Modal>
  )
}
function Outline({ book, active, select, add, reorder }) {
  const dragging = useRef(null)
  function move(origin, target) {
    const ids = book.chapters.map((ch) => ch.id)
    if (origin === target || !ids.includes(origin) || !ids.includes(target))
      return
    const targetIndex = ids.indexOf(target)
    ids.splice(ids.indexOf(origin), 1)
    ids.splice(targetIndex, 0, origin)
    reorder(ids)
  }
  return (
    <aside className="outline">
      <div className="outline-head">
        <div>
          <span className="eyebrow">MANUSCRIPT</span>
          <h2>Book outline</h2>
        </div>
        <button className="icon" aria-label="Add section" onClick={add}>
          <Plus size={18} />
        </button>
      </div>
      <div className="outline-list">
        {book.chapters.map((ch, i) => (
          <React.Fragment key={ch.id}>
          {chapterGroup(ch) && chapterGroup(ch) !== chapterGroup(book.chapters[i - 1] || {}) && (
            <h3 className="outline-group">{chapterGroup(ch)}</h3>
          )}
          <div
            className={'outline-row ' + (ch.id === active ? 'selected' : '')}
            draggable
            onDragStart={(e) => {
              dragging.current = ch.id
              e.dataTransfer.setData('text/plain', ch.id)
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              move(dragging.current, ch.id)
              dragging.current = null
            }}
          >
            <GripVertical size={14} className="grip" />
            <button
              onClick={() => select(ch.id)}
              onKeyDown={(e) => {
                if (e.altKey && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
                  e.preventDefault()
                  const target =
                    book.chapters[i + (e.key === 'ArrowUp' ? -1 : 1)]
                  if (target) move(ch.id, target.id)
                }
              }}
            >
              <span>{ch.title}</span>
              <small>{roleNames[ch.role]}</small>
            </button>
          </div>
          </React.Fragment>
        ))}
      </div>
      <button className="add-section" onClick={add}>
        <Plus size={15} /> Add section
      </button>
    </aside>
  )
}
const labels = {
  title: 'Title',
  subtitle: 'Subtitle',
  author: 'Author',
  publisher: 'Publisher',
  language: 'Language tag',
  genre: 'Genre',
  audience: 'Audience',
  outline: 'Outline',
  research: 'Research and sources',
  continuity: 'Continuity notes',
  goals: 'Publication goals',
  description: 'Book description',
  keywords: 'Keywords',
  isbn: 'ISBN',
}
function WordImport({ close, onImported }) {
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [split, setSplit] = useState('1')
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(action) {
    setBusy(true)
    setError('')
    try {
      const query = new URLSearchParams({ title, split })
      const result = await fetch('/api/word/' + action + '?' + query, {
        method: 'POST',
        headers: { 'content-type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        body: file,
      })
      const data = await result.json()
      if (!result.ok) throw new Error(data.error || 'Word import failed.')
      if (action === 'inspect') setPreview(data)
      else onImported(data)
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal title="Import Word manuscript" close={close} locked={busy}>
      {error && <p role="alert" className="notice">{error}</p>}
      <label className="field">
        <span>Word document (.docx, up to 8 MB)</span>
        <input type="file" accept=".docx" disabled={busy} onChange={(event) => {
          const next = event.target.files[0] || null
          setFile(next)
          setTitle(next?.name.replace(/\.docx$/i, '') || '')
          setPreview(null)
        }} />
      </label>
      <Field label="Book title" value={title} disabled={busy} onChange={(value) => {
        setTitle(value)
        setPreview(null)
      }} />
      <label className="field">
        <span>Chapter breaks</span>
        <select value={split} disabled={busy} onChange={(event) => {
          setSplit(event.target.value)
          setPreview(null)
        }}>
          <option value="1">Heading 1</option>
          <option value="2">Heading 2</option>
          <option value="none">Keep as one chapter</option>
        </select>
      </label>
      {preview && (
        <section>
          <h3>Detected chapters</h3>
          <ol className="word-import-sections">
            {preview.sections.map((section, index) => <li key={index}>{section.title}</li>)}
          </ol>
          {preview.warnings.length > 0 && <details>
            <summary>Import notes ({preview.warnings.length})</summary>
            <ul>{preview.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>
          </details>}
        </section>
      )}
      <div className="actions">
        <Button disabled={!file || busy} onClick={() => submit('inspect')}>Review chapters</Button>
        <Button kind="primary" disabled={!preview || busy} onClick={() => submit('import')}>
          Create book from Word
        </Button>
      </div>
    </Modal>
  )
}

function ChapterGroups({ book, update, notify, report }) {
  const [groups, setGroups] = useState({})
  const [saving, setSaving] = useState(false)
  async function save() {
    setSaving(true)
    try {
      update(await api(path(book) + '/groups', 'PUT', {
        groups: Object.entries(groups).map(([id, values]) => ({ id, ...values })),
      }))
      setGroups({})
      notify('Chapter groups saved')
    } catch (error) {
      report(error)
    } finally {
      setSaving(false)
    }
  }
  return (
    <section className="card">
      <h2>Volumes and parts</h2>
      <p>Assign the same volume or part name to consecutive chapters to group them in the outline and published book.</p>
      {book.chapters.filter((chapter) => chapter.role === 'chapter').map((chapter) => (
        <fieldset key={chapter.id} className="chapter-group-fields" disabled={saving}>
          <legend>{chapter.title}</legend>
          <div className="form-grid">
            {['volume', 'part'].map((key) => (
              <Field key={key} label={key === 'volume' ? 'Volume' : 'Part'} maxLength={160}
                value={groups[chapter.id]?.[key] ?? chapter[key]}
                onChange={(value) => setGroups((previous) => ({
                  ...previous,
                  [chapter.id]: { volume: chapter.volume, part: chapter.part, ...previous[chapter.id], [key]: value },
                }))} />
            ))}
          </div>
        </fieldset>
      ))}
      <Button disabled={saving || !Object.keys(groups).length} onClick={save}>Save chapter groups</Button>
    </section>
  )
}
function Plan({ book, update, notify, report }) {
  const [form, setForm] = useState(book.meta)
  const fields = (keys, area = false) =>
    keys.map((key) => (
      <Field
        key={key}
        label={labels[key]}
        area={area}
        rows={area ? 4 : undefined}
        value={form[key]}
        onChange={(value) => setForm({ ...form, [key]: value })}
      />
    ))
  return (
    <div className="stage">
      <div className="stage-title">
        <div>
          <h1>Book brief</h1>
          <p>Set the direction and give ChatGPT project context.</p>
        </div>
        <Button
          kind="primary"
          icon={Check}
          onClick={async () => {
            try {
              update(await api(path(book) + '/meta', 'PATCH', form))
              notify('Book brief saved')
            } catch (e) {
              report(e)
            }
          }}
        >
          Save brief
        </Button>
      </div>
      <section className="card">
        <h2>Book details</h2>
        <label className="field">
          <span>Manipuri script</span>
          <select
            value={
              Object.hasOwn(bookLanguages, form.language) ? form.language : ''
            }
            onChange={(event) => {
              if (event.target.value)
                setForm({ ...form, language: event.target.value })
            }}
          >
            <option value="">Choose a script</option>
            {Object.entries(bookLanguages).map(([tag, label]) => (
              <option key={tag} value={tag}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className="form-grid">
          {fields([
            'title',
            'subtitle',
            'author',
            'publisher',
            'language',
            'genre',
            'audience',
          ])}
        </div>
      </section>
      <section className="card">
        <h2>Writing plan</h2>
        <div className="form-grid">
          {fields(['outline', 'research', 'continuity', 'goals'], true)}
        </div>
      </section>
      <ChapterGroups book={book} update={update} notify={notify} report={report} />
      <section className="card">
        <h2>Publishing metadata</h2>
        <div className="checks">
          {['KDP', 'Notion Press'].map((destination) => (
            <label key={destination}>
              <input
                type="checkbox"
                checked={form.destinations.includes(destination)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    destinations: e.target.checked
                      ? [...form.destinations, destination]
                      : form.destinations.filter((x) => x !== destination),
                  })
                }
              />
              {destination}
            </label>
          ))}
        </div>
        {fields(['description'], true)}
        <div className="form-grid">{fields(['keywords', 'isbn'])}</div>
      </section>
    </div>
  )
}
function Write({ book, id, userId, flushWriter, report, notify, refresh }) {
  const [chapter, setChapter] = useState(null)
  const [html, setHtml] = useState('')
  const [title, setTitle] = useState('')
  const [typing, setTyping] = useState(false)
  const [note, setNote] = useState(null)
  const [offlineConflict, setOfflineConflict] = useState(null)
  const [imageWrap, setImageWrap] = useState('inline')
  const [mode, setMode] = useState('Visual')
  const [saveState, setSaveState] = useState('Loading')
  const [history, setHistory] = useState(false)
  const [figures, setFigures] = useState(false)
  const [figureOrder, setFigureOrder] = useState([])
  const sequence = useRef(0)
  const pending = useRef(null)
  const current = useRef(null)
  const lastError = useRef('')
  const draft = useRef(null)
  const endpoint = path(book) + '/chapters/' + id
  const draftKey = userId + ':' + book.id + ':' + id
  const editor = useEditor(
    {
      extensions: [
        StarterKit,
        WrappedImage,
        ManuscriptFootnote,
        TableKit,
        ...semanticNodes,
        semanticAttributes,
        manuscriptParagraphStyle,
        manuscriptCharacterStyle,
      ],
      content: '',
      editorProps: {
        attributes: { class: 'manuscript', 'aria-label': 'Chapter manuscript' },
        handleClickOn(_view, _pos, node, nodePos, _event, direct) {
          if (!direct || node.type.name !== 'manuscriptFootnote') return false
          setNote({ text: node.attrs.text, position: nodePos })
          return true
        },
      },
      onUpdate: ({ editor }) => setHtml(assetsInSource(editor.getHTML())),
    },
    [id],
  )
  function loadChapter(data) {
    current.current = {
      title: data.title,
      html: latest(data).html,
      revision: latest(data).id,
    }
    setChapter(data)
    setTitle(data.title)
    setHtml(latest(data).html)
    editor?.commands.setContent(assetsInEditor(latest(data).html, book), {
      emitUpdate: false,
    })
    draft.current = { html: latest(data).html, title: data.title }
    setSaveState('Saved')
    lastError.current = ''
  }
  useEffect(() => {
    if (!editor) return
    let alive = true
    api(endpoint)
      .then((data) => {
        if (!alive) return
        loadChapter(data)
        const saved = readDraft(draftKey)
        if (!saved) return
        if (saved.revision === latest(data).id && (saved.baseTitle === undefined || saved.baseTitle === data.title)) {
          setTitle(saved.title)
          apply(saved.html)
        } else if (saved.html === latest(data).html && saved.title === data.title) {
          clearDraft(draftKey, saved)
        } else {
          setOfflineConflict(saved)
        }
      })
      .catch(report)
    return () => {
      alive = false
    }
  }, [editor, endpoint])
  async function save(nextHtml, nextTitle) {
    const base = current.current
    if (!base || (base.html === nextHtml && base.title === nextTitle))
      return true
    if (pending.current) {
      await pending.current.catch(() => {})
      return save(nextHtml, nextTitle)
    }
    const version = ++sequence.current
    const snapshot = { html: nextHtml, title: nextTitle, revision: base.revision, baseTitle: base.title }
    const stored = storeDraft(draftKey, snapshot)
    if (!navigator.onLine) {
      setSaveState(stored ? 'Saved on this device' : 'Offline · unsaved')
      return stored
    }
    setSaveState('Saving')
    const operation = api(endpoint, 'PATCH', {
      html: nextHtml,
      title: nextTitle,
      baseRevision: base.revision,
      baseTitle: base.title,
    })
    pending.current = operation
    try {
      const data = await operation
      current.current = {
        title: data.title,
        html: latest(data).html,
        revision: latest(data).id,
      }
      clearDraft(draftKey, snapshot)
      if (version === sequence.current) {
        setChapter(data)
        setSaveState('Saved')
        lastError.current = ''
      }
      if (nextTitle !== base.title) await refresh().catch(report)
      return true
    } catch (err) {
      if (err.status === 409) setOfflineConflict(snapshot)
      if (err instanceof TypeError && stored) {
        setSaveState('Saved on this device · sync pending')
        return false
      }
      setSaveState(stored ? 'Draft saved on this device' : 'Unsaved')
      if (lastError.current !== err.message) {
        report(err)
        lastError.current = err.message
      }
      return false
    } finally {
      pending.current = null
    }
  }
  if (chapter) draft.current = { html, title }
  useEffect(() => {
    const hasChanges = () =>
      draft.current &&
      (draft.current.html !== current.current?.html ||
        draft.current.title !== current.current?.title)
    flushWriter.current = () =>
      hasChanges() ? save(draft.current.html, draft.current.title) : true
    const warn = (event) => {
      if (!hasChanges()) return
      event.preventDefault()
      event.returnValue = ''
    }
    const reconnect = () => {
      if (hasChanges()) void save(draft.current.html, draft.current.title)
    }
    window.addEventListener('online', reconnect)
    window.addEventListener('beforeunload', warn)
    return () => {
      window.removeEventListener('online', reconnect)
      flushWriter.current = null
      window.removeEventListener('beforeunload', warn)
    }
  }, [endpoint])
  useEffect(() => {
    if (
      !chapter ||
      !current.current ||
      (current.current.html === html && current.current.title === title)
    )
      return
    storeDraft(draftKey, { html, title, revision: current.current.revision, baseTitle: current.current.title })
    setSaveState('Editing')
    const timer = setTimeout(() => {
      void save(html, title)
    }, 650)
    return () => clearTimeout(timer)
  }, [html, title, Boolean(chapter)])
  function apply(value) {
    setHtml(value)
    editor?.commands.setContent(assetsInEditor(value, book), {
      emitUpdate: false,
    })
  }
  const words = Array.from(
    new Intl.Segmenter(undefined, { granularity: 'word' }).segment(
      textOnly(html),
    ),
  ).filter((segment) => segment.isWordLike).length
  function openFigures() {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    setFigureOrder(
      [...doc.body.children].map((node, i) => ({
        i,
        html: node.outerHTML,
        label: node.matches('figure,img')
          ? node.querySelector('figcaption')?.textContent ||
            (node.matches('img') ? node : node.querySelector('img'))?.alt ||
            'Figure'
          : node.textContent.trim().slice(0, 65) || node.tagName,
      })),
    )
    setFigures(true)
  }
  const namedStyles = book.design.manuscriptStyles || []
  const activeMeta = book.chapters.find((ch) => ch.id === id)
  const revisionChanged =
    chapter &&
    activeMeta?.revision &&
    !chapter.revisions.some((rev) => rev.id === activeMeta.revision)
  return (
    <div className="writing-area">
      <div className="writer-top">
        <div>
          <span className="eyebrow">
            {roleNames[activeMeta?.role] || 'CHAPTER'}
          </span>
          <h1>Manuscript</h1>
        </div>
        <div className="actions">
          <span className="save-state">
            <span />
            {saveState}
          </span>
          <Button icon={History} onClick={() => setHistory(true)}>
            History
          </Button>
          <Button kind="primary" icon={Check} onClick={() => save(html, title)}>
            Save
          </Button>
        </div>
      </div>
      {revisionChanged && (
        <div className="notice">
          A newer revision is available.{' '}
          <button onClick={() => api(endpoint).then(loadChapter).catch(report)}>
            Load latest revision
          </button>
        </div>
      )}
      <section className="writer-card">
        <div className="editor-toolbar">
          <div className="segmented">
            {['Visual', 'HTML'].map((value) => (
              <button
                key={value}
                className={mode === value ? 'is-on' : ''}
                disabled={value === 'HTML' && !chapter}
                aria-pressed={mode === value}
                onClick={() => {
                  if (mode === 'HTML' && value === 'Visual') apply(html)
                  setMode(value)
                }}
              >
                {value === 'HTML' ? <Code2 size={15} /> : <PenLine size={14} />}{' '}
                {value === 'HTML' ? 'Code (HTML)' : value}
              </button>
            ))}
          </div>
          {mode === 'Visual' && (
            <div className="formatting">
              <Button
                type="button"
                disabled={!chapter}
                onClick={() => setTyping(true)}
              >
                Indian language typing
              </Button>
              <Button type="button" disabled={!chapter} onClick={() => {
                setNote({ text: '', position: null })
              }}>Add footnote</Button>
              {['paragraph', 'character'].map((kind) => {
                const styles = namedStyles.filter((style) => style.kind === kind)
                if (!styles.length) return null
                return <select key={kind} aria-label={kind + ' style'} value="" disabled={!chapter || !editor}
                  onChange={(event) => {
                    const id = event.target.value
                    if (kind === 'paragraph') applyParagraphStyle(editor, id === 'clear' ? null : id)
                    else {
                      const chain = editor.chain().focus()
                      if (id === 'clear') chain.unsetMark('manuscriptCharacterStyle', { extendEmptyMarkRange: true }).run()
                      else chain.setMark('manuscriptCharacterStyle', { id }).run()
                    }
                  }}>
                  <option value="" disabled>{kind === 'paragraph' ? 'Paragraph style' : 'Character style'}</option>
                  <option value="clear">Clear style</option>
                  {styles.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              })}
              <select
                aria-label="Insert manuscript block"
                disabled={!chapter || !editor}
                value=""
                onChange={(event) => {
                  const html = manuscriptBlocks[event.target.value]
                  if (html) editor?.chain().focus().insertContent(html).run()
                }}
              >
                <option value="">Add block</option>
                {Object.keys(manuscriptBlocks).map((label) => (
                  <option key={label}>{label}</option>
                ))}
              </select>
              {[
                [
                  Bold,
                  'Bold',
                  () => editor?.chain().focus().toggleBold().run(),
                ],
                [
                  Italic,
                  'Italic',
                  () => editor?.chain().focus().toggleItalic().run(),
                ],
                [
                  Heading2,
                  'Heading',
                  () =>
                    editor?.chain().focus().toggleHeading({ level: 2 }).run(),
                ],
                [
                  List,
                  'Bullet list',
                  () => editor?.chain().focus().toggleBulletList().run(),
                ],
                [ImagePlus, 'Position figures and text', openFigures],
              ].map(([Icon, label, action]) => (
                <button
                  key={label}
                  className="icon"
                  title={label}
                  aria-label={label}
                  onClick={action}
                >
                  <Icon size={16} />
                </button>
              ))}
              {book.assets.length > 0 && (
                <>
                  <select
                    aria-label="Image text wrap"
                    value={imageWrap}
                    onChange={(event) => {
                      const next = event.target.value
                      setImageWrap(next)
                      if (editor?.isActive('image'))
                        editor
                          .chain()
                          .focus()
                          .updateAttributes('image', { wrap: next })
                          .run()
                    }}
                  >
                    <option value="inline">Inline image</option>
                    <option value="left">Wrap image left</option>
                    <option value="right">Wrap image right</option>
                  </select>
                  <select
                    aria-label="Insert image"
                    value=""
                    onChange={(event) => {
                      const img = book.assets.find(
                        (asset) => asset.id === event.target.value,
                      )
                      if (img)
                        editor
                          ?.chain()
                          .focus()
                          .setImage({
                            src: '/api' + path(book) + '/assets/' + img.id,
                            alt: img.alt,
                            wrap: imageWrap,
                          })
                          .run()
                    }}
                  >
                    <option value="">Insert image</option>
                    {book.assets.map((img) => (
                      <option value={img.id} key={img.id}>
                        {img.name}
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>
          )}
        </div>
        <div className="paper">
          <input
            className="chapter-title"
            aria-label="Section title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Section title"
          />
          {mode === 'HTML' ? (
            <CodeEditor
              language="html"
              label="Chapter HTML"
              value={html}
              onChange={setHtml}
              onSave={() => save(html, title)}
            />
          ) : (
            <>
              <style>{manuscriptStyleCss(namedStyles, '.manuscript')}</style>
              <EditorContent editor={editor} />
            </>
          )}
        </div>
        <div className="editor-footer">
          <span>
            {words} {words === 1 ? 'word' : 'words'}
          </span>
          <span>HTML manuscript</span>
        </div>
      </section>
      {note && (
        <Modal title={note.position === null ? 'Add footnote' : 'Edit footnote'} close={() => setNote(null)}>
          <Field label="Note text" area rows={5} maxLength={4000} value={note.text}
            onChange={(text) => setNote({ ...note, text })} />
          <div className="actions">
            {note.position !== null && <Button onClick={() => {
              editor.chain().focus().deleteRange({ from: note.position, to: note.position + 1 }).run()
              setNote(null)
            }}>Remove note</Button>}
            <Button kind="primary" disabled={!note.text.trim()} onClick={() => {
              const content = { type: 'manuscriptFootnote', attrs: { text: note.text.trim() } }
              const target = note.position === null ? editor.state.selection.from
                : { from: note.position, to: note.position + 1 }
              editor.chain().focus().insertContentAt(target, content).run()
              setNote(null)
            }}>Save note</Button>
          </div>
        </Modal>
      )}
      {offlineConflict && (
        <Modal title="Unsynced chapter draft" close={() => setOfflineConflict(null)}>
          <p>The server chapter changed before this draft could sync. Copy your draft before loading the latest revision.</p>
          <label className="field">
            <span>Local draft HTML</span>
            <textarea readOnly rows={8} value={offlineConflict.html} />
          </label>
          <div className="actions">
            <Button onClick={() => {
              navigator.clipboard.writeText(offlineConflict.html).then(() => notify('Draft copied')).catch(report)
            }}>Copy local draft</Button>
            <Button onClick={() => api(endpoint).then((data) => {
              clearDraft(draftKey, offlineConflict)
              loadChapter(data)
              setOfflineConflict(null)
            }).catch(report)}>Discard local draft and load server</Button>
          </div>
        </Modal>
      )}
      {typing && (
        <Modal title="Indian language typing" close={() => setTyping(false)}>
          <IndicTyping
            language={book.meta.language}
            onInsert={(text) => {
              const escaped = text.replace(
                /[&<>]/g,
                (character) =>
                  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[character],
              )
              const content = escaped.replace(/\r?\n/g, '<br>')
              if (editor?.chain().focus().insertContent(content).run())
                setTyping(false)
            }}
          />
        </Modal>
      )}
      {history && (
        <Modal title="Revision history" close={() => setHistory(false)}>
          <div className="history-list">
            {[...(chapter?.revisions || [])].reverse().map((rev, index) => (
              <div key={rev.id}>
                <span>
                  <strong>
                    {index === 0
                      ? 'Current revision'
                      : new Date(rev.at).toLocaleString()}
                  </strong>
                  <small>
                    {textOnly(rev.html).slice(0, 90) || 'Empty chapter'}
                  </small>
                </span>
                {index > 0 && (
                  <Button
                    onClick={async () => {
                      if (await save(rev.html, title)) {
                        apply(rev.html)
                        setHistory(false)
                        notify('Revision restored')
                      }
                    }}
                  >
                    Restore
                  </Button>
                )}
              </div>
            ))}
          </div>
        </Modal>
      )}
      {figures && (
        <Modal
          title="Position figures and text"
          close={() => setFigures(false)}
        >
          <p>Drag blocks or use the arrows to adjust their reading order.</p>
          <div className="history-list">
            {figureOrder.map((entry, index) => (
              <div
                draggable
                key={entry.i}
                onDragStart={(event) =>
                  event.dataTransfer.setData('text/plain', String(index))
                }
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault()
                  const from = Number(event.dataTransfer.getData('text/plain'))
                  if (!Number.isInteger(from) || !figureOrder[from]) return
                  const next = [...figureOrder]
                  next.splice(index, 0, next.splice(from, 1)[0])
                  setFigureOrder(next)
                }}
              >
                <span>
                  <GripVertical size={13} /> {entry.label}
                </span>
                <div className="actions">
                  {[-1, 1].map((direction) => (
                    <button
                      key={direction}
                      className="icon"
                      aria-label={
                        direction === -1 ? 'Move earlier' : 'Move later'
                      }
                      disabled={!figureOrder[index + direction]}
                      onClick={() => {
                        const next = [...figureOrder]
                        const target = index + direction
                        ;[next[index], next[target]] = [
                          next[target],
                          next[index],
                        ]
                        setFigureOrder(next)
                      }}
                    >
                      {direction === -1 ? '↑' : '↓'}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <footer>
            <Button
              kind="primary"
              onClick={() => {
                apply(figureOrder.map((entry) => entry.html).join(''))
                setFigures(false)
              }}
            >
              Apply order
            </Button>
          </footer>
        </Modal>
      )}
    </div>
  )
}

function Review({ book, close, update, report, notify }) {
  const [proposal, setProposal] = useState(null)
  const [busy, setBusy] = useState(false)
  const pending = book.proposals.filter((item) => item.status === 'pending')
  const stale =
    proposal?.baseRevision && proposal.current?.id !== proposal.baseRevision
  async function decide(action) {
    setBusy(true)
    try {
      update(
        await api(path(book) + '/proposals/' + proposal.id, 'POST', {
          action,
          reviewedRevision: proposal.current?.id,
        }),
      )
      setProposal(null)
      notify(action === 'accept' ? 'Revision accepted' : 'Proposal rejected')
    } catch (error) {
      report(error)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal title="AI revision review" close={close}>
      {proposal ? (
        <>
          <Button icon={ArrowLeft} onClick={() => setProposal(null)}>
            All proposals
          </Button>
          <h3>{proposal.title}</h3>
          {proposal.note && <p>{proposal.note}</p>}
          {stale && (
            <p className="notice">
              The chapter has changed since this proposal was written. The
              comparison uses the current manuscript.
            </p>
          )}
          <h4>Proposed chapter</h4>
          <iframe
            title="Proposed chapter preview"
            sandbox=""
            srcDoc={
              '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'">' +
              withoutLinks(proposal.html)
            }
          />
          <h4>HTML comparison</h4>
          <pre className="diff">
            {diffLines(
              (proposal.current?.html || '').replaceAll('><', '>\n<'),
              proposal.html.replaceAll('><', '>\n<'),
            ).map((part, index) => (
              <span
                key={index}
                className={part.added ? 'plus' : part.removed ? 'minus' : ''}
              >
                {part.value}
              </span>
            ))}
          </pre>
          <footer>
            <Button disabled={busy} onClick={() => decide('reject')}>
              Reject
            </Button>
            <Button
              disabled={busy}
              kind="primary"
              icon={Check}
              onClick={() => decide('accept')}
            >
              {stale ? 'Accept over current revision' : 'Accept revision'}
            </Button>
          </footer>
        </>
      ) : pending.length ? (
        <div className="history-list">
          {pending.map((item) => (
            <div key={item.id}>
              <span>
                <strong>
                  {book.chapters.find((ch) => ch.id === item.chapterId)
                    ?.title ||
                    item.title ||
                    'Chapter proposal'}
                </strong>
                <small>{item.note || date(item.at)}</small>
              </span>
              <Button
                onClick={() =>
                  api(path(book) + '/proposals/' + item.id)
                    .then(setProposal)
                    .catch(report)
                }
              >
                Review
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <p>
          No proposals are waiting. Reopen this panel to check for new chapter
          drafts submitted through MCP.
        </p>
      )}
    </Modal>
  )
}

const VisualLayoutBuilder = lazy(() => import('./VisualLayoutBuilder.jsx'))

const defaultChapterTheme = { align: 'left', color: '#28271f', size: 2, spacing: 1, rule: false }
function ChapterTheme({ value, onChange, presets, onPresets }) {
  const [presetName, setPresetName] = useState('')
  const theme = value || defaultChapterTheme
  const set = (key, value) => onChange({ ...theme, [key]: value })
  return (
    <details className="chapter-theme">
      <summary>Chapter heading theme</summary>
      <div className="chapter-theme-sample">
        <style>{chapterThemeCss({
          ...theme, size: Math.max(1, Math.min(4, Number(theme.size) || 2)),
          spacing: Math.max(0, Math.min(3, Number(theme.spacing) || 0)),
        }, '.chapter-theme-sample p')}</style>
        <p>Chapter title</p>
      </div>
      <div className="form-grid">
        <label className="field">
          <span>Heading alignment</span>
          <select value={theme.align} onChange={(event) => set('align', event.target.value)}>
            <option value="left">Left</option><option value="center">Center</option><option value="right">Right</option>
          </select>
        </label>
        <Field label="Heading color" type="color" value={theme.color} onChange={(color) => set('color', color)} />
        <Field label="Heading scale (em)" type="number" min="1" max="4" step=".1"
          value={theme.size} onChange={(size) => set('size', size)} />
        <Field label="Space below (em)" type="number" min="0" max="3" step=".1"
          value={theme.spacing} onChange={(spacing) => set('spacing', spacing)} />
      </div>
      <label className="chapter-theme-rule">
        <input type="checkbox" checked={theme.rule} onChange={(event) => set('rule', event.target.checked)} />
        Rule below heading
      </label>
      {presets.length > 0 && (
        <label className="field">
          <span>Apply saved heading theme</span>
          <select value="" onChange={(event) => {
            if (event.target.value) onChange(presets[Number(event.target.value)].theme)
          }}>
            <option value="">Choose a theme</option>
            {presets.map(({ name }, index) => <option key={name} value={index}>{name}</option>)}
          </select>
        </label>
      )}
      <Field label="New theme name" maxLength={80} value={presetName} onChange={setPresetName} />
      <div className="actions">
        <Button disabled={!presetName.trim() || presets.length >= 25 ||
          presets.some(({ name }) => name === presetName.trim())}
          onClick={() => {
            onPresets([...presets, { name: presetName.trim(), theme }])
            setPresetName('')
          }}>Add to saved themes</Button>
        <Button disabled={!value} onClick={() => onChange(null)}>Use default headings</Button>
      </div>
    </details>
  )
}

function Design({ book, leaveDesign, update, report, notify }) {
  const [reviewOpen, setReviewOpen] = useState(false)
  const [launcherOpen, setLauncherOpen] = useState(false)
  const [builderOpen, setBuilderOpen] = useState(false)
  const [guidesVisible, setGuidesVisible] = useState(true)
  const [snap, setSnap] = useState(false)
  const [mode, setMode] = useState('Interior')
  const [design, setDesign] = useState(book.design)
  const [baseline, setBaseline] = useState(() => ({ design: book.design, revision: book.designRevision }))
  const [builderDirty, setBuilderDirty] = useState(false)
  const [designConflict, setDesignConflict] = useState(false)
  const [wrap, setWrap] = useState({
    spine: book.design.wrap?.spine || '',
    bleed: book.design.wrap?.bleed ?? 0,
  })
  const wrapDirty = Number(wrap.spine) !== (baseline.design.wrap?.spine ?? 0) ||
    Number(wrap.bleed) !== (baseline.design.wrap?.bleed ?? 0)
  const dirty = useMemo(() => JSON.stringify(design) !== JSON.stringify(baseline.design), [design, baseline])
  useEffect(() => {
    const hasDraft = dirty || builderDirty || wrapDirty
    leaveDesign.current = () => !hasDraft || window.confirm('Discard unsaved design changes?')
    const warn = (event) => {
      if (hasDraft) {
        event.preventDefault()
        event.returnValue = ''
      }
    }
    if (hasDraft) window.addEventListener('beforeunload', warn)
    return () => {
      leaveDesign.current = null
      window.removeEventListener('beforeunload', warn)
    }
  }, [dirty, builderDirty, wrapDirty, leaveDesign])
  useEffect(() => {
    if (!dirty && !builderOpen && book.designRevision !== baseline.revision) {
      setBaseline({ design: book.design, revision: book.designRevision })
      setDesign(book.design)
      if (!wrapDirty) setWrap({ spine: book.design.wrap?.spine || '', bleed: book.design.wrap?.bleed ?? 0 })
    }
  }, [book.design, book.designRevision, baseline.revision, dirty, builderOpen, wrapDirty])
  const [drawing, setDrawing] = useState(false)
  const [frameRect, setFrameRect] = useState(null)
  const frameStart = useRef(null)
  const [masterScope, setMasterScope] = useState('all')
  const [layoutName, setLayoutName] = useState('')
  const [layout, setLayout] = useState(null)
  const [index, setIndex] = useState(0)
  const [spread, setSpread] = useState(false)
  const [editSpread, setEditSpread] = useState(false)
  const [threadPreview, setThreadPreview] = useState({})
  const [panel, setPanel] = useState('front')
  const [selected, setSelected] = useState('')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [alt, setAlt] = useState('')
  const [credit, setCredit] = useState('')
  const [file, setFile] = useState(null)
  const [overrideFrom, setOverrideFrom] = useState('')
  const sequence = useRef(0)
  const drag = useRef(null)
  const endpoint = path(book)
  const page = layout?.pages[index]
  const pageKey = page?.key
  const pageDesign = design.overrides[pageKey] || {}
  const editingMaster = mode === 'Master pages'
  const master = design.masters?.[masterScope]
  const layerList =
    mode === 'Cover'
      ? design.cover
      : (editingMaster ? master : pageDesign)?.layers || []
  const layoutPanel = mode === 'Cover' ? panel : 'page'
  const savedLayouts = (design.savedLayouts || []).filter(
    (item) => item.panel === layoutPanel,
  )
  const currentBuilder =
    mode === 'Cover'
      ? design.coverBuilders?.[panel]
      : (editingMaster ? master : pageDesign)?.builder
  const compositionCss =
    mode === 'Cover' ? '' : (editingMaster ? master?.css : pageDesign.css) || ''
  const displayLayer = (item, pageIndex = index) => ({
    ...item,
    text: runningText(item, book.meta.title, layout?.pages[pageIndex]?.title || 'Section title', pageIndex),
  })
  const layer = layerList.find((l) => l.id === selected)
  const frames = useMemo(() => (layout?.pages || []).flatMap(({ key }, pageIndex) =>
    (design.overrides[key]?.layers || []).filter(({ kind }) => kind === 'frame')
      .map((frame, index) => ({
        ...frame,
        pageIndex,
        label: `Page ${pageIndex + 1} · Frame ${index + 1}`,
      }))),
  [design.overrides, layout])
  const { stories, invalid } = useMemo(() => textThreads(frames), [frames])
  const threadedIds = useMemo(() => new Set(stories.flatMap(({ ids }) => ids)), [stories])
  const threadFrame = mode === 'Page composition' && layer?.kind === 'frame'
  const previousFrame = threadFrame && threadedIds.has(layer.id) &&
    frames.find((frame) => frame.nextFrame === layer.id && !invalid.includes(frame.id))
  const nextFrames = threadFrame ? threadTargets(frames, layer) : []
  const nextFrame = threadFrame && nextFrames.find(({ id }) => id === layer.nextFrame)
  const frameLabels = new Map(frames.filter((frame) => frame.pageIndex === index)
    .map((frame, i) => [frame.id, `Text frame ${i + 1}`]))
  const leftIndex = index % 2 ? index : index - 1
  const spreadPages = [leftIndex, leftIndex + 1].filter((i) => i >= 0 && i < layout?.count)
  function activatePage(pageIndex, id = '') {
    setIndex(pageIndex)
    setSelected(id)
    if (pageIndex !== index) setDrawing(false)
  }
  const orphaned = layout
    ? Object.keys(design.overrides).filter(
        (key) => !layout.pages.some((page) => page.key === key),
      )
    : []
  const activeLayers =
    mode === 'Cover' ? layerList.filter((l) => l.panel === panel) : layerList
  const editingLayer =
    mode === 'Cover' || mode === 'Page composition' || editingMaster
  const canCover = mode === 'Cover'
  const canvasWidth = canCover
    ? (panel === 'spine' ? Number(wrap.spine || 15) : Number(design.width))
    : Number(book.design.width)
  const canvasHeight = Number(canCover ? design.height : book.design.height)
  const bleed = Math.max(0, Math.min(25, Number(wrap.bleed) || 0))
  const guides = printGuides(canCover ? design : book.design, canvasWidth, canvasHeight, {
    panel: canCover ? panel : '',
    bleed,
    verso: index % 2 === 1,
  })
  const trim = guides.find((guide) => guide.kind === 'trim')
  const bleedGuide = guides.find((guide) => guide.kind === 'bleed')
  const toggleGuides = () => setGuidesVisible(!guidesVisible)
  const guideBar = (
    <div className="composition-guide-controls">
      <div className="actions">
        <PrintGuideToggle visible={guidesVisible} onToggle={toggleGuides} />
        <button type="button" className="print-guide-toggle" aria-pressed={snap}
          onClick={() => setSnap(!snap)}>Snap to guides</button>
      </div>
      {guidesVisible && <PrintGuideLegend guides={guides} />}
    </div>
  )
  function framedCanvas(children, pageGuides = guides) {
    return (
      <div className="print-guide-stage" style={guidesVisible && bleedGuide ? {
        paddingTop: `${bleed}mm`,
        paddingBottom: `${bleed}mm`,
        paddingLeft: `${-bleedGuide.left}mm`,
        paddingRight: `${bleedGuide.right - canvasWidth}mm`,
      } : undefined}>
        <div className="print-artboard">
          {children}
          {guidesVisible && <PrintGuideOverlay guides={pageGuides} anchor={trim} />}
        </div>
      </div>
    )
  }
  function positionOnAxis(value, extent, pixels, axis, max = 100, pageGuides = guides) {
    if (!snap) return Math.max(0, Math.min(max, value))
    const mm = axis === 'x' ? canvasWidth : canvasHeight
    return snapToPrintGuide(value, extent, { mm, pixels }, pageGuides, axis, max)
  }
  async function refreshLayout() {
    const generation = ++sequence.current
    try {
      const data = await api(endpoint + '/layout')
      if (sequence.current === generation) {
        setLayout(data)
        setIndex((old) => Math.max(0, Math.min(old, data.count - 1)))
      }
    } catch (err) {
      if (sequence.current === generation) report(err)
    }
  }
  useEffect(() => {
    refreshLayout()
    return () => {
      sequence.current++
    }
  }, [endpoint])
  function tweak(key, value) {
    setDesign((previous) => ({ ...previous, [key]: value }))
  }
  function setPage(value, key = pageKey) {
    if (!key) return
    setDesign((prev) => ({
      ...prev,
      overrides: {
        ...prev.overrides,
        [key]: { ...prev.overrides[key], ...value },
      },
    }))
  }
  function setMaster(value) {
    setDesign((previous) => ({
      ...previous,
      masters: {
        ...previous.masters,
        [masterScope]: { ...previous.masters?.[masterScope], ...value },
      },
    }))
  }
  function saveLayout() {
    const name = layoutName.trim()
    if (!name || (design.savedLayouts || []).length >= 50) return
    tweak('savedLayouts', [
      ...(design.savedLayouts || []),
      {
        id: crypto.randomUUID(),
        name,
        panel: layoutPanel,
        layers: activeLayers.map((item) => ({ ...item, nextFrame: undefined })),
        css: compositionCss,
        builder: currentBuilder,
      },
    ])
    setLayoutName('')
  }
  function insertSavedLayout(id) {
    const preset = savedLayouts.find((item) => item.id === id)
    if (!preset) return
    if (preset.builder && currentBuilder) {
      report(
        new Error(
          'Choose an empty visual artboard to insert this saved layout.',
        ),
      )
      return
    }
    if (layerList.length + preset.layers.length > 50) {
      report(new Error('This composition can hold up to 50 elements.'))
      return
    }
    if (preset.builder) {
      if (mode === 'Cover')
        tweak('coverBuilders', {
          ...design.coverBuilders,
          [panel]: preset.builder,
        })
      else if (editingMaster) setMaster({ builder: preset.builder })
      else setPage({ builder: preset.builder })
    }
    if (preset.layers.length)
      insertLayers(
        preset.layers.map((item) => ({ ...item, id: crypto.randomUUID() })),
      )
    if (preset.css) {
      const css = [compositionCss, preset.css].filter(Boolean).join('\n')
      if (editingMaster) setMaster({ css })
      else setPage({ css })
    }
  }
  function setLayers(next) {
    if (mode === 'Cover') tweak('cover', next)
    else if (editingMaster) setMaster({ layers: next })
    else setPage({ layers: next })
  }
  function updateLayer(changes) {
    setLayers(
      layerList.map((item) =>
        item.id === selected ? { ...item, ...changes } : item,
      ),
    )
  }
  function removeLayer() {
    if (mode === 'Page composition') {
      setDesign((previous) => ({
        ...previous,
        overrides: Object.fromEntries(Object.entries(previous.overrides).map(([key, value]) => [
          key, { ...value, layers: (value.layers || [])
            .filter((item) => key !== pageKey || item.id !== selected)
            .map((item) => item.nextFrame === selected ? { ...item, nextFrame: undefined } : item) },
        ])),
      }))
    } else setLayers(layerList.filter((item) => item.id !== selected))
    setSelected('')
  }
  function makeLayer(kind, overrides = {}) {
    const spec = blocks[kind]
    return {
      id: globalThis.crypto.randomUUID(),
      kind,
      text: spec.text,
      asset: '',
      panel,
      x: 10,
      y: spec.y ?? 20,
      width: spec.width || 80,
      size: spec.size,
      height: spec.height,
      color: '#22231b',
      ...overrides,
    }
  }
  function insertLayers(items) {
    if (layerList.length + items.length > 50) {
      report(new Error('This composition can hold up to 50 elements.'))
      return
    }
    setLayers([...layerList, ...items])
    setSelected(items[0].id)
  }
  function addBlock(kind, position = {}) {
    if (!Object.hasOwn(blocks, kind) || kind === 'image') return
    insertLayers([makeLayer(kind, position)])
  }
  function framePoint(event) {
    const bounds = event.currentTarget.getBoundingClientRect()
    return {
      x: positionOnAxis((100 * (event.clientX - bounds.left)) / bounds.width, 0, bounds.width, 'x'),
      y: positionOnAxis((100 * (event.clientY - bounds.top)) / bounds.height, 0, bounds.height, 'y'),
    }
  }
  function frameBounds(event) {
    const origin = frameStart.current
    const point = framePoint(event)
    return {
      x: Math.min(origin.x, point.x),
      y: Math.min(origin.y, point.y),
      width: Math.abs(origin.x - point.x),
      height: Math.abs(origin.y - point.y),
    }
  }
  const frameTool = drawing && (
    <div
      className="frame-drawing"
      aria-label="Drag to draw a text frame"
      onPointerDown={(event) => {
        if (event.button !== 0) return
        frameStart.current = framePoint(event)
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        if (frameStart.current) setFrameRect(frameBounds(event))
      }}
      onPointerUp={(event) => {
        if (!frameStart.current) return
        const rect = frameBounds(event)
        frameStart.current = null
        setFrameRect(null)
        if (rect.width < 5 || rect.height < 4) return
        insertLayers([makeLayer('frame', rect)])
        setDrawing(false)
      }}
      onPointerCancel={() => {
        frameStart.current = null
        setFrameRect(null)
      }}
    >
      {frameRect && (
        <div
          className="frame-outline"
          style={{
            left: frameRect.x + '%',
            top: frameRect.y + '%',
            width: frameRect.width + '%',
            height: frameRect.height + '%',
          }}
        />
      )}
    </div>
  )
  function applyLayout(key) {
    const layout = pageLayouts[key]
    if (!layout) return
    insertLayers(
      layout.blocks.map(([kind, x, y, width, field]) =>
        makeLayer(kind, {
          x,
          y,
          width,
          ...(field && { text: book.meta[field] || blocks[kind].text }),
          ...(key === 'title' && { align: 'center' }),
          ...(key === 'spine' && { vertical: true, size: 11 }),
        }),
      ),
    )
  }
  function dropBlock(event) {
    const kind = event.dataTransfer.getData('application/x-book-block')
    if (!kind) return
    event.preventDefault()
    const bounds = event.currentTarget.getBoundingClientRect()
    const block = blocks[kind]
    if (!block) return
    const width = block.width || 80
    const height = block.height || 0
    addBlock(kind, {
      x: positionOnAxis((100 * (event.clientX - bounds.left)) / bounds.width, width, bounds.width, 'x', 100 - width),
      y: positionOnAxis((100 * (event.clientY - bounds.top)) / bounds.height, height, bounds.height, 'y', 95),
    })
  }
  function allowBlockDrop(event) {
    if (event.dataTransfer.types.includes('application/x-book-block'))
      event.preventDefault()
  }
  function useSavedDesign(saved, submitted) {
    setDesign((current) => {
      if (!submitted || current === submitted) return saved.design
      const newerEdits = Object.entries(current).filter(([key, value]) => value !== submitted[key])
      return { ...saved.design, ...Object.fromEntries(newerEdits) }
    })
    setBaseline({ design: saved.design, revision: saved.designRevision })
    setDesignConflict(false)
    update(saved)
  }
  async function saveDesign(next) {
    const changes = Object.fromEntries(Object.entries(next).filter(([key, value]) =>
      JSON.stringify(value) !== JSON.stringify(baseline.design[key])))
    try {
      return await api(endpoint + '/design', 'PATCH', { baseRevision: baseline.revision, changes })
    } catch (error) {
      if (error.status === 409) setDesignConflict(true)
      throw error
    }
  }
  async function reloadSavedDesign() {
    if (!window.confirm('Discard unsaved changes and reload the saved design?')) return
    try {
      const saved = await api(endpoint)
      useSavedDesign(saved)
      setWrap({ spine: saved.design.wrap?.spine || '', bleed: saved.design.wrap?.bleed ?? 0 })
      setBuilderOpen(false)
      setBuilderDirty(false)
      await refreshLayout()
    } catch (error) {
      report(error)
    }
  }
  const designConflictNotice = designConflict && (
    <div className="notice" role="status">
      A newer design was saved. Your draft is still open.{' '}
      <button type="button" onClick={reloadSavedDesign}>Reload saved design</button>
    </div>
  )
  async function commit() {
    if (saving) return
    setSaving(true)
    try {
      const next = await saveDesign(design)
      useSavedDesign(next, design)
      await refreshLayout()
      notify('Design saved')
    } catch (err) {
      report(err)
    } finally {
      setSaving(false)
    }
  }
  async function upload(e) {
    e.preventDefault()
    if (!file) return
    setUploading(true)
    try {
      if (file.size > 8e6) throw new Error('Image must be under 8 MB.')
      const source = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = () => reject(new Error('Could not read image.'))
        reader.readAsDataURL(file)
      })
      await api(endpoint + '/assets', 'POST', {
        name: file.name,
        alt,
        credit,
        data: source.split(',')[1],
      })
      update(await api(endpoint))
      setFile(null)
      setAlt('')
      setCredit('')
      e.target.reset()
      notify('Image added')
    } catch (err) {
      report(err)
    } finally {
      setUploading(false)
    }
  }
  function begin(e, item, pageIndex = index, pageGuides = guides) {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const bounds = e.currentTarget.closest('.layer-canvas').getBoundingClientRect()
    drag.current = {
      pageIndex,
      pageGuides,
      id: item.id,
      x: e.clientX,
      y: e.clientY,
      left: item.x,
      top: item.y,
      width: bounds.width,
      height: bounds.height,
      itemHeight: (100 * e.currentTarget.getBoundingClientRect().height) / bounds.height,
    }
    activatePage(pageIndex, item.id)
  }
  function move(e) {
    if (!drag.current) return
    const { id, x, y, left, top, width, height, itemHeight, pageIndex, pageGuides } = drag.current
    const key = layout?.pages[pageIndex]?.key
    const items = mode === 'Page composition' ? design.overrides[key]?.layers || [] : layerList
    const next = items.map((item) =>
      item.id === id
        ? {
            ...item,
            x: Number(positionOnAxis(
              left + ((e.clientX - x) * 100) / width, Number(item.width), width, 'x', 100, pageGuides,
            ).toFixed(2)),
            y: Number(positionOnAxis(
              top + ((e.clientY - y) * 100) / height, itemHeight, height, 'y', 100, pageGuides,
            ).toFixed(2)),
          }
        : item,
    )
    if (mode === 'Page composition') setPage({ layers: next }, key)
    else setLayers(next)
  }
  function reassign() {
    if (!overrideFrom || !pageKey) return
    const overrides = { ...design.overrides }
    overrides[pageKey] = overrides[overrideFrom]
    delete overrides[overrideFrom]
    tweak('overrides', overrides)
    setOverrideFrom('')
  }
  const iframe = (i) => (
    <iframe
      title={'Print page ' + (i + 1)}
      sandbox=""
      src={
        '/api' +
        endpoint +
        '/pages/' +
        i +
        '?revision=' +
        layout?.revision +
        (editingLayer ? '&layers=off' : '') +
        (editingMaster ? '&master=' + encodeURIComponent(masterScope) : '')
      }
      style={{
        width: book.design.width + 'mm',
        height: book.design.height + 'mm',
      }}
    />
  )
  function compositionCanvas(pageIndex) {
    const sheet = layout.pages[pageIndex]
    const active = pageIndex === index
    const scope = masterFor(design.masters, pageIndex, sheet.role, sheet.key.endsWith(':opener:0'))
    const visibleMaster = editingMaster ? master : design.masters?.[scope]
    const override = design.overrides[sheet.key]
    const ownLayers = editingMaster ? activeLayers : override?.layers || []
    const inherited = editingMaster ? [] : visibleMaster?.layers || []
    const defaultFolio = !visibleMaster?.hideFolio &&
      ![visibleMaster?.builder, editingMaster ? null : override?.builder].some((builder) =>
        builder?.html.includes('data-running="pageNumber"')) &&
      ![...inherited, ...ownLayers].some((item) => item.kind === 'pageNumber')
    const pageGuides = active ? guides : printGuides(book.design, canvasWidth, canvasHeight, {
      bleed, verso: pageIndex % 2 === 1,
    })
    return framedCanvas(
      <div className="layer-canvas"
        onDragOver={active ? allowBlockDrop : undefined}
        onDrop={active ? dropBlock : undefined}
        style={{ width: book.design.width + 'mm', height: book.design.height + 'mm' }}>
        {iframe(pageIndex)}
        {active && frameTool}
        {defaultFolio && <span className="canvas-folio">{pageIndex + 1}</span>}
        {inherited.map((item) => (
          <Layer key={'master-' + item.id} item={displayLayer(item, pageIndex)} book={book} inherited />
        ))}
        {ownLayers.map((item) => {
          const flowed = !editingMaster && threadedIds.has(item.id) ? threadPreview[item.id] : undefined
          const display = displayLayer(item, pageIndex)
          return <Layer key={item.id}
            item={flowed ? { ...display, text: flowed.text } : display}
            overset={flowed?.overflow}
            active={active && selected === item.id}
            book={book}
            begin={(event) => begin(event, item, pageIndex, pageGuides)}
            move={move}
            stop={() => { drag.current = null }}
            select={() => activatePage(pageIndex, item.id)}
          />
        })}
      </div>, pageGuides,
    )
  }
  async function saveBuilder(builder, name) {
    const nextDesign = { ...design }
    if (canCover) nextDesign.coverBuilders = { ...design.coverBuilders, [panel]: builder }
    else if (editingMaster) nextDesign.masters = {
      ...design.masters,
      [masterScope]: { ...master, builder },
    }
    else nextDesign.overrides = {
      ...design.overrides,
      [pageKey]: { ...pageDesign, builder },
    }
    if (name) {
      if (!builder.html.trim()) throw new Error('Add content before saving a layout.')
      if ((design.savedLayouts || []).length >= 50)
        throw new Error('This book can hold up to 50 saved layouts.')
      nextDesign.savedLayouts = [
        ...(design.savedLayouts || []),
        { id: crypto.randomUUID(), name, panel: layoutPanel, layers: [], css: '', builder },
      ]
    }
    const saved = await saveDesign(nextDesign)
    useSavedDesign(saved)
    setBuilderOpen(false)
    setBuilderDirty(false)
    await refreshLayout()
    notify(name ? 'Artboard and layout saved' : 'Artboard saved')
  }
  if (reviewOpen) return (
    <DesignReview book={book} layout={layout} api={api} onClose={() => setReviewOpen(false)}
      onApplied={(saved, target, action) => {
        if (action === 'accept' && !dirty) useSavedDesign(saved)
        else update(saved)
        setReviewOpen(false)
        void refreshLayout()
        notify(action === 'accept' ? 'Design applied' : 'Design rejected')
      }} />
  )
  if (builderOpen) {
    const width = canCover
      ? canvasWidth
      : design.width - design.inside - design.outside
    const height = canCover
      ? Number(design.height)
      : design.height - design.top - design.bottom
    const builderGuides = canCover ? guides : printGuides(
      design, Number(design.width), Number(design.height), { verso: index % 2 === 1 },
    )
    return (
      <section className="stage design-stage builder-stage">
        {designConflictNotice}
        <Suspense
          fallback={<p role="status">Loading visual layout builder…</p>}
        >
          <VisualLayoutBuilder
            book={{ ...book, design }}
            width={Math.max(1, width)}
            height={Math.max(1, height)}
            current={currentBuilder}
            panel={layoutPanel}
            master={editingMaster}
            reusableLayouts={savedLayouts.filter((item) => item.builder && !item.layers.length && !item.css)}
            layoutLimitReached={(design.savedLayouts || []).length >= 50}
            guides={builderGuides}
            guideAnchor={canCover ? trim : builderGuides.find((guide) => guide.kind === 'content')}
            guidesVisible={guidesVisible}
            onToggleGuides={toggleGuides}
            artboardLabel={canCover ? `Cover · ${panel}`
              : editingMaster ? `Master · ${masterScopes[masterScope]}` : `Print page ${index + 1}`}
            onSave={saveBuilder}
            onDirtyChange={setBuilderDirty}
            onClose={() => { setBuilderOpen(false); setBuilderDirty(false) }}
          />
        </Suspense>
      </section>
    )
  }
  return (
    <div className="stage design-stage">
      {designConflictNotice}
      {mode === 'Page composition' && stories.length > 0 &&
        <ThreadPreview frames={frames} stories={stories} width={book.design.width}
          height={book.design.height} onFit={setThreadPreview} />}
      <div className="stage-title">
        <div>
          <h1>Book layout</h1>
          <p>
            Compose the interior and cover, then proof the pages at print size.
          </p>
        </div>
        <div className="actions">
          <Button onClick={() => setReviewOpen(true)}>
            Design review
            {(book.designProposals || []).filter(({ status }) => status === 'pending').length > 0 &&
              <span className="count">{book.designProposals.filter(({ status }) => status === 'pending').length}</span>}
          </Button>
          <Button icon={Sparkles} onClick={() => setLauncherOpen(true)}>Start design brief</Button>
          {editingLayer && (
            <Button
              icon={LayoutTemplate}
              disabled={saving || (!canCover && !editingMaster && !pageKey)}
              onClick={() => setBuilderOpen(true)}
            >
              Visual Layout Builder
            </Button>
          )}
          <Button
            kind="primary"
            icon={Check}
            disabled={saving}
            onClick={commit}
          >
            {saving ? 'Saving…' : 'Save design'}
          </Button>
        </div>
      </div>
      {launcherOpen && (
        <Modal title="Start design brief" close={() => setLauncherOpen(false)}>
          <DesignLauncher book={book} pageNumber={index + 1} />
        </Modal>
      )}
      <div className="design-bar">
        <div className="segmented">
          {[
            'Interior',
            'Page composition',
            'Master pages',
            'Cover',
            'Assets',
          ].map((value) => (
            <button
              key={value}
              className={mode === value ? 'is-on' : ''}
              onClick={() => {
                setMode(value)
                setDrawing(false)
                setSelected('')
              }}
            >
              {value}
            </button>
          ))}
        </div>
        {mode === 'Page composition' && (
          <Button icon={Maximize2} aria-pressed={editSpread}
            onClick={() => setEditSpread(!editSpread)}>
            {editSpread ? 'Single page' : 'Edit facing pages'}
          </Button>
        )}
        {mode !== 'Assets' && mode !== 'Cover' && (
          <div className="actions">
            <button
              className="icon"
              aria-label="Previous page"
              disabled={index === 0}
              onClick={() => {
                setIndex(index - 1)
                setSelected('')
              }}
            >
              <ArrowLeft size={16} />
            </button>
            <span className="page-count">
              {layout?.count ? index + 1 : 0} / {layout?.count ?? '…'}
            </span>
            <button
              className="icon"
              aria-label="Next page"
              disabled={index + 1 >= (layout?.count || 0)}
              onClick={() => {
                setIndex(index + 1)
                setSelected('')
              }}
            >
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
      {mode === 'Assets' ? (
        <section className="card">
          <h2>Asset library</h2>
          <form onSubmit={upload}>
            <div className="form-grid">
              <label className="field">
                <span>Image file</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  required
                  onChange={(e) => setFile(e.target.files[0] || null)}
                />
              </label>
              <Field label="Alternative text" value={alt} onChange={setAlt} />
              <Field
                label="Source, licence, and credit"
                value={credit}
                onChange={setCredit}
              />
            </div>
            <Button kind="primary" icon={Upload} disabled={!file || uploading}>
              Upload image
            </Button>
          </form>
          <div className="asset-grid">
            {book.assets.map((item) => (
              <figure key={item.id}>
                <img
                  src={'/api' + endpoint + '/assets/' + item.id}
                  alt={item.alt}
                />
                <figcaption>
                  <strong>{item.name}</strong>
                  <small>{item.credit || 'No credit recorded'}</small>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : (
        <div className="design-grid">
          <div className="preview-area">
            {editingLayer && (canCover || layout?.count > 0) && guideBar}
            {canCover ? (
              <>
                <div className="segmented cover-tabs">
                  {['front', 'spine', 'back'].map((value) => (
                    <button
                      key={value}
                      className={panel === value ? 'is-on' : ''}
                      onClick={() => {
                        setPanel(value)
                        setSelected('')
                      }}
                    >
                      {value}
                    </button>
                  ))}
                </div>
                {framedCanvas(
                  <div
                    className="layer-canvas cover-canvas"
                    onDragOver={allowBlockDrop}
                    onDrop={dropBlock}
                    style={{
                      backgroundColor: design.designSystem?.paper,
                      width: canvasWidth + 'mm',
                      height: design.height + 'mm',
                    }}
                  >
                    {design.coverBuilders?.[panel]?.html && (
                      <iframe
                        title={'Cover layout: ' + panel}
                        sandbox=""
                        src={
                          '/api' +
                          endpoint +
                          '/cover-preview/' +
                          panel +
                          '?width=' +
                          canvasWidth +
                          '&updated=' +
                          encodeURIComponent(book.updated || '')
                        }
                        style={{
                          width: canvasWidth + 'mm',
                          height: design.height + 'mm',
                        }}
                      />
                    )}
                    {frameTool}
                    {activeLayers.map((item) => (
                      <Layer
                        key={item.id}
                        item={displayLayer(item)}
                        active={selected === item.id}
                        book={book}
                        begin={begin}
                        move={move}
                        stop={() => {
                          drag.current = null
                        }}
                        select={setSelected}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : layout?.count ? (
              <>
                {mode === 'Interior' ? (
                  <>
                    <div className="preview-controls">
                      <Button
                        icon={Maximize2}
                        onClick={() => setSpread(!spread)}
                      >
                        {spread ? 'Single page' : 'Spread view'}
                      </Button>
                    </div>
                    <div className="preview-spread">
                      {iframe(index)}
                      {spread && index + 1 < layout.count && iframe(index + 1)}
                    </div>
                  </>
                ) : (
                  mode === 'Page composition' && editSpread ? (
                    <div className="preview-spread">
                      {leftIndex < 0 && <div className="spread-blank" aria-hidden="true"
                        style={{ width: book.design.width + 'mm' }} />}
                      {spreadPages.map((pageIndex) => (
                        <section key={layout.pages[pageIndex].key} className="editable-sheet">
                          <button type="button" className="spread-page-select"
                            aria-pressed={pageIndex === index} onClick={() => activatePage(pageIndex)}>
                            Page {pageIndex + 1}
                          </button>
                          {compositionCanvas(pageIndex)}
                        </section>
                      ))}
                    </div>
                  ) : compositionCanvas(index)
                )}
              </>
            ) : (
              <p>Measuring manuscript pages…</p>
            )}
          </div>
          <aside className="card settings">
            <h2>
              {canCover
                ? 'Cover layers'
                : editingLayer
                  ? mode
                  : 'Print settings'}
            </h2>
            {editingLayer ? (
              <>
                {!canCover && !pageKey ? (
                  <p>Prepare the interior preview first.</p>
                ) : (
                  <>
                    {editingMaster && (
                      <div className="master-settings">
                        <label className="field">
                          <span>Master applies to</span>
                          <select
                            value={masterScope}
                            onChange={(event) => {
                              setMasterScope(event.target.value)
                              setSelected('')
                            }}
                          >
                            {Object.entries(masterScopes).map(([key, name]) => (
                              <option key={key} value={key}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="checks">
                          <input
                            type="checkbox"
                            checked={!!master && master.enabled !== false}
                            onChange={(event) =>
                              setMaster({ enabled: event.target.checked })
                            }
                          />{' '}
                          Apply this master
                        </label>
                        <label className="checks">
                          <input
                            type="checkbox"
                            checked={!!master?.hideFolio}
                            onChange={(event) =>
                              setMaster({ hideFolio: event.target.checked })
                            }
                          />{' '}
                          Hide default page number
                        </label>
                        <p>
                          Chapter openers take priority, then left or right
                          pages, then all pages.
                        </p>
                      </div>
                    )}
                    <div className="block-inserter">
                      <h3>Elements</h3>
                      <Button
                        icon={LayoutTemplate}
                        aria-pressed={drawing}
                        onClick={() => setDrawing(!drawing)}
                      >
                        {drawing ? 'Cancel frame' : 'Draw text frame'}
                      </Button>
                      <div className="block-tiles">
                        {Object.entries(blocks)
                          .filter(
                            ([key]) =>
                              key !== 'image' &&
                              (!canCover ||
                                ![
                                  'bookTitle',
                                  'sectionTitle',
                                  'pageNumber',
                                ].includes(key)),
                          )
                          .map(([key, spec]) => (
                            <button
                              key={key}
                              type="button"
                              draggable
                              onDragStart={(event) =>
                                event.dataTransfer.setData(
                                  'application/x-book-block',
                                  key,
                                )
                              }
                              onClick={() => addBlock(key)}
                            >
                              <Plus size={13} /> {spec.label}
                            </button>
                          ))}
                      </div>
                      <select
                        aria-label="Add image layer"
                        value=""
                        onChange={(e) => {
                          const img = book.assets.find(
                            (a) => a.id === e.target.value,
                          )
                          if (img)
                            insertLayers([
                              makeLayer('image', { asset: img.id }),
                            ])
                        }}
                      >
                        <option value="">Image layer</option>
                        {book.assets.map((img) => (
                          <option key={img.id} value={img.id}>
                            {img.name}
                          </option>
                        ))}
                      </select>
                      <h3>Layouts</h3>
                      <div className="block-tiles">
                        {Object.entries(pageLayouts)
                          .filter(
                            ([, template]) =>
                              template.panel === (canCover ? panel : 'page'),
                          )
                          .map(([key, template]) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => applyLayout(key)}
                            >
                              <LayoutTemplate size={13} /> {template.label}
                            </button>
                          ))}
                      </div>
                    </div>
                    <div className="saved-layouts">
                      <label className="field">
                        <span>Saved layouts</span>
                        <select
                          value=""
                          onChange={(event) =>
                            insertSavedLayout(event.target.value)
                          }
                        >
                          <option value="">Insert saved layout</option>
                          {savedLayouts.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <Field
                        label="Layout name"
                        value={layoutName}
                        onChange={setLayoutName}
                        maxLength={80}
                      />
                      <Button
                        disabled={
                          !layoutName.trim() ||
                          !(
                            activeLayers.length ||
                            compositionCss ||
                            currentBuilder
                          ) ||
                          (design.savedLayouts || []).length >= 50
                        }
                        onClick={saveLayout}
                      >
                        Save as layout
                      </Button>
                    </div>
                    <div className="layer-list">
                      {activeLayers.map((item) => (
                        <button
                          key={item.id}
                          className={selected === item.id ? 'selected' : ''}
                          onClick={() => setSelected(item.id)}
                        >
                          {item.asset
                            ? book.assets.find((a) => a.id === item.asset)?.name
                            : (mode === 'Page composition' && frameLabels.get(item.id)) ||
                              item.text.slice(0, 35) ||
                              blocks[item.kind]?.label ||
                              'Text'}
                        </button>
                      ))}
                    </div>
                    {layer && (
                      <>
                        {threadFrame && (
                          <div className="thread-controls">
                            {previousFrame && <Button onClick={() => activatePage(previousFrame.pageIndex, previousFrame.id)}>
                              Previous frame · {previousFrame.label}
                            </Button>}
                            <label className="field">
                              <span>Next text frame</span>
                              <select value={layer.nextFrame || ''}
                                onChange={(event) => updateLayer({ nextFrame: event.target.value })}>
                                <option value="">End of story</option>
                                {layer.nextFrame && !nextFrames.some(({ id }) => id === layer.nextFrame) &&
                                  <option value={layer.nextFrame}>Unavailable frame</option>}
                                {nextFrames.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                              </select>
                            </label>
                            {nextFrame && <Button onClick={() => activatePage(nextFrame.pageIndex, nextFrame.id)}>
                              Go to {nextFrame.label}
                            </Button>}
                            {!nextFrames.length && !layer.nextFrame && <p>Add an empty text frame to continue the story.</p>}
                            {invalid.includes(layer.id) && <p role="status">Choose a valid next frame.</p>}
                            {threadedIds.has(layer.id) && threadPreview[layer.id]?.overflow && <p role="status">Text overflows this frame.</p>}
                          </div>
                        )}
                        {!previousFrame && !layer.asset &&
                          ![
                            'divider',
                            'bookTitle',
                            'sectionTitle',
                            'pageNumber',
                          ].includes(layer.kind) && (
                            <Field
                              label={threadFrame && layer.nextFrame ? 'Story text' : 'Text'}
                              aria-label="Element text"
                              area
                              rows={threadFrame ? 5 : 2}
                              maxLength={threadFrame ? maxFrameStoryLength : 3000}
                              value={layer.text}
                              onChange={(value) => updateLayer({ text: value })}
                            />
                          )}
                        <div className="form-grid">
                          {[
                            ['x', 'Left (%)'],
                            ['y', 'Top (%)'],
                            ['width', 'Width (%)'],
                            ['size', 'Font (pt)'],
                            ...(layer.kind === 'frame'
                              ? [['height', 'Height (%)']]
                              : []),
                          ].map(([key, label]) => (
                            <Field
                              key={key}
                              type="number"
                              label={label}
                              value={layer[key]}
                              onChange={(value) =>
                                updateLayer({ [key]: Number(value) })
                              }
                            />
                          ))}
                        </div>
                        {!layer.asset && (
                          <Field
                            label="Text colour"
                            type="color"
                            value={layer.color}
                            onChange={(value) => updateLayer({ color: value })}
                          />
                        )}
                        {!layer.asset && layer.kind !== 'divider' && (
                          <label className="field">
                            <span>Text alignment</span>
                            <select
                              value={
                                layer.align ||
                                blocks[layer.kind]?.align ||
                                'left'
                              }
                              onChange={(event) =>
                                updateLayer({ align: event.target.value })
                              }
                            >
                              <option value="left">Left</option>
                              <option value="center">Center</option>
                              <option value="right">Right</option>
                            </select>
                          </label>
                        )}
                        <Button
                          onClick={() =>
                            insertLayers([
                              {
                                ...layer,
                                nextFrame: undefined,
                                id: globalThis.crypto.randomUUID(),
                                y: Math.min(95, layer.y + 4),
                              },
                            ])
                          }
                        >
                          Duplicate
                        </Button>
                        <Button
                          onClick={removeLayer}
                        >
                          Remove layer
                        </Button>
                      </>
                    )}
                    {!canCover && (
                      <>
                        <CodeEditor
                          key={editingMaster ? masterScope : pageKey}
                          language="css"
                          label={editingMaster ? 'Master CSS' : 'Page CSS'}
                          value={
                            (editingMaster ? master?.css : pageDesign.css) || ''
                          }
                          onChange={(value) =>
                            editingMaster
                              ? setMaster({ css: value })
                              : setPage({ css: value })
                          }
                          onSave={commit}
                        />
                        {!editingMaster && orphaned.length > 0 && (
                          <>
                            <label className="field">
                              <span>Displaced layouts</span>
                              <select
                                value={overrideFrom}
                                onChange={(e) =>
                                  setOverrideFrom(e.target.value)
                                }
                              >
                                <option value="">Choose a layout</option>
                                {orphaned.map((key) => (
                                  <option key={key}>{key}</option>
                                ))}
                              </select>
                            </label>
                            <Button
                              disabled={
                                !overrideFrom ||
                                Boolean(design.overrides[pageKey])
                              }
                              onClick={reassign}
                            >
                              Move layout to this page
                            </Button>
                          </>
                        )}
                      </>
                    )}
                  </>
                )}
                {canCover && (
                  <section className="wrap-settings">
                    <h3>Print wrap</h3>
                    <p>
                      Use the spine and bleed from your printer’s template for
                      the current interior.
                    </p>
                    <div className="form-grid">
                      <Field
                        label="Spine (mm)"
                        type="number"
                        min="0"
                        step=".01"
                        value={wrap.spine}
                        onChange={(value) => setWrap({ ...wrap, spine: value })}
                      />
                      <Field
                        label="Bleed (mm)"
                        type="number"
                        min="0"
                        step=".01"
                        value={wrap.bleed}
                        onChange={(value) => setWrap({ ...wrap, bleed: value })}
                      />
                    </div>
                    <Button
                      disabled={!wrap.spine || !layout || saving || dirty}
                      onClick={async () => {
                        try {
                          const next = await api(endpoint + '/wrap', 'POST', {
                            spine: Number(wrap.spine),
                            bleed: Number(wrap.bleed),
                          })
                          useSavedDesign(next)
                          notify('Wrap dimensions confirmed')
                        } catch (err) {
                          report(err)
                        }
                      }}
                    >
                      Confirm wrap dimensions
                    </Button>
                    <small>
                      {book.design.wrap?.revision === layout?.revision && layout
                        ? 'Confirmed for ' + layout.count + ' pages'
                        : 'Awaiting confirmation for this interior'}
                    </small>
                  </section>
                )}
              </>
            ) : (
              <>
                <label className="field">
                  <span>Interior style</span>
                  <select
                    value={design.theme || ''}
                    onChange={(event) => {
                      const next = event.target.value
                      setDesign((previous) => ({
                        ...previous,
                        ...bookTemplates[next]?.type,
                        theme: next,
                      }))
                    }}
                  >
                    <option value="">Custom</option>
                    {Object.entries(bookTemplates).map(([key, item]) => (
                      <option key={key} value={key}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
                {bookTemplates[design.theme] && (
                  <p className="template-summary">
                    {bookTemplates[design.theme].description}
                  </p>
                )}
                <BookDesignSystem value={design.designSystem}
                  onChange={(value) => tweak('designSystem', value)} />
                <ChapterTheme value={design.chapterTheme} onChange={(value) => tweak('chapterTheme', value)}
                  presets={design.chapterThemes || []} onPresets={(value) => tweak('chapterThemes', value)} />
                <ManuscriptStyles styles={design.manuscriptStyles || []}
                  onChange={(value) => tweak('manuscriptStyles', value)} />
                <div className="form-grid">
                  {[
                    ['width', 'Trim width (mm)'],
                    ['height', 'Trim height (mm)'],
                    ['top', 'Top (mm)'],
                    ['bottom', 'Bottom (mm)'],
                    ['inside', 'Inside (mm)'],
                    ['outside', 'Outside (mm)'],
                    ['size', 'Font size (pt)'],
                    ['leading', 'Line height'],
                  ].map(([key, label]) => (
                    <Field
                      key={key}
                      type="number"
                      step="0.1"
                      label={label}
                      value={design[key]}
                      onChange={(value) => tweak(key, value)}
                    />
                  ))}
                </div>
                <div className="form-grid">
                  <label className="field">
                    <span>Text columns</span>
                    <select
                      value={design.columns || 1}
                      onChange={(event) =>
                        tweak('columns', Number(event.target.value))
                      }
                    >
                      <option value={1}>One column</option>
                      <option value={2}>Two columns</option>
                    </select>
                  </label>
                  {design.columns === 2 && (
                    <Field
                      label="Column gap (mm)"
                      type="number"
                      min="3"
                      max="25"
                      value={design.columnGap || 6}
                      onChange={(value) => tweak('columnGap', value)}
                    />
                  )}
                </div>
                <Field
                  label="Body typeface"
                  value={design.font}
                  onChange={(value) => tweak('font', value)}
                />
                <CodeEditor
                  language="css"
                  label="Shared print CSS"
                  value={design.css}
                  onChange={(value) => tweak('css', value)}
                  onSave={commit}
                />
                <details>
                  <summary>CSS selectors</summary>
                  <p>
                    <code>.page</code> is the print sheet, <code>.flow</code>{' '}
                    holds the manuscript, and <code>.folio</code> is the page
                    number. Use page CSS for individual sheets.
                  </p>
                </details>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
function Layer({ item, active, book, begin, move, stop, select, inherited, overset }) {
  const frame = useRef(null)
  const [overflow, setOverflow] = useState(false)
  useEffect(() => {
    const node = frame.current
    if (!node || item.kind !== 'frame') return
    const measure = () => {
      const box = node.getBoundingClientRect()
      const canvas = node.parentElement.getBoundingClientRect()
      setOverflow(
        node.scrollHeight > node.clientHeight + 1 ||
          node.scrollWidth > node.clientWidth + 1 ||
          box.bottom > canvas.bottom + 1 ||
          box.right > canvas.right + 1,
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [item.kind, item.text, item.width, item.height, item.size, item.x, item.y])
  const image = book.assets.find((x) => x.id === item.asset)
  const content = image ? (
    <img
      draggable={false}
      src={'/api' + path(book) + '/assets/' + item.asset}
      alt={image.alt}
    />
  ) : (
    item.text
  )
  if (inherited)
    return (
      <div
        ref={frame}
        className={
          'art-layer inherited-layer' + (item.kind === 'frame' ? ' art-text-frame' : '') +
          (overflow ? ' frame-overflow' : '')
        }
        style={blockStyle(item)}
      >
        {content}
      </div>
    )
  return (
    <button
      ref={frame}
      className={
        'art-layer ' +
        (active ? 'active' : '') +
        (item.kind === 'frame' ? ' art-text-frame' : '') +
        (overflow || overset ? ' frame-overflow' : '')
      }
      title={overflow || overset ? 'Text frame overflow' : undefined}
      aria-label={
        image?.name || item.text || blocks[item.kind]?.label || 'Text layer'
      }
      onPointerDown={(e) => begin(e, item)}
      onPointerMove={move}
      onPointerUp={stop}
      onPointerCancel={stop}
      onClick={() => select(item.id)}
      style={blockStyle(item)}
    >
      {item.kind === 'frame' ? <span>{content}</span> : content}
    </button>
  )
}
const exportsInfo = [
  ['omega', 'Omega project ZIP', 'A portable source package with the current reading order and saved manuscript edits.'],
  [
    'html',
    'Editable HTML',
    'Standalone print pages, chapter HTML, CSS, and linked assets.',
  ],
  ['docx', 'Microsoft Word', 'Editable manuscript with chapter headings, text, and notes.'],
  ['pdf', 'Interior PDF proof', 'Typeset pages at the selected trim size.'],
  [
    'epub',
    'Reflowable EPUB',
    'Semantic chapter text and navigation for ebook readers.',
  ],
  ['cover', 'Front cover JPEG', 'A full-resolution image of the front cover.'],
  [
    'wrap',
    'Print wrap PDF proof',
    'Back, spine, and front using confirmed printer dimensions.',
  ],
  [
    'kdp',
    'KDP package',
    'Interior proof, EPUB, available cover files, metadata, and preflight.',
  ],
  [
    'notion',
    'Notion Press package',
    'Interior proof, available cover files, metadata, and preflight.',
  ],
]
function EbookPreview({ book }) {
  const [chapter, setChapter] = useState(book.chapters[0]?.id || '')
  const [device, setDevice] = useState('phone')
  const [scale, setScale] = useState(100)
  const sizes = { phone: [360, 620], reader: [450, 650], tablet: [720, 630] }
  const [width, height] = sizes[device]
  if (!chapter) return null
  return (
    <details className="card ebook-preview">
      <summary>Ebook preview</summary>
      <div className="form-grid">
        <label className="field">
          <span>Preview chapter</span>
          <select value={chapter} onChange={(event) => setChapter(event.target.value)}>
            {book.chapters.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Device width</span>
          <select value={device} onChange={(event) => setDevice(event.target.value)}>
            <option value="phone">Phone · 360 px</option>
            <option value="reader">E-reader · 450 px</option>
            <option value="tablet">Tablet · 720 px</option>
          </select>
        </label>
        <label className="field">
          <span>Text size · {scale}%</span>
          <input type="range" min="75" max="200" step="5" value={scale}
            onChange={(event) => setScale(Number(event.target.value))} />
        </label>
      </div>
      <iframe title="Reflowable ebook preview" sandbox="" loading="lazy"
        style={{ width, height }} src={'/api' + path(book) + '/ebook-preview/' + chapter + '?scale=' + scale} />
    </details>
  )
}

function Publish({ book, report }) {
  const [layout, setLayout] = useState(null)
  const [platform, setPlatform] = useState(
    book.meta.destinations[0] === 'Notion Press' ? 'notion' : 'kdp',
  )
  const [busy, setBusy] = useState('')
  const [proofJobs, setProofJobs] = useState([])
  const [requesting, setRequesting] = useState(false)
  useEffect(() => {
    let alive = true
    setLayout(null)
    api(path(book) + '/layout?platform=' + platform)
      .then((data) => {
        if (alive) setLayout(data)
      })
      .catch(report)
    return () => {
      alive = false
    }
  }, [book.id, platform])
  useEffect(() => {
    let active = true
    let timer
    async function refreshProofs() {
      try {
        const jobs = await api(path(book) + '/proofs')
        if (active) setProofJobs(jobs)
      } catch (error) {
        if (active) report(error)
        return
      }
      if (active) timer = setTimeout(refreshProofs, 3000)
    }
    void refreshProofs()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [book.id])
  async function queueProof() {
    setRequesting(true)
    try {
      await api(path(book) + '/proofs', 'POST', { platform })
      setProofJobs(await api(path(book) + '/proofs'))
    } catch (error) {
      report(error)
    } finally {
      setRequesting(false)
    }
  }
  async function download(format) {
    setBusy(format)
    try {
      const reply = await fetch('/api' + path(book) + '/export/' + format)
      if (!reply.ok) {
        const error = await reply.json().catch(() => ({}))
        throw new Error(error.error || 'Export failed.')
      }
      const filename =
        reply.headers
          .get('content-disposition')
          ?.match(/filename="([^"]+)"/)?.[1] || 'book-' + format
      const url = URL.createObjectURL(await reply.blob())
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
    } catch (err) {
      report(err)
    } finally {
      setBusy('')
    }
  }
  return (
    <div className="stage">
      <div className="stage-title">
        <div>
          <h1>Prepare your edition</h1>
          <p>Download production files for your chosen publishing platform.</p>
        </div>
      </div>
      <EbookPreview book={book} />
      <section className="card preflight">
        <div className="card-head">
          <h2>Edition preflight</h2>
          <select
            aria-label="Publishing platform"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
          >
            <option value="kdp">KDP</option>
            <option value="notion">Notion Press</option>
          </select>
        </div>
        {layout ? (
          <>
            <div className="preflight-stats">
              <span>
                <FileText size={16} />
                {layout.count} pages
              </span>
              <span>
                {book.design.width} × {book.design.height} mm
              </span>
            </div>
            <ul>
              {layout.preflight.slice(3).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        ) : (
          <p>Checking the current interior…</p>
        )}
      </section>
      <section className="card">
        <div className="card-head">
          <h2>Proof requests</h2>
          <Button icon={FileText} disabled={requesting} onClick={queueProof}>
            Request PDF proof
          </Button>
        </div>
        {proofJobs.length ? (
          <div className="history-list">
            {proofJobs.map((job) => (
              <div key={job.id}>
                <span>
                  <strong>
                    {job.platform === 'notion' ? 'Notion Press' : 'KDP'} ·{' '}
                    {job.status}
                  </strong>
                  <small>
                    {date(job.created)}
                    {job.error ? ' · ' + job.error : ''}
                  </small>
                </span>
                {job.downloadPath && (
                  <a className="button" href={job.downloadPath} download>
                    Download proof
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p>Proofs requested here or from ChatGPT appear in this list.</p>
        )}
      </section>
      <div className="export-grid">
        {(book.omega
          ? [['omega-original', 'Original Omega package', 'Download the source ZIP exactly as it was uploaded.'], ...exportsInfo]
          : exportsInfo).map(([key, title, desc]) => (
          <section className="card export-card" key={key}>
            <FileText size={20} />
            <h2>{title}</h2>
            <p>{desc}</p>
            <Button
              icon={Download}
              onClick={() => download(key)}
              disabled={
                Boolean(busy) ||
                (key === 'wrap' &&
                  (!layout ||
                    book.design.wrap?.revision !== layout.revision)) ||
                (key === 'cover' && !hasFrontCover(book.design))
              }
            >
              {busy === key ? 'Preparing…' : 'Download'}
            </Button>
          </section>
        ))}
      </div>
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
