import { useEffect, useState } from 'react'

export const photoFrameClass = 'layout-photo-frame'

export function findPhotoFrame(component) {
  for (let item = component; item; item = item.parent()) {
    if (item.getClasses().includes(photoFrameClass)) return item
  }
  return null
}

const clamp = (value) => Math.round(Math.max(0, Math.min(100, value)))

function readCrop(image) {
  const styles = image?.getStyle() || {}
  const [x, y] = String(styles['object-position'] || '').split(/\s+/).map(parseFloat)
  const zoom = Number(String(styles.transform || '').match(/scale\(([\d.]+)\)/)?.[1])
  return { x: Number.isFinite(x) ? clamp(x) : 50, y: Number.isFinite(y) ? clamp(y) : 50, zoom: zoom || 1 }
}

function cropStyles({ x, y, zoom }) {
  const anchor = `${x}% ${y}%`
  return {
    'object-position': anchor,
    'transform-origin': anchor,
    transform: `scale(${zoom})`,
  }
}

export default function PhotoFrameControls({ frame, assets, insertPhoto, disabled }) {
  const image = frame.find('img')[0]
  const [pan, setPan] = useState(false)
  const [position, setPosition] = useState(null)
  const [, setCropRevision] = useState(0)
  const frameClasses = frame.getClasses()
  const defaultRatio = frameClasses.includes('layout-photo-portrait') ? '2/3'
    : frameClasses.includes('layout-photo-square') ? '1/1' : '4/3'
  const savedCrop = readCrop(image)
  const crop = position || savedCrop
  function saveCrop(next) {
    image.addStyle(cropStyles(next))
    setPosition(null)
    setCropRevision((previous) => previous + 1)
  }

  useEffect(() => {
    if (!pan || !image || disabled) return
    const el = image.getEl()
    const frameEl = frame.getEl()
    if (!el || !frameEl) return
    let drag
    function start(event) {
      if (event.button !== 0) return
      const box = frameEl.getBoundingClientRect()
      drag = {
        x: event.clientX, y: event.clientY, width: box.width, height: box.height,
        crop: readCrop(image), pointer: event.pointerId, inline: el.getAttribute('style'),
      }
      event.preventDefault()
      event.stopImmediatePropagation()
      el.setPointerCapture(event.pointerId)
    }
    function move(event) {
      if (event.pointerId !== drag?.pointer) return
      event.stopImmediatePropagation()
      drag.next = {
        ...drag.crop,
        x: clamp(drag.crop.x - 100 * (event.clientX - drag.x) / drag.width),
        y: clamp(drag.crop.y - 100 * (event.clientY - drag.y) / drag.height),
      }
      for (const [key, value] of Object.entries(cropStyles(drag.next)))
        el.style.setProperty(key, value)
      setPosition(drag.next)
    }
    function stop(event) {
      if (event.pointerId !== drag?.pointer) return
      event.stopImmediatePropagation()
      if (drag.inline === null) el.removeAttribute('style')
      else el.setAttribute('style', drag.inline)
      if (event.type === 'pointerup' && drag.next) image.addStyle(cropStyles(drag.next))
      drag = null
      setPosition(null)
    }
    frameEl.dataset.cropping = 'true'
    frameEl.addEventListener('pointerdown', start, true)
    el.addEventListener('pointermove', move, true)
    el.addEventListener('pointerup', stop, true)
    el.addEventListener('pointercancel', stop, true)
    return () => {
      delete frameEl.dataset.cropping
      frameEl.removeEventListener('pointerdown', start, true)
      el.removeEventListener('pointermove', move, true)
      el.removeEventListener('pointerup', stop, true)
      el.removeEventListener('pointercancel', stop, true)
      if (drag) {
        if (drag.inline === null) el.removeAttribute('style')
        else el.setAttribute('style', drag.inline)
      }
    }
  }, [image, frame, pan, disabled])

  return (
    <details className="builder-traits" open>
      <summary>Photo frame</summary>
      <label className="field"><span>Frame shape</span>
        <select value={frame.getStyle()['aspect-ratio'] || defaultRatio} disabled={disabled}
          onChange={(event) => frame.addStyle({ 'aspect-ratio': event.target.value, height: 'auto' })}>
          <option value="4/3">Landscape</option>
          <option value="1/1">Square</option>
          <option value="2/3">Portrait</option>
        </select>
      </label>
      <label className="field"><span>{image ? 'Replace frame image' : 'Choose frame image'}</span>
        <select value="" disabled={disabled || !assets.length} onChange={(event) => {
          const asset = assets.find(({ id }) => event.target.value === id)
          if (asset) insertPhoto(frame, asset)
        }}>
          <option value="">Choose a book image</option>
          {assets.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      {image && <>
        <label className="field"><span>Photo zoom</span>
          <input type="range" min="1" max="3" step=".05" value={crop.zoom} disabled={disabled}
            onChange={(event) => saveCrop({ ...crop, zoom: Number(event.target.value) })} />
        </label>
        {['x', 'y'].map((axis) => <label className="field" key={axis}>
          <span>{axis === 'x' ? 'Horizontal crop' : 'Vertical crop'}</span>
          <input type="range" min="0" max="100" step="1" value={crop[axis]} disabled={disabled}
            onChange={(event) => saveCrop({ ...crop, [axis]: Number(event.target.value) })} />
        </label>)}
        <div className="builder-arrange-actions">
          <button type="button" className="button" aria-pressed={pan} disabled={disabled}
            onClick={() => setPan(!pan)}>{pan ? 'Finish panning' : 'Pan photo on canvas'}</button>
          <button type="button" className="button" disabled={disabled}
            onClick={() => saveCrop({ x: 50, y: 50, zoom: 1 })}>Reset crop</button>
        </div>
      </>}
    </details>
  )
}
