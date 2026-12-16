import type { ReactNode } from 'react'
import { FONTS, INK_COLORS, PAGE_COLORS, type DecorItem, type Font, type TextOutline, type Torn } from './data'
import { useNotebook } from './store'

const btn = 'rounded-full bg-white px-2.5 py-1 text-xs font-bold text-gingham ring-1 ring-petal hover:bg-petal/40 disabled:opacity-40'
const on = 'rounded-full bg-gingham px-2.5 py-1 text-xs font-bold text-white ring-1 ring-gingham'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[72px_1fr] items-center gap-2">
      <span className="text-xs font-bold text-cocoa/60">{label}</span>
      <div className="flex flex-wrap items-center gap-1.5">{children}</div>
    </div>
  )
}

export function PagePanel() {
  const nb = useNotebook()
  const key = nb.activeKey
  const d = key ? nb.decor[key] : undefined
  const editable = !!key && !['cover', 'inside-front', 'inside-back', 'back'].includes(key)
  return (
    <section className="rounded-2xl bg-white/90 p-4 text-sm text-cocoa shadow-sm ring-1 ring-petal">
      <h2 className="font-serif text-xl text-gingham">Page</h2>
      <div className="mt-1 flex items-center gap-1.5 text-xs">
        <span className="text-cocoa/60">editing the</span>
        {(['left', 'right'] as const).map((s) => (
          <button key={s} className={nb.activeSide === s ? on : btn} onClick={() => nb.setActiveSide(s)}>
            {s} page
          </button>
        ))}
      </div>
      {!editable ? (
        <p className="mt-3 text-xs text-cocoa/60">Covers and the profile page can’t be decorated yet. Turn to a paper page.</p>
      ) : (
        <div className="mt-3 space-y-2.5">
          <Row label="Colour">
            {PAGE_COLORS.map((c) => (
              <button
                key={c}
                aria-label={`page colour ${c}`}
                onClick={() => nb.setPageStyle(key!, { color: c })}
                className={`h-6 w-6 rounded-full ring-2 ring-offset-1 ${d?.color === c ? 'ring-cocoa' : 'ring-petal/60'}`}
                style={{ background: c }}
              />
            ))}
          </Row>
          <Row label="Torn edge">
            {(['none', 'top', 'bottom', 'outer'] as Torn[]).map((t) => (
              <button key={t} className={(d?.torn ?? 'none') === t ? on : btn} onClick={() => nb.setPageStyle(key!, { torn: t })}>
                {t === 'outer' ? 'side' : t}
              </button>
            ))}
          </Row>
          <Row label="Add">
            <button
              className={btn}
              onClick={() =>
                nb.addItem(key!, { kind: 'text', x: 70, y: 140, w: 220, h: 40, rot: 0, text: 'double-click to type', font: 'hand', size: 28, color: '#6b4148', align: 'center', outline: 'none' })
              }
            >
              + text box
            </button>
            <button
              className={btn}
              onClick={() =>
                nb.addItem(key!, { kind: 'text', x: 60, y: 60, w: 240, h: 50, rot: -3, text: 'yum!', font: 'bubble', size: 44, color: '#f48fb1', align: 'center', outline: 'sticker' })
              }
            >
              + sticker text
            </button>
          </Row>
        </div>
      )}
      <div className="mt-3 border-t border-dashed border-petal pt-3">
        <button
          className={btn}
          onClick={() => {
            nb.queueJump(nb.book.extrasPage ?? nb.book.entries.length - 3)
            nb.addExtraPages(2)
          }}
        >
          + add 2 blank pages
        </button>
      </div>
    </section>
  )
}

