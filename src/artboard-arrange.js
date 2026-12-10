const controls = ['draggable', 'droppable', 'removable', 'copyable', 'editable', 'resizable', 'stylable']
const initial = new WeakMap()

export function lockedAncestor(component) {
  for (let item = component; item; item = item.parent()) {
    if (item.getAttributes()['data-layer-locked'] === 'true') return item
  }
  return null
}

export function containsLockedLayer(component) {
  let locked = false
  component.onAll((item) => {
    if (item.getAttributes()['data-layer-locked'] === 'true') locked = true
  })
  return locked
}

export function syncLayerLocks(wrapper) {
  wrapper.onAll((component) => {
    const locked = lockedAncestor(component)
    if (locked && !initial.has(component)) {
      initial.set(component, Object.fromEntries(controls.map((key) => [key, component.get(key)])))
      component.set(Object.fromEntries(controls.map((key) => [key, false])), { silent: true })
    } else if (!locked && initial.has(component)) {
      component.set(initial.get(component), { silent: true })
      initial.delete(component)
    }
  })
}

export function setLayerLock(component, locked, wrapper) {
  if (locked) component.addAttributes({ 'data-layer-locked': 'true' })
  else component.removeAttributes('data-layer-locked')
  syncLayerLocks(wrapper)
}

function sameParent(components) {
  const parent = components[0]?.parent()
  return parent && components.every((component) => component.parent() === parent)
    ? parent : null
}

function computed(component) {
  const node = component.getEl()
  return node?.ownerDocument.defaultView.getComputedStyle(node)
}

export function arrangementState(components) {
  const parent = sameParent(components)
  const movable = parent && components.length && components.every((component) =>
    !lockedAncestor(component) && !containsLockedLayer(component) && component.getEl())
  const positioned = Boolean(movable && components.every((component) => computed(component)?.position === 'absolute')
    && components.every((component) => component.getEl().offsetParent === components[0].getEl().offsetParent))
  return { parent, movable: Boolean(movable), positioned }
}

function measure(component) {
  const { x, y, width, height, right, bottom } = component.getEl().getBoundingClientRect()
  return { component, x, y, width, height, right, bottom }
}

function containingOrigin(node) {
  const parent = node.offsetParent || node.ownerDocument.body
  if (parent === node.ownerDocument.body && computedPosition(parent) === 'static') return { x: 0, y: 0 }
  const rect = parent.getBoundingClientRect()
  return { x: rect.left + parent.clientLeft - parent.scrollLeft, y: rect.top + parent.clientTop - parent.scrollTop }
}

function computedPosition(node) {
  return node.ownerDocument.defaultView.getComputedStyle(node).position
}

const px = (value) => Math.round(value * 100) / 100 + 'px'

function setPosition({ component, x, y }, origin, styles = {}) {
  component.addStyle({
    position: 'absolute', left: px(x - origin.x), top: px(y - origin.y),
    right: 'auto', bottom: 'auto', ...styles,
  })
}

export function positionLayers(components) {
  const { movable, parent } = arrangementState(components)
  if (!movable || !parent.is('wrapper')) return
  const boxes = components.map(measure)
  const origin = containingOrigin(components[0].getEl())
  for (const box of boxes) setPosition(box, origin, {
    width: px(box.width), height: px(box.height),
  })
}

export function alignLayers(components, axis, edge) {
  if (!arrangementState(components).positioned) return
  const boxes = components.map(measure)
  const coord = axis === 'x' ? 'x' : 'y'
  const far = axis === 'x' ? 'right' : 'bottom'
  const size = axis === 'x' ? 'width' : 'height'
  const first = Math.min(...boxes.map((box) => box[coord]))
  const last = Math.max(...boxes.map((box) => box[far]))
  for (const box of boxes) {
    box[coord] = edge === 'start' ? first : edge === 'end' ? last - box[size]
      : (first + last - box[size]) / 2
    setPosition(box, containingOrigin(box.component.getEl()))
  }
}

export function distributeLayers(components, axis) {
  if (components.length < 3 || !arrangementState(components).positioned) return
  const far = axis === 'x' ? 'right' : 'bottom'
  const size = axis === 'x' ? 'width' : 'height'
  const boxes = components.map(measure).sort((a, b) => a[axis] - b[axis])
  const start = boxes[0][axis]
  const end = Math.max(...boxes.map((box) => box[far]))
  const gap = (end - start - boxes.reduce((total, box) => total + box[size], 0)) / (boxes.length - 1)
  let cursor = start
  for (const box of boxes) {
    box[axis] = cursor
    cursor += box[size] + gap
    setPosition(box, containingOrigin(box.component.getEl()))
  }
}

export function changeLayerStack(components, front) {
  const { positioned, parent } = arrangementState(components)
  if (!positioned) return
  const z = (component) => Number(computed(component)?.zIndex) || 0
  const selected = [...components].sort((a, b) => z(a) - z(b) || a.index() - b.index())
  const siblings = parent.components().models.filter((component) => !components.includes(component)).map(z)
  const start = front ? Math.max(0, ...siblings) + 1 : Math.min(0, ...siblings) - selected.length
  selected.forEach((component, index) => component.addStyle({ 'z-index': String(start + index) }))
}

export function groupLayers(components, editor) {
  const { positioned, parent } = arrangementState(components)
  if (!positioned || components.length < 2) return
  const boxes = [...components].sort((a, b) => a.index() - b.index()).map(measure)
  const x = Math.min(...boxes.map((box) => box.x))
  const y = Math.min(...boxes.map((box) => box.y))
  const width = Math.max(...boxes.map((box) => box.right)) - x
  const height = Math.max(...boxes.map((box) => box.bottom)) - y
  const origin = containingOrigin(components[0].getEl())
  const [group] = parent.append('<div class="layout-layer-group" data-layer-group="true"></div>', {
    at: boxes[0].component.index(),
  })
  setPosition({ component: group, x, y }, origin, { width: px(width), height: px(height) })
  for (const box of boxes) {
    box.component.move(group)
    setPosition(box, { x, y }, { width: px(box.width), height: px(box.height) })
  }
  editor.select(group)
}

export function ungroupLayers(group, editor) {
  if (group.getAttributes()['data-layer-group'] !== 'true' || !arrangementState([group]).positioned) return
  const { parent } = arrangementState([group])
  const boxes = group.components().models.map(measure)
  const origin = containingOrigin(group.getEl())
  const zIndex = computed(group)?.zIndex
  let at = group.index()
  for (const box of boxes) {
    box.component.move(parent, { at: at++ })
    setPosition(box, origin, {
      width: px(box.width), height: px(box.height),
      ...(zIndex && zIndex !== 'auto' && { 'z-index': zIndex }),
    })
  }
  group.remove()
  editor.select(boxes.map(({ component }) => component))
}
