import {
  createHash,
  randomBytes,
  scrypt,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto'
import { promisify } from 'node:util'
import { db, id, need, string } from './books.js'
import { ownerId } from './account-context.js'

const derive = promisify(scrypt)
const tokenHash = (token) => createHash('sha256').update(token).digest('hex')
const handle = (value) => string(value, 80).trim().toLowerCase()
const fields =
  'id, username, name, pen_name, email, language, bio, role, oauth_subject, password_hash'
const cookie = 'abw_session'
const lifetime = 7 * 24 * 60 * 60 * 1000
const dummy = '0'.repeat(128)
const attempts = new Map()

db.exec(`
  CREATE TABLE IF NOT EXISTS accounts (
    id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
    pen_name TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '',
    language TEXT NOT NULL DEFAULT 'en', bio TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL, oauth_subject TEXT UNIQUE, password_hash TEXT
  );
  CREATE TABLE IF NOT EXISTS account_sessions (
    token TEXT PRIMARY KEY, account TEXT NOT NULL, expires INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS account_sessions_owner ON account_sessions(account);
`)

function passwordInput(value) {
  need(
    typeof value === 'string' && value.length >= 12 && value.length <= 256,
    'Use a password between 12 and 256 characters.',
  )
  return value
}
function passwordHash(password) {
  const salt = randomBytes(16).toString('hex')
  return salt + ':' + scryptSync(password, salt, 64).toString('hex')
}
async function checkPassword(password, stored) {
  if (typeof password !== 'string' || password.length > 256) return false
  const [salt, expected] = stored?.split(':') || ['0'.repeat(32), dummy]
  const actual = await derive(password, salt, 64)
  return (
    timingSafeEqual(actual, Buffer.from(expected, 'hex')) && Boolean(stored)
  )
}
function byId(account) {
  return db
    .prepare('SELECT ' + fields + ' FROM accounts WHERE id=?')
    .get(account)
}
export function profile(account) {
  return {
    id: account.id,
    username: account.username,
    name: account.name,
    penName: account.pen_name,
    email: account.email,
    language: account.language,
    bio: account.bio,
    role: account.role,
    mcpConnected: Boolean(account.oauth_subject),
  }
}
export function seedOwner(username, password, subject) {
  const name = handle(username)
  const previous = byId(ownerId)
  if (!previous) {
    db.prepare(
      'INSERT INTO accounts(id,username,name,pen_name,role,oauth_subject,password_hash) VALUES(?,?,?,?,?,?,?)',
    ).run(
      ownerId,
      name,
      'Workspace owner',
      '',
      'owner',
      subject || null,
      password ? passwordHash(password) : null,
    )
  } else {
    // Set a password when a development database is first moved to a private deployment.
    if (password && !previous.password_hash)
      db.prepare('UPDATE accounts SET password_hash=? WHERE id=?').run(
        passwordHash(password),
        ownerId,
      )
    if (subject && previous.oauth_subject !== subject) {
      const collision = oauthAccount(subject)
      need(
        !collision || collision.id === ownerId,
        'The owner OAuth subject is already assigned.',
        409,
      )
      db.prepare('UPDATE accounts SET oauth_subject=? WHERE id=?').run(
        subject,
        ownerId,
      )
    }
  }
  db.prepare('DELETE FROM account_sessions WHERE expires<=?').run(Date.now())
}
export const ownerAccount = () => byId(ownerId)
export function oauthAccount(subject) {
  return typeof subject === 'string' && subject
    ? db
        .prepare('SELECT ' + fields + ' FROM accounts WHERE oauth_subject=?')
        .get(subject)
    : null
}
export async function login(username, password, network) {
  const now = Date.now()
  const key = network + ':' + handle(username)
  if (attempts.size > 5000) {
    for (const [entry, status] of attempts)
      if (status.until <= now) attempts.delete(entry)
    need(
      attempts.size < 5000,
      'Too many sign-in attempts. Try again shortly.',
      429,
    )
  }
  const previous = attempts.get(key)
  const attempt =
    previous?.until > now ? previous : { count: 0, until: now + 5 * 60000 }
  need(
    attempt.count < 12,
    'Too many sign-in attempts. Try again in a few minutes.',
    429,
  )
  attempt.count++
  attempts.set(key, attempt)
  const account = db
    .prepare('SELECT ' + fields + ' FROM accounts WHERE username=?')
    .get(handle(username))
  need(
    await checkPassword(password, account?.password_hash),
    'Username or password is incorrect.',
    401,
  )
  attempts.delete(key)
  return account
}
function sessionToken(req) {
  const match = (req.get('cookie') || '').match(
    /(?:^|;\s*)abw_session=([a-f0-9]{64})(?:;|$)/,
  )
  return match?.[1]
}
export function sessionAccount(req) {
  const token = sessionToken(req)
  if (!token) return null
  const row = db
    .prepare('SELECT account FROM account_sessions WHERE token=? AND expires>?')
    .get(tokenHash(token), Date.now())
  return row ? byId(row.account) : null
}
export function beginSession(req, res, account, secure) {
  endSession(req, res, secure, false)
  const token = randomBytes(32).toString('hex')
  const expires = Date.now() + lifetime
  db.prepare(
    'INSERT INTO account_sessions(token,account,expires) VALUES(?,?,?)',
  ).run(tokenHash(token), account.id, expires)
  res.cookie(cookie, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: lifetime,
  })
}
export function endSession(req, res, secure, clear = true) {
  const token = sessionToken(req)
  if (token)
    db.prepare('DELETE FROM account_sessions WHERE token=?').run(
      tokenHash(token),
    )
  if (clear)
    res.clearCookie(cookie, {
      httpOnly: true,
      sameSite: 'lax',
      secure,
      path: '/',
    })
}
export function updateProfile(account, input) {
  const next = { ...account }
  if (input.name !== undefined) next.name = string(input.name, 100).trim()
  if (input.penName !== undefined)
    next.pen_name = string(input.penName, 100).trim()
  if (input.email !== undefined) next.email = string(input.email, 254).trim()
  if (input.language !== undefined)
    next.language = string(input.language, 40).trim()
  if (input.bio !== undefined) next.bio = string(input.bio, 1500).trim()
  need(next.name, 'Enter a display name.')
  need(
    !next.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email),
    'Enter a valid email address.',
  )
  need(
    /^[a-z]{2,8}(?:-[a-z0-9]{1,8})*$/i.test(next.language),
    'Enter a valid language tag, such as en or mni-Mtei.',
  )
  db.prepare(
    'UPDATE accounts SET name=?,pen_name=?,email=?,language=?,bio=? WHERE id=?',
  ).run(
    next.name,
    next.pen_name,
    next.email,
    next.language,
    next.bio,
    account.id,
  )
  return profile(next)
}
export async function changePassword(account, current, next) {
  need(
    await checkPassword(current, account.password_hash),
    'Current password is incorrect.',
    401,
  )
  passwordInput(next)
  const salt = randomBytes(16).toString('hex')
  const hash = salt + ':' + (await derive(next, salt, 64)).toString('hex')
  const updated = db
    .prepare(
      'UPDATE accounts SET password_hash=? WHERE id=? AND password_hash=?',
    )
    .run(hash, account.id, account.password_hash)
  need(updated.changes, 'Password changed in another session.', 409)
  db.prepare('DELETE FROM account_sessions WHERE account=?').run(account.id)
}
function requireOwner(account) {
  need(
    account.role === 'owner',
    'Only the workspace owner can manage accounts.',
    403,
  )
}
export function members(account) {
  requireOwner(account)
  return db
    .prepare('SELECT ' + fields + ' FROM accounts ORDER BY role DESC,username')
    .all()
    .map(profile)
}
export async function createMember(account, input) {
  requireOwner(account)
  const username = handle(input.username)
  const name = string(input.name, 100).trim()
  const subject = string(input.oauthSubject, 300).trim() || null
  need(
    /^[a-z0-9][a-z0-9._-]{2,39}$/.test(username),
    'Use a username with 3–40 letters, numbers, dots, hyphens, or underscores.',
  )
  need(name, 'Enter a display name.')
  passwordInput(input.password)
  const salt = randomBytes(16).toString('hex')
  const hash =
    salt + ':' + (await derive(input.password, salt, 64)).toString('hex')
  const accountId = id()
  try {
    db.prepare(
      "INSERT INTO accounts(id,username,name,role,oauth_subject,password_hash) VALUES(?,?,?,'author',?,?)",
    ).run(accountId, username, name, subject, hash)
  } catch (error) {
    if (error.errcode === 2067)
      need(false, 'That username or OAuth subject is already in use.', 409)
    throw error
  }
  return profile(byId(accountId))
}
