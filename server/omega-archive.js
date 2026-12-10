import { posix } from 'node:path'
import { crc32 } from 'node:zlib'
import yauzl from 'yauzl'
import { z } from 'zod'

export const maxPackageBytes = 8 * 1024 * 1024
const maxExpandedBytes = 32 * 1024 * 1024
const maxFileBytes = 8 * 1024 * 1024
const maxEntryCount = 1000

export function packageError(message) {
  return Object.assign(new Error(message), { status: 400 })
}

export function archivePath(value) {
  if (
    typeof value !== 'string' || value.length > 240 ||
    value.split('/').some(part =>
      !part || part === '.' || part === '..' ||
      /[\\:<>"|?*\u0000-\u001f\u007f]/u.test(part) ||
      /[. ]$/.test(part) ||
      /^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/iu.test(part)
    )
  ) throw packageError('The package contains a path that is not portable.')
  return value
}

const lowerPath = value => value.normalize('NFC').toLowerCase()

function reservePath(directories, names, name, directory) {
  const segments = name.split('/')
  for (let depth = 1; depth < segments.length; depth++) {
    const parent = segments.slice(0, depth).join('/')
    const key = lowerPath(parent)
    const previous = directories.get(key)
    if ((previous && previous !== parent) || names.get(key) === 'file') {
      throw packageError('The archive contains colliding file paths.')
    }
    directories.set(key, parent)
  }
  const key = lowerPath(name)
  const previous = directories.get(key)
  if (names.has(key) || (previous && (previous !== name || !directory))) {
    throw packageError('The archive contains duplicate or colliding file paths.')
  }
  names.set(key, directory ? 'directory' : 'file')
  if (directory) directories.set(key, name)
}

async function readEntry(zip, entry, remaining) {
  const stream = await new Promise((resolve, reject) => {
    zip.openReadStream(entry, (error, data) => error ? reject(error) : resolve(data))
  })
  const chunks = []
  let length = 0
  for await (const chunk of stream) {
    length += chunk.length
    if (length > maxFileBytes || length > remaining || length > entry.uncompressedSize) {
      throw packageError('The package expands beyond the allowed size.')
    }
    chunks.push(chunk)
  }
  const buffer = Buffer.concat(chunks, length)
  if (length !== entry.uncompressedSize || crc32(buffer) !== (entry.crc32 >>> 0)) {
    throw packageError('A file in the package is damaged.')
  }
  return buffer
}

export function readZip(bytes) {
  if (!Buffer.isBuffer(bytes) || !bytes.length || bytes.length > maxPackageBytes) {
    throw packageError('Choose a ZIP or OBSTUDIO package under 8 MB.')
  }
  return new Promise((resolve, reject) => {
    yauzl.fromBuffer(bytes, {
      lazyEntries: true, validateEntrySizes: true, strictFileNames: true,
    }, (error, zip) => {
      if (error) return reject(packageError('The file is not a readable ZIP archive.'))
      const files = new Map(), names = new Map(), directories = new Map()
      let expanded = 0
      function fail(error) {
        zip.close()
        reject(error.status === 400 ? error : packageError('The archive could not be read safely.'))
      }
      zip.on('error', fail)
      zip.once('end', () => resolve(files))
      zip.on('entry', entry => {
        Promise.resolve().then(async () => {
          const directory = entry.fileName.endsWith('/')
          const name = archivePath(directory ? entry.fileName.slice(0, -1) : entry.fileName)
          const attributes = entry.externalFileAttributes >>> 0
          const mode = (attributes >>> 16) & 0o170000
          if ((attributes & 0x400) || (mode && mode !== (directory ? 0o040000 : 0o100000))) {
            throw packageError('The archive must contain regular files and folders only.')
          }
          if (entry.generalPurposeBitFlag & 0x41) {
            throw packageError('Encrypted ZIP entries are not supported.')
          }
          reservePath(directories, names, name, directory)
          if (directory) {
            if (entry.uncompressedSize) throw packageError('A directory entry contains file data.')
            return
          }
          if (![0, 8].includes(entry.compressionMethod) ||
              entry.uncompressedSize > maxFileBytes ||
              expanded + entry.uncompressedSize > maxExpandedBytes ||
              entry.uncompressedSize > Math.max(1024 * 1024, entry.compressedSize * 200)) {
            throw packageError('The archive exceeds the workspace file or expansion limits.')
          }
          const file = await readEntry(zip, entry, maxExpandedBytes - expanded)
          expanded += file.length
          files.set(name, file)
        }).then(() => zip.readEntry(), fail)
      })
      if (!zip.entryCount || zip.entryCount > maxEntryCount) {
        return fail(packageError('The package must have between 1 and 1,000 entries.'))
      }
      zip.readEntry()
    })
  })
}

const readingEntry = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,100}$/),
  path: z.string(),
  kind: z.enum(['flow', 'fixed']),
  role: z.enum(['cover', 'title', 'copyright', 'contents', 'chapter', 'page',
    'appendix', 'glossary', 'bibliography', 'index', 'other']),
  label: z.string().max(300).optional(),
}).passthrough()

