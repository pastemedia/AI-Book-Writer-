import { useEffect, useRef, useState } from 'react'
import {
  bookLanguages,
  pramukhLanguages,
  scriptKeys,
} from '../shared/indic-languages.js'

const sdkUnavailable = {
  missing:
    'The Pramukh SDK is awaiting installation. You can type or paste Unicode here, or open the vendor typing page.',
  invalid:
    'The configured Pramukh files could not be loaded. Unicode input is available.',
}
const fallbackLinks = {
  'mni-Mtei': 'https://www.pramukhime.com/type/meitei',
  'mni-Beng': 'https://www.pramukhime.com/type/bengali',
}

export default function IndicTyping({ language, onInsert }) {
  const [mode, setMode] = useState(
    language?.toLowerCase() === 'mni-beng' ? 'mni-Beng' : 'mni-Mtei',
  )
  const [sdk, setSdk] = useState(null)
  const [text, setText] = useState('')
  const [channelId] = useState(() => crypto.randomUUID())
  const input = useRef(null)
  const palette = scriptKeys[mode]
  const vendor =
    mode === 'mni-Mtei'
      ? 'meitei'
      : Object.hasOwn(pramukhLanguages, mode)
        ? mode
        : null
  const sdkActive = Boolean(vendor && sdk?.status === 'configured')
  const padUrl = sdkActive
    ? '/api/typing/pramukh/pad?' +
      new URLSearchParams({ mode: vendor, channel: channelId })
    : null
  useEffect(() => {
    const abort = new AbortController()
    fetch('/api/typing/pramukh', { signal: abort.signal })
      .then((response) => {
        if (!response.ok) throw new Error('SDK availability check failed')
        return response.json()
      })
      .then(setSdk)
      .catch((error) => {
        if (error.name !== 'AbortError') setSdk({ status: 'invalid' })
      })
    return () => abort.abort()
  }, [])
  useEffect(() => {
    if (!padUrl || typeof BroadcastChannel !== 'function') return
    const channel = new BroadcastChannel('book-ime:' + channelId)
    channel.onmessage = (event) => {
      const value = event.data
      if (typeof value === 'string' && value.trim() && value.length <= 50000)
        onInsert(value)
    }
    return () => channel.close()
  }, [padUrl, channelId, onInsert])
  function add(character) {
    const field = input.current
    if (!field) return
    const { selectionStart, selectionEnd } = field
    setText(
      text.slice(0, selectionStart) + character + text.slice(selectionEnd),
    )
    requestAnimationFrame(() => {
      field.focus()
      field.setSelectionRange(
        selectionStart + character.length,
        selectionStart + character.length,
      )
    })
  }
  const platformLink =
    fallbackLinks[mode] || 'https://www.pramukhime.com/type/' + mode
  return (
    <div className="indic-typing">
      <label className="field">
        <span>Typing language or script</span>
        <select value={mode} onChange={(event) => setMode(event.target.value)}>
          {Object.entries(bookLanguages).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
          <optgroup label="Other Pramukh languages">
            {Object.entries(pramukhLanguages)
              .filter(([key]) => key !== 'meitei')
              .map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
          </optgroup>
        </select>
      </label>
      {padUrl && (
        <p>
          <a
            className="button"
            href={padUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Pramukh typing pad
          </a>
        </p>
      )}
      <p>
        {mode === 'mni-Beng'
          ? 'Use the Bengali-script keyboard below or paste Unicode. Pramukh’s Bishnupriya mode is provided separately.'
          : sdkUnavailable[sdk?.status]}
      </p>
      <label className="field">
        <span>Text to insert</span>
        <textarea
          ref={input}
          rows={4}
          value={text}
          lang={palette ? mode : undefined}
          onChange={(event) => setText(event.target.value)}
        />
      </label>
      {palette && (
        <div className="script-keys" aria-label="Script keyboard">
          {palette
            .flatMap((row) => [...row])
            .map((character) => (
              <button
                type="button"
                key={character}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => add(character)}
              >
                {character}
              </button>
            ))}
        </div>
      )}
      <div className="typing-actions">
        <a href={platformLink} target="_blank" rel="noreferrer">
          Open Pramukh Type Online
        </a>
        <button
          type="button"
          className="button primary"
          disabled={!text.trim()}
          onClick={() => onInsert(text)}
        >
          Insert text
        </button>
      </div>
    </div>
  )
}
