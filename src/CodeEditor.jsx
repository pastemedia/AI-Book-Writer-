import { useEffect, useRef } from 'react'
import { basicSetup } from 'codemirror'
import { css } from '@codemirror/lang-css'
import { html } from '@codemirror/lang-html'
import { Annotation, Transaction } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'

const externalUpdate = Annotation.define()

export default function CodeEditor({ language, label, value, onChange, onSave }) {
  const container = useRef(null)
  const view = useRef(null)
  const values = useRef({ value, onChange, onSave })
  values.current = { value, onChange, onSave }

  useEffect(() => {
    const editor = new EditorView({
      doc: values.current.value ?? '',
      parent: container.current,
      extensions: [
        basicSetup,
        language === 'css' ? css() : html(),
        EditorView.contentAttributes.of({
          'aria-label': label,
          spellcheck: 'false',
          autocapitalize: 'off',
        }),
        keymap.of([{
          key: 'Mod-s',
          run() {
            if (!values.current.onSave) return false
            void values.current.onSave()
            return true
          },
        }]),
        EditorView.updateListener.of(update => {
          if (update.docChanged && !update.transactions.some(tr => tr.annotation(externalUpdate))) {
            values.current.onChange(update.state.doc.toString())
          }
        }),
      ],
    })
    view.current = editor
    return () => {
      editor.destroy()
      view.current = null
    }
  }, [language, label])

  useEffect(() => {
    const editor = view.current
    const next = value ?? ''
    if (editor && editor.state.doc.toString() !== next) {
      editor.dispatch({
        changes: { from: 0, to: editor.state.doc.length, insert: next },
        annotations: [externalUpdate.of(true), Transaction.addToHistory.of(false)],
      })
    }
  }, [value])

  return (
    <div className={'code-editor code-editor-' + language}>
      <div className="code-editor-bar">
        <span>{label}</span>
        <kbd>Ctrl/⌘ + F</kbd>
      </div>
      <div ref={container} />
    </div>
  )
}
