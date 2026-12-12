import { useNotebook } from './store'

/** Text that becomes editable in edit mode. */
export function Editable({
  value,
  onChange,
  className = '',
  placeholder = '…',
}: {
  value: string
  onChange: (v: string) => void
  className?: string
  placeholder?: string
}) {
  const { mode } = useNotebook()
  if (mode !== 'edit') return <span className={className}>{value}</span>
  return (
    <span
      data-interactive
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      data-placeholder={placeholder}
      className={`rounded-sm outline-1 outline-offset-2 outline-dashed outline-bubblegum/70 transition focus:bg-white/70 focus:outline-2 focus:outline-cherry empty:before:text-cocoa/40 empty:before:content-[attr(data-placeholder)] ${className}`}
      onBlur={(e) => {
        const v = (e.currentTarget.textContent ?? '').trim()
        if (v !== value) onChange(v)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          e.currentTarget.blur()
        }
      }}
    >
      {value}
    </span>
  )
}

/** A list of editable lines with add / remove in edit mode. */
export function EditableList({
  items,
  onChange,
  marker,
}: {
  items: string[]
  onChange: (next: string[]) => void
  marker: (i: number) => string
}) {
  const { mode } = useNotebook()
  return (
    <>
      {items.map((it, i) => (
        <p key={i} className="group flex gap-1.5">
          <span className="shrink-0">{marker(i)}</span>
          <Editable
            value={it}
            className="min-w-0 flex-1"
            onChange={(v) => onChange(v ? items.map((x, j) => (j === i ? v : x)) : items.filter((_, j) => j !== i))}
          />
          {mode === 'edit' && (
            <button
              data-interactive
              aria-label="remove line"
              className="font-sans shrink-0 text-sm text-cherry/60 hover:text-cherry"
              onClick={() => onChange(items.filter((_, j) => j !== i))}
            >
              ×
            </button>
          )}
        </p>
      ))}
      {mode === 'edit' && (
        <button data-interactive className="text-bubblegum hover:text-cherry" onClick={() => onChange([...items, 'new line'])}>
          + add a line
        </button>
      )}
    </>
  )
}
