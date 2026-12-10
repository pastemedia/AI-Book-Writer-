import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

const CodeEditor = lazy(() => import('./CodeEditor.jsx'))
const format = 'abw-artboard-v1'

export default function ArtboardSource({ bookId, source, onLoad, onClose }) {
  const dialog = useRef(null)
  const [value, setValue] = useState(source)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [formatName, setFormatName] = useState('html')
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  async function importFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > 4000000) {
      setError('Choose a source file under 4 MB.')
      return
    }
    try {
      const text = await file.text()
      if (/\.html?$/i.test(file.name)) {
        const document = new DOMParser().parseFromString(text, 'text/html')
        const styles = [...document.querySelectorAll('style')]
        const css = styles.map((style) => style.textContent).join('\n')
        for (const style of styles) style.remove()
        setValue({ html: document.body.innerHTML, css })
      } else {
        const data = JSON.parse(text)
        if (data?.format !== format || typeof data.html !== 'string' || typeof data.css !== 'string')
          throw new Error('Choose an AI Book Writer artboard JSON file or an HTML file.')
        setValue({ html: data.html, css: data.css })
      }
      setError('')
      setFormatName('html')
    } catch (err) {
      setError(err.message)
    }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ format, ...value }, null, 2)], {
      type: 'application/json',
    }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'artboard.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  async function load() {
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/books/' + bookId + '/artboard-source', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(value),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'The source could not be loaded.')
      onLoad(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <dialog ref={dialog} className="modal artboard-source-dialog" aria-label="Artboard source"
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose() }}>
      <header>
        <h2>Artboard source</h2>
        <button type="button" className="icon" aria-label="Close source" disabled={busy}
          onClick={onClose}><X size={19} /></button>
      </header>
      <p>Edit HTML and CSS, or open an artboard source file. Images use this book’s asset library.</p>
      {error && <p className="notice" role="alert">{error}</p>}
      <fieldset className="artboard-source-fields" disabled={busy}>
        <label className="field"><span>Open source file</span>
          <input type="file" accept=".html,.htm,.json,text/html,application/json" onChange={importFile} />
        </label>
        <div className="segmented" role="group" aria-label="Source language">
          {['html', 'css'].map((language) => (
            <button type="button" key={language} aria-pressed={formatName === language}
              className={formatName === language ? 'is-on' : ''}
              onClick={() => setFormatName(language)}>{language.toUpperCase()}</button>
          ))}
        </div>
        <Suspense fallback={<p role="status">Loading source editor…</p>}>
          <CodeEditor key={formatName} language={formatName} label={formatName.toUpperCase() + ' source'}
            value={value[formatName]} onChange={(next) => setValue((old) => ({ ...old, [formatName]: next }))} />
        </Suspense>
      </fieldset>
      <footer className="actions">
        <button type="button" className="button" disabled={busy} onClick={download}>Download source</button>
        <button type="button" className="button primary" disabled={busy || !value.html.trim()}
          onClick={load}>{busy ? 'Checking source…' : 'Load in editor'}</button>
      </footer>
    </dialog>
  )
}