const manifestSchema = z.object({
  schemaVersion: z.literal('1.0'),
  title: z.string().trim().min(1).max(300),
  author: z.string().trim().min(1).max(300),
  publisher: z.string().trim().min(1).max(300),
  language: z.string().regex(/^[a-z]{2,8}(?:-[a-z0-9]{1,8})*$/i),
  layoutMode: z.enum(['fixed', 'flow', 'hybrid']),
  pageSize: z.object({
    width: z.number().min(10).max(2000),
    height: z.number().min(10).max(2000),
    unit: z.literal('mm'),
  }),
  bleedMm: z.number().min(0).max(50),
  entryPoint: z.string().optional(),
  stylesheets: z.array(z.string()).max(100).optional(),
  readingOrder: z.array(readingEntry).min(1).max(500),
}).passthrough()

export function utf8(buffer, label, limit = 600000) {
  if (buffer.length > limit) throw packageError(label + ' is too large.')
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer)
  } catch {
    throw packageError(label + ' must be UTF-8.')
  }
}

export function localReference(from, reference) {
  if (typeof reference !== 'string' || !reference || reference.startsWith('#')) return null
  try {
    const relative = decodeURIComponent(reference.split(/[?#]/, 1)[0])
    if (!relative || relative.startsWith('/') || /[:\\\u0000-\u001f\u007f]/u.test(relative)) return null
    return archivePath(posix.normalize(posix.join(posix.dirname(from), relative)))
  } catch {
    return null
  }
}

export async function readOmegaArchive(bytes) {
  const original = await readZip(bytes)
  let files = original
  if (!files.has('project.json')) {
    const manifests = [...files.keys()].filter(name => /^[^/]+\/project\.json$/.test(name))
    if (manifests.length !== 1) throw packageError('Expected one project.json at the root or inside one enclosing folder.')
    const prefix = manifests[0].slice(0, -'project.json'.length)
    if ([...files.keys()].some(name => !name.startsWith(prefix))) {
      throw packageError('The archive contains files outside the Omega project folder.')
    }
    files = new Map([...files].map(([name, file]) => [name.slice(prefix.length), file]))
  }
  let input
  try {
    input = JSON.parse(utf8(files.get('project.json'), 'project.json', 320000))
  } catch (error) {
    if (error.status) throw error
    throw packageError('project.json is not valid JSON.')
  }
  if (input?.schemaVersion !== '1.0') {
    throw packageError('This reader supports Omega Book Studio manifest version 1.0.')
  }
  const parsed = manifestSchema.safeParse(input)
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path.join('.') || 'project.json'
    throw packageError('Fix the package manifest field: ' + field + '.')
  }
  const manifest = parsed.data
  const ids = new Set(), paths = new Set()
  function requireFile(name) {
    archivePath(name)
    if (!files.has(name)) throw packageError('Missing package file: ' + name)
  }
  for (const entry of manifest.readingOrder) {
    requireFile(entry.path)
    if (ids.has(entry.id) || paths.has(entry.path)) throw packageError('Every reading-order item needs a unique ID and file.')
    if (manifest.layoutMode !== 'hybrid' && manifest.layoutMode !== entry.kind) {
      throw packageError('A reading-order item does not match the project layout mode.')
    }
    ids.add(entry.id)
    paths.add(entry.path)
  }
  for (const path of manifest.stylesheets || []) requireFile(path)
  if (manifest.entryPoint) requireFile(manifest.entryPoint)
  return { manifest, files }
}
