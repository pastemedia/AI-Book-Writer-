const prefix = 'abw:unsynced:'

export function readDraft(key) {
  try {
    const draft = JSON.parse(localStorage.getItem(prefix + key))
    if (typeof draft?.html === 'string' && typeof draft.title === 'string' &&
        typeof draft.revision === 'string') return draft
  } catch {
    // Editing still works when browser storage is disabled.
  }
  return null
}

export function storeDraft(key, draft) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(draft))
    return true
  } catch {
    return false
  }
}

export function clearDraft(key, expected) {
  try {
    const saved = readDraft(key)
    if (saved && saved.html === expected.html && saved.title === expected.title &&
        saved.revision === expected.revision) localStorage.removeItem(prefix + key)
  } catch {
    // A draft can still be recovered when storage becomes available again.
  }
}
