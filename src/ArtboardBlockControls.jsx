import { useState } from 'react'
import { containsLockedLayer, lockedAncestor } from './artboard-arrange.js'

const tag = (component) => component?.get('tagName')
const children = (component) => component.components().models
const isCell = (component) => ['td', 'th'].includes(tag(component))

function ancestor(component, matches) {
  for (let item = component; item; item = item.parent()) {
    if (matches(item)) return item
  }
  return null
}

function tableRows(table) {
  return children(table).flatMap((part) => {
    if (tag(part) === 'tr') return [part]
    return ['thead', 'tbody', 'tfoot'].includes(tag(part))
      ? children(part).filter((item) => tag(item) === 'tr') : []
  })
}

const cells = (row) => children(row).filter(isCell)
const isHeader = (row) => tag(row?.parent()) === 'thead'
const tableCell = (heading) => ({
  type: 'cell',
  tagName: heading ? 'th' : 'td',
  attributes: heading ? { scope: 'col' } : {},
  components: heading ? '<p>Heading</p>' : '<p>Text</p>',
})

function TableControls({ editor, table, selected, disabled }) {
  const [, setRevision] = useState(0)
  const rows = tableRows(table)
  const bodyRows = rows.filter((row) => !isHeader(row) && tag(row.parent()) !== 'tfoot')
  const defaultRow = bodyRows.at(-1) || rows.at(-1)
  const activeRow = ancestor(selected, (item) => rows.includes(item)) || defaultRow
  const activeCells = activeRow ? cells(activeRow) : []
  const activeCell = ancestor(selected, (item) => activeCells.includes(item))
  const columnCount = rows.length ? cells(rows[0]).length : 0
  const activeColumn = activeCell ? activeCells.indexOf(activeCell) : Math.max(0, columnCount - 1)
  const supportsGrid = columnCount > 0 && !children(table).some((item) => tag(item) === 'colgroup')
    && rows.every((row) => cells(row).length === columnCount && cells(row).every((cell) => {
      const { rowspan = 1, colspan = 1 } = cell.getAttributes()
      return Number(rowspan) === 1 && Number(colspan) === 1
    }))
  const headerCount = rows.filter(isHeader).length
  const hasHeader = headerCount > 0
  const classes = table.getClasses()
  const appearance = !classes.includes('layout-table') ? 'original'
    : classes.includes('layout-table-striped') ? 'striped'
    : classes.includes('layout-table-minimal') ? 'minimal' : 'grid'
  function body() {
    const parts = children(table)
    const current = parts.find((item) => tag(item) === 'tbody')
    if (current) return current
    const foot = parts.find((item) => tag(item) === 'tfoot')
    return table.append({ type: 'tbody', rows: 0 }, { at: foot?.index() ?? parts.length })[0]
  }

  function change(callback) {
    callback()
    setRevision((revision) => revision + 1)
  }
  function addRow() {
    const current = bodyRows.includes(activeRow) ? activeRow : bodyRows.at(-1)
    const parent = current?.parent() || body()
    const row = parent.append({
      type: 'row',
      components: Array.from({ length: columnCount }, () => tableCell(false)),
    }, {
      at: current ? current.index() + 1 : children(parent).length,
    })[0]
    editor.select(row)
  }
  function removeRow() {
    activeRow.remove()
    editor.select(table)
  }
  function addColumn() {
    for (const row of rows) {
      const before = cells(row)[activeColumn]
      const [inserted] = row.append(tableCell(isHeader(row)), { at: before.index() + 1 })
      if (row === activeRow) editor.select(inserted)
    }
  }
  function removeColumn() {
    for (const row of rows) cells(row)[activeColumn].remove()
    editor.select(table)
  }
  function toggleHeader() {
    const first = hasHeader ? rows.find(isHeader) : bodyRows[0]
    if (!first) return
    const head = children(table).find((item) => tag(item) === 'thead')
    const destination = hasHeader ? body() : head || table.append({ type: 'thead', rows: 0 }, {
      at: first.parent() === table ? first.index() : first.parent().index(),
    })[0]
    first.move(destination, { at: 0 })
    if (hasHeader && head && children(head).length === 0) head.remove()
    for (const cell of cells(first)) {
      cell.set('tagName', hasHeader ? 'td' : 'th')
      if (hasHeader) cell.removeAttributes('scope')
      else cell.addAttributes({ scope: 'col' })
    }
    editor.select(first)
  }

  const resizeDisabled = disabled || !supportsGrid
  return (
    <details className="builder-traits builder-block-controls" open>
      <summary>Table</summary>
      <p className="builder-selection">
        {rows.length} {rows.length === 1 ? 'row' : 'rows'} · {columnCount} {columnCount === 1 ? 'column' : 'columns'}
        {activeCell && <><br />Selected row {rows.indexOf(activeRow) + 1}, column {activeColumn + 1}</>}
      </p>
      {!supportsGrid && <p className="builder-selection">Row and column controls are available for tables with an even grid and no merged cells.</p>}
      <div className="builder-arrange-actions" aria-label="Table structure" role="group">
        <button type="button" className="button" disabled={resizeDisabled} onClick={() => change(addRow)}>Add row</button>
        <button type="button" className="button" disabled={resizeDisabled || bodyRows.length < 2 || !bodyRows.includes(activeRow)} onClick={() => change(removeRow)}>Remove row</button>
        <button type="button" className="button" disabled={resizeDisabled} onClick={() => change(addColumn)}>Add column</button>
        <button type="button" className="button" disabled={resizeDisabled || columnCount < 2} onClick={() => change(removeColumn)}>Remove column</button>
      </div>
      <label className="chapter-theme-rule">
        <input type="checkbox" checked={hasHeader} disabled={resizeDisabled || headerCount > 1 || !bodyRows.length}
          onChange={() => change(toggleHeader)} />
        Header row
      </label>
      <label className="field"><span>Table style</span>
        <select value={appearance} disabled={disabled} onChange={(event) => change(() => {
          table.removeClass(['layout-table-striped', 'layout-table-minimal'])
          table.addClass('layout-table')
          if (event.target.value !== 'grid') table.addClass('layout-table-' + event.target.value)
        })}>
          {appearance === 'original' && <option value="original">Existing style</option>}
          <option value="grid">Grid lines</option>
          <option value="striped">Striped rows</option>
          <option value="minimal">Horizontal rules</option>
        </select>
      </label>
      <label className="chapter-theme-rule">
        <input type="checkbox" checked={classes.includes('layout-table-compact')} disabled={disabled}
          onChange={(event) => change(() => {
            table.addClass('layout-table')
            if (event.target.checked) table.addClass('layout-table-compact')
            else table.removeClass('layout-table-compact')
          })} />
        Compact cells
      </label>
    </details>
  )
}

