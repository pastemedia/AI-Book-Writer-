import { useState } from 'react'
import { alignments, manuscriptStyleCss, manuscriptStyleLimit } from '../shared/manuscript-styles.js'

export default function ManuscriptStyles({ styles, onChange }) {
  const [selected, setSelected] = useState('')
  const style = styles.find(({ id }) => id === selected)
  function update(changes) {
    onChange(styles.map((item) => item.id === selected ? { ...item, ...changes } : item))
  }
  function add(kind) {
    const id = crypto.randomUUID()
    const label = kind === 'paragraph' ? 'Paragraph style' : 'Character style'
    let name = label
    for (let n = 2; styles.some((item) => item.name === name); n++) name = label + ' ' + n
    onChange([...styles, { id, kind, name }])
    setSelected(id)
  }
  return (
    <details className="chapter-theme manuscript-style-settings">
      <summary>Manuscript styles</summary>
      <div className="actions">
        <button className="button" type="button" disabled={styles.length >= manuscriptStyleLimit}
          onClick={() => add('paragraph')}>New paragraph style</button>
        <button className="button" type="button" disabled={styles.length >= manuscriptStyleLimit}
          onClick={() => add('character')}>New character style</button>
      </div>
      {styles.length > 0 && (
        <label className="field">
          <span>Edit style</span>
          <select aria-label="Edit style" value={selected} onChange={(event) => setSelected(event.target.value)}>
            <option value="">Choose a style</option>
            {styles.map(({ id, kind, name }) => <option key={id} value={id}>{name} · {kind}</option>)}
          </select>
        </label>
      )}
      {style && <>
        <div className="manuscript-style-sample">
          <style>{manuscriptStyleCss([style], '.manuscript-style-sample')}</style>
          <p data-paragraph-style={style.kind === 'paragraph' ? selected : undefined}>
            <span data-character-style={style.kind === 'character' ? selected : undefined}>
              Follow the story from one page to the next.
            </span>
          </p>
        </div>
        <label className="field">
          <span>Style name</span>
          <input value={style.name} maxLength={80} onChange={(event) => update({ name: event.target.value })}
            onBlur={() => {
              if (!style.name.trim()) update({ name: style.kind === 'paragraph' ? 'Paragraph style' : 'Character style' })
            }} />
        </label>
        <div className="form-grid">
          <label className="field">
            <span>Size (pt)</span>
            <input type="number" min="6" max="100" step=".5" placeholder="Inherit"
              value={style.size ?? ''} onChange={(event) => update({ size: event.target.value })} />
          </label>
          <label className="field">
            <span>Text colour</span>
            <input type="color" value={style.color || '#28271f'}
              onChange={(event) => update({ color: event.target.value })} />
          </label>
          {style.kind === 'paragraph' && <>
            <label className="field">
              <span>Alignment</span>
              <select aria-label="Alignment" value={style.align || ''} onChange={(event) => update({ align: event.target.value })}>
                <option value="">Inherit</option>
                {alignments.map((align) => <option key={align}>{align}</option>)}
              </select>
            </label>
            {[['spacing', 'Space after (pt)'], ['indent', 'First-line indent (pt)']].map(([key, label]) => (
              <label className="field" key={key}>
                <span>{label}</span>
                <input type="number" min="0" max="72" step=".5" placeholder="Inherit"
                  value={style[key] ?? ''} onChange={(event) => update({ [key]: event.target.value })} />
              </label>
            ))}
          </>}
        </div>
        <div className="checks">
          {['bold', 'italic'].map((key) => (
            <label key={key}>
              <input type="checkbox" checked={!!style[key]}
                onChange={(event) => update({ [key]: event.target.checked })} />
              {key === 'bold' ? 'Bold' : 'Italic'}
            </label>
          ))}
        </div>
        <div className="actions">
          <button className="button" type="button" disabled={!style.color}
            onClick={() => update({ color: undefined })}>Use inherited colour</button>
          <button className="button" type="button" onClick={() => {
            if (!window.confirm('Delete this style? Text that uses it will use inherited formatting.')) return
            onChange(styles.filter(({ id }) => id !== selected))
            setSelected('')
          }}>Delete style</button>
        </div>
      </>}
    </details>
  )
}
