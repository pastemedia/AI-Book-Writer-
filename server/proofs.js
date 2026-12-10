import { asAccount } from './account-context.js'
import { db, get, id, need } from './books.js'
import { exportBook, fingerprint, paginate, proofReport } from './editions.js'

db.exec(`
  CREATE TABLE IF NOT EXISTS proofs (
    id TEXT PRIMARY KEY, book TEXT NOT NULL, revision TEXT NOT NULL,
    status TEXT NOT NULL, created TEXT NOT NULL, platform TEXT NOT NULL,
    snapshot TEXT, name TEXT, bytes BLOB, preflight TEXT, error TEXT
  );
  CREATE INDEX IF NOT EXISTS proofs_book ON proofs(book, created);
`)
db.prepare(
  "UPDATE proofs SET status='failed', error='Rendering was interrupted. Request another proof.', snapshot=NULL WHERE status='rendering'",
).run()

const columns =
  'id, book, revision, status, created, platform, name, preflight, error'
function summary(row) {
  return {
    id: row.id,
    bookId: row.book,
    revision: row.revision,
    status: row.status,
    created: row.created,
    name: row.name,
    platform: row.platform,
    preflight: row.preflight ? JSON.parse(row.preflight) : undefined,
    error: row.error || undefined,
    downloadPath:
      row.status === 'ready'
        ? `/api/books/${row.book}/proofs/${row.id}/download`
        : undefined,
  }
}
export function proofs(bookId) {
  get(bookId)
  return db
    .prepare(
      `SELECT ${columns} FROM proofs WHERE book=? ORDER BY created DESC LIMIT 30`,
    )
    .all(bookId)
    .map(summary)
}
export function proof(bookId, proofId) {
  get(bookId)
  const row = db
    .prepare(`SELECT ${columns} FROM proofs WHERE book=? AND id=?`)
    .get(bookId, proofId)
  need(row, 'Proof not found.', 404)
  return summary(row)
}
export function proofDownload(bookId, proofId) {
  get(bookId)
  const row = db
    .prepare('SELECT status, name, bytes FROM proofs WHERE book=? AND id=?')
    .get(bookId, proofId)
  need(row, 'Proof not found.', 404)
  need(row.status === 'ready', 'This proof is not ready.', 409)
  return { name: row.name, bytes: Buffer.from(row.bytes) }
}
export function requestProof(bookId, platform = 'kdp') {
  need(['kdp', 'notion'].includes(platform), 'Choose KDP or Notion Press.')
  const book = get(bookId)
  const revision = fingerprint(book)
  const existing = db
    .prepare(
      `SELECT ${columns} FROM proofs
    WHERE book=? AND revision=? AND platform=? AND status IN ('queued','rendering','ready')
    ORDER BY created DESC LIMIT 1`,
    )
    .get(bookId, revision, platform)
  if (existing) return summary(existing)
  const active = db
    .prepare(
      "SELECT COUNT(*) AS count FROM proofs WHERE status IN ('queued','rendering')",
    )
    .get()
  need(
    active.count < 10,
    'The proof queue is full. Try again after a proof finishes.',
    429,
  )
  const proofId = id()
  db.prepare(
    "INSERT INTO proofs (id,book,revision,status,created,platform,snapshot) VALUES (?,?,?,'queued',?,?,?)",
  ).run(
    proofId,
    bookId,
    revision,
    new Date().toISOString(),
    platform,
    JSON.stringify(book),
  )
  setImmediate(runProofs)
  return proof(bookId, proofId)
}
let processing = false
export async function runProofs() {
  if (processing) return
  processing = true
  try {
    let job
    while (
      (job = db
        .prepare(
          `SELECT proofs.id, proofs.snapshot, proofs.platform, books.owner FROM proofs
            JOIN books ON books.id = proofs.book
            WHERE proofs.status = 'queued' ORDER BY proofs.created LIMIT 1`,
        )
        .get())
    ) {
      const claim = db
        .prepare(
          "UPDATE proofs SET status='rendering' WHERE id=? AND status='queued'",
        )
        .run(job.id)
      if (!claim.changes) continue
      try {
        const book = JSON.parse(job.snapshot)
        const { layout, artifact } = await asAccount(job.owner, async () => ({
          layout: await paginate(book),
          artifact: await exportBook(book, 'pdf'),
        }))
        db.prepare(
          "UPDATE proofs SET status='ready', name=?, bytes=?, preflight=?, snapshot=NULL WHERE id=?",
        ).run(
          artifact.name,
          artifact.bytes,
          JSON.stringify(proofReport(book, layout, job.platform)),
          job.id,
        )
      } catch (error) {
        console.error('Proof rendering failed', error)
        db.prepare(
          "UPDATE proofs SET status='failed', error=?, snapshot=NULL WHERE id=?",
        ).run(
          error.status
            ? error.message
            : 'Unable to render this proof. Review the layout and retry.',
          job.id,
        )
      }
    }
  } finally {
    processing = false
  }
}