function RepeatControls({ editor, parent, selected, disabled }) {
  const [, setRevision] = useState(0)
  const kind = tag(parent)
  const credits = kind === 'dl'
  const timeline = !credits && parent.parent()?.getClasses().includes('layout-timeline')
  const title = credits ? 'Credits' : timeline ? 'Milestones' : 'List items'
  const label = credits ? 'credit' : timeline ? 'milestone' : 'item'
  const entries = children(parent).filter((item) => tag(item) === (credits ? 'dt' : 'li'))
  const supported = !credits || children(parent).filter((item) => tag(item) !== '').every((item, index) =>
    tag(item) === (index % 2 ? 'dd' : 'dt')) && children(parent).length === entries.length * 2
  const entry = ancestor(selected, (item) => entries.includes(item) || credits && tag(item) === 'dd' && item.parent() === parent)
    || entries.at(-1)
  const start = credits && tag(entry) === 'dd' ? entry.index() - 1 : entry?.index()
  function add() {
    const html = credits ? '<dt>Role</dt><dd>Contributor name</dd>'
      : timeline ? '<li><strong>New milestone</strong><p>Describe what happened.</p></li>'
      : '<li>New list item</li>'
    const [item] = parent.append(html, { at: start === undefined ? children(parent).length : start + (credits ? 2 : 1) })
    editor.select(item)
    setRevision((revision) => revision + 1)
  }
  function remove() {
    const pair = children(parent).slice(start, start + (credits ? 2 : 1))
    pair.forEach((item) => item.remove())
    editor.select(parent)
    setRevision((revision) => revision + 1)
  }
  return (
    <details className="builder-traits builder-block-controls" open>
      <summary>{title}</summary>
      <p className="builder-selection">{entries.length} {label}{entries.length === 1 ? '' : 's'}</p>
      {!supported && <p className="builder-selection">Credit controls work on role and name pairs.</p>}
      <div className="builder-arrange-actions">
        <button type="button" className="button" disabled={disabled || !supported} onClick={add}>Add {label}</button>
        <button type="button" className="button" disabled={disabled || !supported || entries.length < 2} onClick={remove}>Remove {label}</button>
      </div>
    </details>
  )
}

export default function ArtboardBlockControls({ editor, selected, disabled }) {
  const table = ancestor(selected, (item) => tag(item) === 'table')
  const repeat = ancestor(selected, (item) => ['ul', 'ol', 'dl'].includes(tag(item)))
    || (selected?.getClasses().some((name) => ['layout-timeline', 'layout-credits', 'layout-study-card'].includes(name))
      ? children(selected).find((item) => ['ul', 'ol', 'dl'].includes(tag(item))) : null)
  const blocked = (block) => disabled || Boolean(lockedAncestor(block)) || containsLockedLayer(block)
  return <>
    {table && <TableControls key={table.getId()} table={table} editor={editor}
      selected={selected} disabled={blocked(table)} />}
    {repeat && <RepeatControls key={repeat.getId()} parent={repeat} editor={editor}
      selected={selected} disabled={blocked(repeat)} />}
  </>
}
