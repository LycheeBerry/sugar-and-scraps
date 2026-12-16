import { useCallback, useMemo, type CSSProperties, type ReactNode } from 'react'
import { CONTENTS_PAGE } from '../notebook/book'
import { BINDING_IDS, BINDINGS } from '../notebook/bindings'
import { GINGHAM, LAYOUTS, TAB_STYLES, type GinghamColor, type Layout, type Paper, type TabStyle } from '../notebook/data'
import { PagePanel, SelectionPanel } from '../notebook/EditorPanel'
import { FlipBook, type TabItem } from '../notebook/FlipBook'
import { useNotebookPages } from '../notebook/NotebookPages'
import { SetupFlow } from '../notebook/SetupFlow'
import { StickerStudio } from '../notebook/StickerStudio'
import { NotebookProvider, useNotebook } from '../notebook/store'

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-2.5 py-1 text-xs font-bold transition ${on ? 'bg-gingham text-white' : 'bg-white text-gingham ring-1 ring-petal hover:bg-petal/40'}`}
    >
      {children}
    </button>
  )
}

function LookPanel() {
  const { appearance, setAppearance, startOver, loadSample } = useNotebook()
  const input = 'w-20 rounded-md border border-petal bg-white px-2 py-1 text-center text-xs text-cocoa outline-none focus:border-bubblegum'
  const row = 'grid grid-cols-[72px_1fr] items-center gap-2'
  const label = 'text-xs font-bold text-cocoa/60'
  return (
    <section className="rounded-2xl bg-white/90 p-4 text-sm text-cocoa shadow-sm ring-1 ring-petal">
      <h2 className="font-serif text-xl text-gingham">Notebook look</h2>
      <div className="mt-3 space-y-2.5">
        <div className={row}>
          <span className={label}>Layout</span>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(LAYOUTS) as Layout[]).map((l) => (
              <Chip key={l} on={appearance.layout === l} onClick={() => setAppearance({ layout: l })}>
                {LAYOUTS[l].label}
              </Chip>
            ))}
          </div>
        </div>
        <div className={row}>
          <span className={label}>Tabs</span>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(TAB_STYLES) as TabStyle[]).map((t) => (
              <Chip key={t} on={appearance.tabs === t} onClick={() => setAppearance({ tabs: t })}>
                {TAB_STYLES[t]}
              </Chip>
            ))}
          </div>
        </div>
        <div className={row}>
          <span className={label}>Binding</span>
          <div className="flex flex-wrap gap-1.5">
            {BINDING_IDS.map((id) => (
              <Chip key={id} on={appearance.binding === id} onClick={() => setAppearance({ binding: id })}>
                {BINDINGS[id].label}
              </Chip>
            ))}
          </div>
        </div>
        <div className={row}>
          <span className={label}>Gingham</span>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(GINGHAM) as GinghamColor[]).map((g) => (
              <button
                key={g}
                aria-label={GINGHAM[g].label}
                title={GINGHAM[g].label}
                onClick={() => setAppearance({ gingham: g })}
                className={`gingham-red h-7 w-7 rounded-full ring-2 ring-offset-2 ${appearance.gingham === g ? 'ring-cocoa' : 'ring-transparent'}`}
                style={{ '--gingham-rgb': GINGHAM[g].rgb, '--check': '7px' } as CSSProperties}
              />
            ))}
          </div>
        </div>
        <div className={row}>
          <span className={label}>Paper</span>
          <div className="flex flex-wrap gap-1.5">
            {(['lined', 'grid', 'dots', 'plain'] as Paper[]).map((p) => (
              <Chip key={p} on={appearance.paper === p} onClick={() => setAppearance({ paper: p })}>
                {p}
              </Chip>
            ))}
          </div>
        </div>
        <div className={row}>
          <span className={label}>Cover</span>
          <div className="flex flex-wrap items-center gap-1.5">
            <input className={input} value={appearance.title.top} maxLength={8} onChange={(e) => setAppearance({ title: { ...appearance.title, top: e.target.value.toUpperCase() } })} />
            <input className={input} value={appearance.title.mid} maxLength={12} onChange={(e) => setAppearance({ title: { ...appearance.title, mid: e.target.value } })} />
            <input className={input} value={appearance.title.bottom} maxLength={8} onChange={(e) => setAppearance({ title: { ...appearance.title, bottom: e.target.value.toUpperCase() } })} />
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-3 border-t border-dashed border-petal pt-3 text-xs">
        <button className="font-bold text-cherry underline" onClick={startOver}>
          start over (setup)
        </button>
        <button className="font-bold text-cherry underline" onClick={loadSample}>
          load the sample book
        </button>
      </div>
    </section>
  )
}

function Cookbook() {
  const nb = useNotebook()
  const pages = useNotebookPages()
  const onPage = useCallback(
    (i: number) => {
      nb.setCurrent(i)
      nb.jumpRef.current = null
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const tabs: TabItem[] = useMemo(
    () =>
      nb.categories
        .filter((c) => nb.book.sectionPage[c.id] !== undefined)
        .map((c) => ({ id: c.id, label: c.name, color: c.color, page: nb.book.sectionPage[c.id] })),
    [nb.categories, nb.book],
  )
  const start = Math.min(nb.jumpRef.current ?? nb.current, pages.length - 1)
  const edit = nb.mode === 'edit'
  // rebuild the flip book when the page structure changes
  const structure = pages.map((p) => p.key).join('|')

  return (
    <div className={`mx-auto grid w-full max-w-[1440px] gap-6 ${edit ? 'xl:grid-cols-[1fr_300px]' : ''}`}>
      <div className="flex min-w-0 flex-col items-center">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div role="radiogroup" aria-label="mode" className="flex rounded-full bg-white p-1 shadow-sm ring-1 ring-petal">
            {(['view', 'edit'] as const).map((m) => (
              <button
                key={m}
                role="radio"
                aria-checked={nb.mode === m}
                onClick={() => nb.setMode(m)}
                className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${nb.mode === m ? 'bg-gingham text-white' : 'text-gingham hover:bg-petal/40'}`}
              >
                {m === 'view' ? '📖 View' : '✏️ Edit'}
              </button>
            ))}
          </div>
          <div className="flex gap-1">
            <button onClick={() => nb.goTo(Math.max(0, nb.current - 1))} className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-gingham ring-1 ring-petal hover:bg-petal/40" aria-label="previous page">
              ←
            </button>
            <button onClick={() => nb.goTo(CONTENTS_PAGE)} className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-gingham ring-1 ring-petal hover:bg-petal/40">
              contents
            </button>
            <button onClick={() => nb.goTo(nb.current + 2)} className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-gingham ring-1 ring-petal hover:bg-petal/40" aria-label="next page">
              →
            </button>
          </div>
        </div>
        <p className="font-script mt-2 text-center text-2xl text-[#b8304a]">
          {edit ? 'editing: click a page, text or sticker' : nb.current === 0 ? 'tap the cover, or drag its corner' : 'drag a page corner to curl it over'}
        </p>
        {nb.saveError && <p className="mt-1 text-xs font-bold text-cherry">{nb.saveError}</p>}

        <div className="mt-8 w-full max-w-[960px] px-8 sm:px-14">
          <FlipBook
            key={structure}
            pages={pages}
            binding={nb.appearance.binding}
            startPage={start}
            editMode={edit}
            onPage={onPage}
            goToRef={nb.goToRef}
            tabs={tabs}
            tabStyle={nb.appearance.tabs}
          />
        </div>

        {edit && (
          <div className="mt-10 grid w-full max-w-[1000px] gap-4 md:grid-cols-2">
            <PagePanel />
            <SelectionPanel />
            <div className="md:col-span-2">
              <LookPanel />
            </div>
          </div>
        )}
      </div>
      {edit && (
        <aside className="xl:sticky xl:top-6 xl:self-start">
          <StickerStudio />
        </aside>
      )}
    </div>
  )
}

function Page() {
  const nb = useNotebook()
  return (
    <main className="min-h-dvh bg-[#fbeef0] px-4 pb-12 pt-16" style={{ '--gingham-rgb': GINGHAM[nb.appearance.gingham].rgb } as CSSProperties}>
      {nb.setupDone ? <Cookbook /> : <SetupFlow />}
    </main>
  )
}

export default function FlipDemo() {
  return (
    <NotebookProvider>
      <Page />
    </NotebookProvider>
  )
}