export function SelectionPanel() {
  const nb = useNotebook()
  let found: { key: string; it: DecorItem } | null = null
  for (const [key, d] of Object.entries(nb.decor)) {
    const it = d.items.find((i) => i.id === nb.selectedId)
    if (it) found = { key, it }
  }
  if (!found) {
    return (
      <section className="rounded-2xl bg-white/90 p-4 text-sm text-cocoa shadow-sm ring-1 ring-petal">
        <h2 className="font-serif text-xl text-gingham">Selected</h2>
        <p className="mt-1 text-xs text-cocoa/60">Click a text box or sticker on the page to style it. Drag to move, use the pink dot to resize and the top dot to rotate.</p>
      </section>
    )
  }
  const { key, it } = found
  const up = (patch: Partial<DecorItem>) => nb.updateItem(key, it.id, patch)
  return (
    <section className="rounded-2xl bg-white/90 p-4 text-sm text-cocoa shadow-sm ring-1 ring-petal">
      <h2 className="font-serif text-xl text-gingham">{it.kind === 'text' ? 'Text box' : 'Sticker'}</h2>
      <div className="mt-3 space-y-2.5">
        {it.kind === 'text' && (
          <>
            <Row label="Font">
              {(Object.keys(FONTS) as Font[]).map((f) => (
                <button key={f} className={(it.font ?? 'hand') === f ? on : btn} style={{ fontFamily: FONTS[f].css }} onClick={() => up({ font: f })}>
                  {FONTS[f].label}
                </button>
              ))}
            </Row>
            <Row label="Size">
              <button className={btn} onClick={() => up({ size: Math.max(10, (it.size ?? 24) - 2) })}>
                A−
              </button>
              <span className="w-8 text-center text-xs tabular-nums">{it.size ?? 24}</span>
              <button className={btn} onClick={() => up({ size: Math.min(120, (it.size ?? 24) + 2) })}>
                A+
              </button>
              <button className={it.bold ? on : btn} onClick={() => up({ bold: !it.bold })}>
                <b>B</b>
              </button>
              <button className={it.italic ? on : btn} onClick={() => up({ italic: !it.italic })}>
                <i>I</i>
              </button>
            </Row>
            <Row label="Align">
              {(['left', 'center', 'right'] as const).map((a) => (
                <button key={a} className={(it.align ?? 'left') === a ? on : btn} onClick={() => up({ align: a })}>
                  {a}
                </button>
              ))}
            </Row>
            <Row label="Colour">
              {INK_COLORS.map((c) => (
                <button
                  key={c}
                  aria-label={`text colour ${c}`}
                  onClick={() => up({ color: c })}
                  className={`h-6 w-6 rounded-full ring-2 ring-offset-1 ${it.color === c ? 'ring-cocoa' : 'ring-petal/60'}`}
                  style={{ background: c }}
                />
              ))}
            </Row>
            <Row label="Style">
              {(['none', 'sticker', 'outlined'] as TextOutline[]).map((o) => (
                <button key={o} className={(it.outline ?? 'none') === o ? on : btn} onClick={() => up({ outline: o })}>
                  {o === 'none' ? 'plain' : o === 'sticker' ? 'sticker cut-out' : 'outline'}
                </button>
              ))}
            </Row>
          </>
        )}
        {it.kind === 'sticker' && (
          <Row label="Border">
            <button className={it.border !== false ? on : btn} onClick={() => up({ border: true })}>
              white border
            </button>
            <button className={it.border === false ? on : btn} onClick={() => up({ border: false })}>
              no border
            </button>
          </Row>
        )}
        <Row label="Layer">
          <button className={btn} onClick={() => nb.reorderItem(key, it.id, 'back')}>
            to back
          </button>
          <button className={btn} onClick={() => nb.reorderItem(key, it.id, -1)}>
            backward
          </button>
          <button className={btn} onClick={() => nb.reorderItem(key, it.id, 1)}>
            forward
          </button>
          <button className={btn} onClick={() => nb.reorderItem(key, it.id, 'front')}>
            to front
          </button>
        </Row>
        <Row label="">
          <button className={it.locked ? on : btn} onClick={() => up({ locked: !it.locked })}>
            {it.locked ? '🔒 locked' : '🔓 lock in place'}
          </button>
          <button className={btn} onClick={() => nb.removeItem(key, it.id)}>
            🗑 remove
          </button>
        </Row>
      </div>
    </section>
  )
}
