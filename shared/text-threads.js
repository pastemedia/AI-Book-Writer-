export const maxFrameStoryLength = 30000

// Only empty frames can receive a story. Invalid links leave each frame's
// own text intact so imported or partially edited designs never hide it.
export function textThreads(frames) {
  const byId = new Map(frames.map((frame) => [frame.id, frame]))
  const duplicates = new Set()
  const seen = new Set()
  for (const { id } of frames) {
    if (seen.has(id)) duplicates.add(id)
    seen.add(id)
  }
  const next = new Map()
  const incoming = new Set()
  const invalid = new Set()
  for (const frame of frames) {
    const target = byId.get(frame.nextFrame)
    if (!frame.nextFrame) continue
    if (!target || target.text || incoming.has(target.id) ||
        duplicates.has(frame.id) || duplicates.has(target.id)) {
      invalid.add(frame.id)
      continue
    }
    next.set(frame.id, target.id)
    incoming.add(target.id)
  }

  const stories = []
  const visited = new Set()
  for (const [id, frame] of byId) {
    if (!next.has(id) || incoming.has(id)) continue
    const ids = []
    for (let cursor = id; cursor; cursor = next.get(cursor)) {
      ids.push(cursor)
      visited.add(cursor)
    }
    stories.push({ ids, text: frame.text })
  }
  // A cycle has no first frame and cannot be traversed from a root.
  for (const id of next.keys()) {
    if (!visited.has(id)) invalid.add(id)
  }
  return { stories, invalid: [...invalid] }
}

export function threadTargets(frames, source) {
  const available = frames.filter((target) => target.id !== source.id &&
    !target.text && !frames.some((frame) => frame.id !== source.id && frame.nextFrame === target.id))
  const byId = new Map(frames.map((frame) => [frame.id, frame]))
  return available.filter((target) => {
    const visited = new Set([source.id])
    for (let cursor = target; cursor; cursor = byId.get(cursor.nextFrame)) {
      if (visited.has(cursor.id)) return false
      visited.add(cursor.id)
    }
    return true
  })
}

// Runs in both the editor and the renderer's browser. The final frame keeps
// all remaining text so the existing overset checks can report it.
export function fitTextThreads({ stories, root = document }) {
  const frames = new Map([...root.querySelectorAll('[data-thread-frame]')]
    .map((node) => [node.dataset.threadFrame, node]))
  const graphemes = new Intl.Segmenter()
  const words = new Intl.Segmenter(undefined, { granularity: 'word' })
  const fitted = []
  for (const { ids, text } of stories) {
    let remaining = text
    for (const [index, id] of ids.entries()) {
      const node = frames.get(id)
      if (!node) continue
      node.textContent = remaining
      const fits = () => node.scrollHeight <= node.clientHeight + 1 &&
        node.scrollWidth <= node.clientWidth + 1
      if (index < ids.length - 1 && !fits()) {
        const cuts = [...graphemes.segment(remaining)].map(({ index }) => index)
        cuts.push(remaining.length)
        let low = 0
        let high = cuts.length - 1
        while (low < high) {
          const middle = Math.ceil((low + high) / 2)
          node.textContent = remaining.slice(0, cuts[middle])
          if (fits()) low = middle
          else high = middle - 1
        }
        const limit = cuts[low]
        let boundary = 0
        for (const { index } of words.segment(remaining)) {
          if (index > limit) break
          boundary = index
        }
        // Keep the entire word for the next frame where possible. If the
        // frame cannot fit a single word, use the last whole grapheme.
        node.textContent = remaining.slice(0, boundary || limit)
        remaining = remaining.slice(node.textContent.length)
      } else {
        remaining = ''
      }
      fitted.push([id, node.textContent, !fits()])
    }
  }
  return fitted
}
