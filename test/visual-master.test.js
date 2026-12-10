import assert from 'node:assert/strict'
import test from 'node:test'
import { designSettings } from '../server/books.js'

test('visual master source is sanitized and remains editable after saving', () => {
  const design = designSettings({
    masters: {
      opener: {
        builder: {
          html: '<p id="running" data-running="pageNumber" onclick="alert(1)">Page number</p>',
          css: '#running { position: absolute; bottom: 0; }',
        },
      },
    },
  })
  const master = design.masters.opener
  assert.equal(master.enabled, true)
  assert.equal(master.builder.html, '<p id="running" data-running="pageNumber">Page number</p>')
  assert.equal(master.builder.project.pages[0].component, master.builder.html)
  assert.equal(master.builder.project.pages[0].styles, master.builder.css)
})
