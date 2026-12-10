import { useEffect, useRef } from 'react'
import { blockStyle } from '../shared/design-blocks.js'
import { fitTextThreads } from '../shared/text-threads.js'

export default function ThreadPreview({ frames, stories, width, height, onFit }) {
  const measure = useRef(null)
  const ids = new Set(stories.flatMap(({ ids }) => ids))

  useEffect(() => {
    const fit = () => {
      if (measure.current) onFit(Object.fromEntries(
        fitTextThreads({ stories, root: measure.current })
          .map(([id, text, overflow]) => [id, { text, overflow }]),
      ))
    }
    const pending = requestAnimationFrame(fit)
    document.fonts.addEventListener('loadingdone', fit)
    return () => {
      document.fonts.removeEventListener('loadingdone', fit)
      cancelAnimationFrame(pending)
    }
  }, [frames, stories, width, height, onFit])

  return (
    <div className="thread-measure" ref={measure} aria-hidden="true"
      style={{ width: width + 'mm', height: height + 'mm' }}>
      {frames.filter(({ id }) => ids.has(id)).map((frame) => (
        <div key={frame.id} className="art-layer art-text-frame"
          data-thread-frame={frame.id} style={blockStyle(frame)} />
      ))}
    </div>
  )
}
