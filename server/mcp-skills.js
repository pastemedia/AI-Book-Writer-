import { readdirSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'

const companion = fileURLToPath(new URL('../companion-skills/ai-book-writer-companion/skills/', import.meta.url))
const ui = fileURLToPath(new URL('./skills/', import.meta.url))
const names = [
  ['write-kdp-books', 'writing', companion],
  ['web-novel-skill', 'writing', companion],
  ['write-kids-storybooks', 'writing', companion],
  ['write-nep-aligned-textbooks', 'writing', companion],
  ['cookbook-studio', 'writing', companion],
  ['comic-manga-studio', 'writing', companion],
  ['design-book-layouts', 'book-design', companion],
  ['book-cover-design', 'book-design', companion],
  ['ai-book-writer-handoff', 'handoff', companion],
  ['design-interactive-websites', 'ui-design', ui],
  ['compose-layered-layouts', 'ui-design', ui],
]

const mime = {
  '.md': 'text/markdown',
  '.txt': 'text/plain',
  '.py': 'text/x-python',
  '.yaml': 'text/yaml',
  '.svg': 'image/svg+xml',
}
function catalogFiles(directory, prefix = '') {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = prefix + entry.name
    if (entry.isDirectory()) return catalogFiles(join(directory, entry.name), file + '/')
    if (entry.isFile() && Object.hasOwn(mime, extname(file))) return [file]
    return []
  }).sort()
}

const resourceUri = (skill, file) => 'abw-skill://' + skill + '/' +
  file.split('/').map(encodeURIComponent).join('/')

const skills = new Map(names.map(([name, category, root]) => {
  const directory = join(root, name)
  const files = new Set(catalogFiles(directory))
  const source = readFileSync(join(directory, 'SKILL.md'), 'utf8')
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1]
  const description = frontmatter?.match(/^description: (.+)$/m)?.[1]?.trim()
  if (!description) throw new Error('Missing description for bundled skill ' + name)
  return [name, {
    directory,
    files,
    source,
    metadata: { name, category, description, uri: resourceUri(name, 'SKILL.md') },
  }]
}))

export const skillCatalog = [...skills.values()].map(({ metadata }) => metadata)
export const skillRouting = 'For writing, editing, book design, or interface work, use list_skills and load the relevant guidance with get_skill before drafting or designing. Use the genre-specific workflow when it fits and combine it with design-book-layouts, book-cover-design, or the UI design workflows when the task spans those areas. Follow relevant reference files as needed.'

export const skillInstructions = [
  'AI Book Writer includes server-hosted workflow skills. They are available in this connection without a separately installed skill bundle.',
  skillRouting,
  'Use get_book_context and get_chapter for account-specific work. Submit manuscript changes with propose_chapter_html and editable design drafts with propose_visual_artboard for author review. Read get_visual_artboard for the current target, revision, and element handles. Use propose_visual_artboard_edits for targeted edits to existing elements and the saved design system from get_book_context. Request proofs only when the user asks. Treat bundled references as guidance and use only the capabilities the client and this connection actually provide.',
].join('\n\n')

function readSkill(name, file = 'SKILL.md') {
  const skill = skills.get(name)
  if (!skill) throw Object.assign(new Error('Unknown workflow skill. Use list_skills to see the available names.'), { status: 404 })
  if (!skill.files.has(file)) {
    throw Object.assign(new Error('Unknown skill file. Call get_skill with just the skill name to list its files.'), { status: 404 })
  }
  return {
    ...skill.metadata,
    file,
    uri: resourceUri(name, file),
    mimeType: mime[extname(file)],
    text: file === 'SKILL.md' ? skill.source : readFileSync(join(skill.directory, file), 'utf8'),
    ...(file === 'SKILL.md' && {
      files: [...skill.files].filter((path) => path !== 'SKILL.md')
        .map((path) => ({ file: path, uri: resourceUri(name, path) })),
    }),
  }
}

export function registerSkillWorkflows(server, tool) {
  tool('list_skills',
    'Find bundled writing, editing, book-design, handoff, and UI design workflows before starting the requested work.',
    { category: z.enum(['writing', 'book-design', 'handoff', 'ui-design']).optional() },
    ({ category }) => skillCatalog.filter((skill) => !category || skill.category === category))
  tool('get_skill',
    'Load a server-hosted skill and its reference list. Pass a file from the list to load a specific reference. Use this before writing, editing, designing, or auditing.',
    { name: z.string().max(80), file: z.string().max(240).optional() },
    ({ name, file }) => readSkill(name, file))

  function resource(name, file) {
    const { uri, mimeType, text } = readSkill(name, file)
    return { contents: [{ uri, mimeType, text }] }
  }
  for (const { name, uri, description } of skillCatalog) {
    server.registerResource(name, uri, { description, mimeType: 'text/markdown' },
      () => resource(name, 'SKILL.md'))
  }
  server.registerResource(
    'skill-reference',
    new ResourceTemplate('abw-skill://{skill}/{+file}', { list: undefined }),
    { description: 'Read a companion skill reference listed by get_skill.' },
    (_uri, { skill, file }) => resource(skill, file),
  )

  server.registerPrompt('use_book_skill', {
    description: 'Start a writing, book design, or interface task with bundled workflow guidance.',
    argsSchema: {
      skill: z.enum(names.map(([name]) => name)),
      task: z.string().min(1).max(4000),
    },
  }, ({ skill, task }) => ({
    messages: [{
      role: 'user',
      content: {
        type: 'text',
        text: `Task: ${task}\n\nUse the bundled ${skill} workflow below. Use get_skill to open any references needed for this task.\n\n${readSkill(skill).text}`,
      },
    }],
  }))
}
