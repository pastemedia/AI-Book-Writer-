import assert from 'node:assert/strict'
import test from 'node:test'
import { prepareArtboardSource } from '../server/artboard-source.js'

test('artboard source import preserves inline design as editable CSS and strips executable HTML', () => {
  const result = prepareArtboardSource({
    html: '<section style="padding: 12px"><h1 onclick="unsafe()">Book title</h1><script>unsafe()</script></section>',
    css: 'h1{color:#344435}',
  })
  assert.match(result.html, /<section class="abw-source-1"><h1>Book title<\/h1><\/section>/)
  assert.doesNotMatch(result.html, /unsafe/)
  assert.match(result.css, /\.abw-source-1\{padding: 12px\}/)
  assert.match(result.css, /h1\{color:#344435\}/)
})

test('source import rejects CSS URLs and attempts to break out of an inline declaration', () => {
  assert.throws(() => prepareArtboardSource({
    html: '<p style="background:url(https://example.com/photo.jpg)">Text</p>', css: '',
  }), /asset library/)
  assert.throws(() => prepareArtboardSource({
    html: '<p style="color:green} body { opacity:0">Text</p>', css: '',
  }), /declarations only/)
})
