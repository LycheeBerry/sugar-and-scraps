import { useCallback, useState, type CSSProperties, type ReactNode } from 'react'
import { BINDING_IDS, BINDINGS } from '../notebook/bindings'
import { CATEGORIES, GINGHAM, type GinghamColor, type Paper } from '../notebook/data'
import { FlipBook } from '../notebook/FlipBook'
import { useNotebookPages } from '../notebook/NotebookPages'
import { NotebookProvider, useNotebook } from '../notebook/store'

const CATEGORY_ORDER = CATEGORIES.map((c) => c.id)

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3 py-1 text-xs font-bold transition ${on ? 'bg-gingham text-white' : 'bg-white text-gingham ring-1 ring-petal hover:bg-petal/40'}`}
    >
      {children}
    </button>
  )
}

function LookPanel() {
  const { appearance, setAppearance, resetAll } = useNotebook()
  const input = 'w-24 rounded-md border border-petal bg-white px-2 py-1 text-center text-sm text-cocoa outline-none focus:border-bubblegum'
  return (
    <section className="mt-4 w-full max-w-3xl rounded-2xl bg-white/80 p-4 text-sm text-cocoa shadow-sm ring-1 ring-petal">
      <h2 className="font-serif text-xl text-gingham">Notebook look</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-[110px_1fr] sm:items-center">
        <span className="font-bold text-cocoa/70">Binding</span>
        <div className="flex flex-wrap gap-1.5">
          {BINDING_IDS.map((id) => (
            <Chip key={id} on={appearance.binding === id} onClick={() => setAppearance({ binding: id })}>
              {BINDINGS[id].label}
            </Chip>
          ))}
        </div>
        <span className="font-bold text-cocoa/70">Gingham</span>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(GINGHAM) as GinghamColor[]).map((g) => (
            <button
              key={g}
              aria-label={GINGHAM[g].label}
              title={GINGHAM[g].label}
              onClick={() => setAppearance({ gingham: g })}
              className={`gingham-red h-8 w-8 rounded-full ring-2 ring-offset-2 ${appearance.gingham === g ? 'ring-cocoa' : 'ring-transparent'}`}
              style={{ '--gingham-rgb': GINGHAM[g].rgb, '--check': '8px' } as CSSProperties}
            />
          ))}
        </div>
        <span className="font-bold text-cocoa/70">Paper</span>
        <div className="flex flex-wrap gap-1.5">
          {(['lined', 'grid', 'dots', 'plain'] as Paper[]).map((p) => (
            <Chip key={p} on={appearance.paper === p} onClick={() => setAppearance({ paper: p })}>
              {p}
            </Chip>
          ))}
        </div>
        <span className="font-bold text-cocoa/70">Cover words</span>
        <div className="flex flex-wrap items-center gap-2">
          <input className={input} value={appearance.title.top} maxLength={8} onChange={(e) => setAppearance({ title: { ...appearance.title, top: e.target.value.toUpperCase() } })} />
          <input className={input} value={appearance.title.mid} maxLength={12} onChange={(e) => setAppearance({ title: { ...appearance.title, mid: e.target.value } })} />
          <input className={input} value={appearance.title.bottom} maxLength={8} onChange={(e) => setAppearance({ title: { ...appearance.title, bottom: e.target.value.toUpperCase() } })} />
        </div>
      </div>
      <p className="mt-3 text-xs text-cocoa/60">
        In edit mode you can also click any recipe text, profile line or ingredient to change it, add recipes from a section on the contents page, and
        pick an avatar on your profile. Changes save in this browser.{' '}
        <button className="font-bold text-cherry underline" onClick={() => confirmReset(resetAll)}>
          Reset to the sample book
        </button>
      </p>
    </section>
  )
}

function confirmReset(reset: () => void) {
  // Inline confirm without a browser dialog.
  const el = document.getElementById('reset-note')
  if (el?.dataset.armed === '1') {
    reset()
    el.dataset.armed = '0'
    el.textContent = ''
  } else if (el) {
    el.dataset.armed = '1'
    el.textContent = 'Click "Reset" again to confirm.'
  }
}

function Cookbook() {
  const nb = useNotebook()
  const pages = useNotebookPages()
  const [current, setCurrent] = useState(0)
  const onPage = useCallback(
    (i: number) => {
      setCurrent(i)
      nb.jumpRef.current = null
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const start = Math.min(nb.jumpRef.current ?? current, pages.length - 1)
  const edit = nb.mode === 'edit'

  return (
    <main
      className="flex min-h-dvh flex-col items-center bg-[#fbeef0] px-4 pb-10 pt-16"
      style={{ '--gingham-rgb': GINGHAM[nb.appearance.gingham].rgb } as CSSProperties}
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div role="radiogroup" aria-label="mode" className="flex rounded-full bg-white p-1 shadow-sm ring-1 ring-petal">
          {(['view', 'edit'] as const).map((m) => (
            <button
              key={m}
              role="radio"
              aria-checked={nb.mode === m}
              onClick={() => nb.setMode(m)}
              className={`rounded-full px-4 py-1.5 text-sm font-bold capitalize transition ${nb.mode === m ? 'bg-gingham text-white' : 'text-gingham hover:bg-petal/40'}`}
            >
              {m === 'view' ? '📖 view' : '✏️ edit'}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          <button onClick={() => nb.goTo(Math.max(0, current - 1))} className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-gingham ring-1 ring-petal hover:bg-petal/40" aria-label="previous page">
            ←
          </button>
          <button onClick={() => nb.goTo(2)} className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-gingham ring-1 ring-petal hover:bg-petal/40">
            contents
          </button>
          <button onClick={() => nb.goTo(current + 2)} className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-gingham ring-1 ring-petal hover:bg-petal/40" aria-label="next page">
            →
          </button>
        </div>
      </div>
      <p className="font-script mt-2 text-center text-2xl text-[#b8304a]">
        {edit ? 'editing: click any text to change it' : current === 0 ? 'tap the cover, or drag its corner' : 'drag a page corner to curl it over'}
      </p>

      <div className={`mt-6 w-full max-w-[960px] px-6 sm:px-12 ${edit ? 'rounded-3xl outline-2 outline-dashed outline-offset-8 outline-bubblegum/40' : ''}`}>
        <FlipBook
          key={pages.length}
          pages={pages}
          binding={nb.appearance.binding}
          startPage={start}
          editMode={edit}
          onPage={onPage}
          goToRef={nb.goToRef}
        />
      </div>

      {edit && <LookPanel />}
      <p id="reset-note" className="mt-2 text-xs font-bold text-cherry" />
    </main>
  )
}

export default function FlipDemo() {
  return (
    <NotebookProvider categoryOrder={CATEGORY_ORDER}>
      <Cookbook />
    </NotebookProvider>
  )
}
