import assert from 'node:assert/strict'
import test from 'node:test'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { registerSkillWorkflows, skillInstructions } from '../server/mcp-skills.js'

test('MCP clients can discover and read bundled skills, references, and guided prompts', async () => {
  const server = new McpServer({ name: 'test-server', version: '1.0.0' }, {
    instructions: skillInstructions,
  })
  registerSkillWorkflows(server, (name, description, inputSchema, handler) =>
    server.registerTool(name, {
      description, inputSchema, annotations: { readOnlyHint: true },
    }, (args) => ({
      content: [{ type: 'text', text: JSON.stringify(handler(args)) }],
    })))
  const client = new Client({ name: 'test-client', version: '1.0.0' })
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
  try {
    await server.connect(serverTransport)
    await client.connect(clientTransport)
    assert.match(client.getInstructions(), /list_skills.*get_skill/)
    const call = async (name, args) => {
      const result = await client.callTool({ name, arguments: args })
      assert.equal(result.isError, undefined)
      return JSON.parse(result.content[0].text)
    }
    const catalog = await call('list_skills', {})
    assert.equal(catalog.length, 11)
    const ui = await call('list_skills', { category: 'ui-design' })
    assert.deepEqual(ui.map(({ name }) => name),
      ['design-interactive-websites', 'compose-layered-layouts'])
    const root = await call('get_skill', { name: 'design-book-layouts' })
    assert.match(root.text, /Typeset/)
    const reference = root.files.find(({ file }) => file === 'references/manuscript-to-pdf.md')
    assert(reference)
    const expected = await call('get_skill', { name: root.name, file: reference.file })
    assert.equal((await client.readResource({ uri: reference.uri })).contents[0].text, expected.text)
    assert.equal((await client.readResource({ uri: root.uri })).contents[0].text, root.text)
    assert.equal((await client.listResources()).resources.length, catalog.length)
    const rejected = await client.callTool({
      name: 'get_skill', arguments: { name: root.name, file: '../../../package.json' },
    })
    assert.equal(rejected.isError, true)
    assert.doesNotMatch(JSON.stringify(rejected), /"dependencies":/)
    const prompt = await client.getPrompt({
      name: 'use_book_skill',
      arguments: { skill: 'design-interactive-websites', task: 'Review the author dashboard.' },
    })
    assert.match(prompt.messages[0].content.text, /Review the author dashboard/)
    assert.match(prompt.messages[0].content.text, /keyboard/)
  } finally {
    await client.close()
    await server.close()
  }
})
