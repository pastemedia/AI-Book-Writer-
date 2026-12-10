import {
  alignLayers, arrangementState, changeLayerStack, distributeLayers, groupLayers,
  lockedAncestor, positionLayers, setLayerLock, ungroupLayers,
} from './artboard-arrange.js'

export default function ArtboardArrange({ editor, selected, disabled, onChange }) {
  if (!selected.length) return null
  const first = selected[0]
  const { positioned, parent, movable } = arrangementState(selected)
  const locked = selected.length === 1 && lockedAncestor(first) === first
  const canLock = selected.length === 1 && (!lockedAncestor(first) || locked)
  const canUngroup = selected.length === 1 && first.getAttributes()['data-layer-group'] === 'true'
  function action(label, run, enabled = positioned) {
    return <button type="button" key={label} className="button" disabled={disabled || !enabled} onClick={() => {
      run()
      onChange()
    }}>{label}</button>
  }
  const align = [
    ['Align left', 'x', 'start'], ['Center horizontally', 'x', 'center'], ['Align right', 'x', 'end'],
    ['Align top', 'y', 'start'], ['Center vertically', 'y', 'center'], ['Align bottom', 'y', 'end'],
  ]
  return (
    <details className="builder-traits" open={selected.length > 1 || undefined}>
      <summary>Arrange{selected.length > 1 ? ' · ' + selected.length + ' selected' : ''}</summary>
      <div className="builder-arrange-actions">
        {canLock && action(locked ? 'Unlock layer' : 'Lock layer',
          () => setLayerLock(first, !locked, editor.getWrapper()), true)}
        {movable && !positioned && parent?.is('wrapper') &&
          action('Place freely', () => positionLayers(selected), true)}
        {action('Bring to front', () => changeLayerStack(selected, true))}
        {action('Send to back', () => changeLayerStack(selected, false))}
        {selected.length > 1 && <>
          {align.map(([label, axis, edge]) => action(label, () => alignLayers(selected, axis, edge)))}
          {action('Distribute horizontally', () => distributeLayers(selected, 'x'), positioned && selected.length > 2)}
          {action('Distribute vertically', () => distributeLayers(selected, 'y'), positioned && selected.length > 2)}
          {action('Group selected layers', () => groupLayers(selected, editor))}
        </>}
        {canUngroup && action('Ungroup layers', () => ungroupLayers(first, editor))}
      </div>
      {!positioned && !locked && <p className="builder-selection">Arrange layers positioned freely within the same container.</p>}
    </details>
  )
}
