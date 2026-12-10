import React from 'react'
import { Ruler } from 'lucide-react'

export function PrintGuideToggle({ visible, onToggle }) {
  return (
    <button type="button" className="print-guide-toggle" aria-pressed={visible} onClick={onToggle}>
      <Ruler size={15} aria-hidden="true" /> Print guides
    </button>
  )
}

export function PrintGuideLegend({ guides }) {
  return (
    <ul className="print-guide-legend" aria-label="Print guides legend">
      {guides.map(({ kind, label }) => (
        <li key={kind} className={`guide-${kind}`}>{label}</li>
      ))}
    </ul>
  )
}

export function PrintGuideOverlay({ guides, anchor, style }) {
  const width = anchor.right - anchor.left
  const height = anchor.bottom - anchor.top
  return (
    <div className="print-guide-overlay" style={style} aria-hidden="true">
      {guides.map(({ kind, left, top, right, bottom }) => (
        <div key={kind} className={`guide-${kind}`} style={{
          left: `${100 * (left - anchor.left) / width}%`,
          top: `${100 * (top - anchor.top) / height}%`,
          width: `${100 * (right - left) / width}%`,
          height: `${100 * (bottom - top) / height}%`,
        }} />
      ))}
    </div>
  )
}
