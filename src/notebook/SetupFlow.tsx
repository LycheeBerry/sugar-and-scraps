import { useState, type CSSProperties, type ReactNode } from 'react'
import { BINDING_IDS, BINDINGS } from './bindings'
import { DEFAULT_TITLE } from './CoverArt'
import {
  DEFAULT_APPEARANCE,
  DISH_SUGGESTIONS,
  GINGHAM,
  LAYOUTS,
  TAB_COLORS,
  TAB_STYLES,
  type Appearance,
  type Category,
  type GinghamColor,
  type Layout,
  type Paper,
  type Profile,
  type Recipe,
  type TabStyle,
} from './data'
import { Notebook } from './Notebook'
import { PIXEL_ICON_IDS, PixelIcon, type PixelIconId } from './pixel'
import { useNotebook } from './store'

const LEVELS = ['just starting', 'home cook', 'sous chef', 'head chef']
const chip = (onState: boolean) =>
  `rounded-full px-3 py-1.5 text-sm font-bold transition ${onState ? 'bg-gingham text-white' : 'bg-white text-gingham ring-1 ring-petal hover:bg-petal/40'}`
const input = 'w-full rounded-xl border-2 border-petal bg-white px-3 py-2 text-cocoa outline-none focus:border-bubblegum'

function LayoutThumb({ layout }: { layout: Layout }) {
  const line = 'h-[3px] rounded bg-cocoa/25'
  const page = 'relative h-full flex-1 rounded-sm bg-cream p-1.5 shadow-inner'
  return (
    <div className="flex h-20 w-32 gap-0.5 rounded-md bg-[#e9d6c8] p-1">
      {layout === 'spread' && (
        <>
          <div className={page}>
            <div className="mb-1 h-1.5 w-8 rounded bg-gingham/70" />
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className={`${line} mb-1 w-${i % 2 ? 10 : 8}`} />
            ))}
          </div>
          <div className={page}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className={`${line} mb-1`} />
            ))}
          </div>
        </>
      )}
      {layout === 'single' && (
        <>
          <div className={page}>
            <div className="mb-1 h-1.5 w-8 rounded bg-gingham/70" />
            <div className="grid grid-cols-2 gap-1">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className={line} />
              ))}
            </div>
            <div className="my-1 h-px bg-bubblegum" />
            {[1, 2, 3].map((i) => (
              <div key={i} className={`${line} mb-1`} />
            ))}
          </div>
          <div className={page}>
            <div className="mb-1 h-1.5 w-8 rounded bg-gingham/70" />
            <div className="grid grid-cols-2 gap-1">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className={line} />
              ))}
            </div>
            <div className="my-1 h-px bg-bubblegum" />
            {[1, 2, 3].map((i) => (
              <div key={i} className={`${line} mb-1`} />
            ))}
          </div>
        </>
      )}
      {layout === 'card' && (
        <>
          {[0, 1].map((n) => (
            <div key={n} className={page}>
              <div className="absolute right-1 top-1 h-5 w-5 rotate-6 bg-white p-0.5 shadow">
                <div className="h-full w-full bg-petal" />
              </div>
              <div className="absolute bottom-1.5 left-1 right-1 h-8 -rotate-2 rounded-sm bg-white p-1 shadow">
                <div className="mb-0.5 h-1 w-6 rounded bg-gingham/70" />
                <div className={`${line} mb-0.5`} />
                <div className={line} />
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  )
}

function Step({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div className="animate-rise">
      <h2 className="font-serif text-3xl text-gingham">{title}</h2>
      <p className="font-hand mt-1 text-xl text-cocoa/70">{hint}</p>
      <div className="mt-5">{children}</div>
    </div>
  )
}

export function SetupFlow() {
  const nb = useNotebook()
  const [step, setStep] = useState(0)
  const [profile, setProfile] = useState<Profile>({ name: '', avatar: 'chef', level: 'home cook', favorite: '' })
  const [look, setLook] = useState<Appearance>({ ...DEFAULT_APPEARANCE, title: DEFAULT_TITLE })
  const [coverNow, setCoverNow] = useState<boolean | null>(null)
  const [dishes, setDishes] = useState<{ name: string; icon: PixelIconId }[]>([DISH_SUGGESTIONS[0], DISH_SUGGESTIONS[7]])
  const [custom, setCustom] = useState('')

  const steps = ['Chef profile', 'Layout', 'Cover', 'Dishes', 'Ready']
  const canNext = [profile.name.trim().length > 0, true, coverNow !== null, dishes.length > 0, true][step]

  function finish() {
    const categories: Category[] = dishes.map((d, i) => ({ id: `c-${i}-${Date.now().toString(36)}`, name: d.name, icon: d.icon, color: TAB_COLORS[i % TAB_COLORS.length] }))
    const recipes: Recipe[] = categories.map((c) => ({
      id: `r-${c.id}`,
      category: c.id,
      title: `My first ${c.name.toLowerCase()} recipe`,
      meta: 'serves ? · ? min',
      ingredients: ['tap edit to add ingredients'],
      steps: ['tap edit to add steps'],
      note: '',
    }))
    nb.finishSetup({ profile: { ...profile, name: profile.name.trim() }, signedIn: true, appearance: look, categories, recipes, decor: {}, extraPages: [] })
  }

  return (
    <div className="mx-auto w-full max-w-3xl rounded-3xl bg-white/90 p-6 shadow-[0_20px_40px_-20px_rgb(120_30_40/0.4)] ring-1 ring-petal sm:p-10">
      <ol className="mb-6 flex flex-wrap gap-2 text-xs font-bold">
        {steps.map((s, i) => (
          <li key={s} className={`rounded-full px-3 py-1 ${i === step ? 'bg-gingham text-white' : i < step ? 'bg-petal text-cocoa' : 'bg-blush text-cocoa/50'}`}>
            {i + 1}. {s}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <Step title="Create your chef profile" hint="this goes on the first page of your book">
          <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
            <div className="flex flex-col items-center gap-2">
              <div className="grid h-24 w-24 place-items-center rounded-full bg-blush ring-4 ring-petal">
                <PixelIcon id={profile.avatar} size={60} />
              </div>
              <div className="grid grid-cols-4 gap-1">
                {PIXEL_ICON_IDS.map((id) => (
                  <button key={id} aria-label={id} onClick={() => setProfile({ ...profile, avatar: id })} className={`rounded-md p-1 ring-2 ${profile.avatar === id ? 'bg-blush ring-gingham' : 'ring-transparent hover:bg-blush'}`}>
                    <PixelIcon id={id} size={24} />
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-bold text-cocoa/70">
                Chef name
                <input className={`${input} mt-1`} value={profile.name} placeholder="e.g. Chef Strawberry" onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
              </label>
              <div>
                <span className="text-sm font-bold text-cocoa/70">Cooking level</span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {LEVELS.map((l) => (
                    <button key={l} className={chip(profile.level === l)} onClick={() => setProfile({ ...profile, level: l })}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <label className="block text-sm font-bold text-cocoa/70">
                Favourite dish
                <input className={`${input} mt-1`} value={profile.favorite} placeholder="strawberry shortcake" onChange={(e) => setProfile({ ...profile, favorite: e.target.value })} />
              </label>
            </div>
          </div>
        </Step>
      )}

      {step === 1 && (
        <Step title="Pick your cookbook layout" hint="how should each recipe sit on the page?">
          <div className="grid gap-3 sm:grid-cols-3">
            {(Object.keys(LAYOUTS) as Layout[]).map((l) => (
              <button
                key={l}
                onClick={() => setLook({ ...look, layout: l })}
                className={`flex flex-col items-center gap-2 rounded-2xl p-3 text-center ring-2 transition ${look.layout === l ? 'bg-blush ring-gingham' : 'bg-white ring-petal hover:bg-blush/60'}`}
              >
                <LayoutThumb layout={l} />
                <span className="font-serif text-lg text-gingham">{LAYOUTS[l].label}</span>
                <span className="text-xs text-cocoa/70">{LAYOUTS[l].blurb}</span>
              </button>
            ))}
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-[90px_1fr] sm:items-center">
            <span className="text-sm font-bold text-cocoa/70">Paper</span>
            <div className="flex flex-wrap gap-1.5">
              {(['lined', 'grid', 'dots', 'plain'] as Paper[]).map((p) => (
                <button key={p} className={chip(look.paper === p)} onClick={() => setLook({ ...look, paper: p })}>
                  {p}
                </button>
              ))}
            </div>
            <span className="text-sm font-bold text-cocoa/70">Section tabs</span>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(TAB_STYLES) as TabStyle[]).map((t) => (
                <button key={t} className={chip(look.tabs === t)} onClick={() => setLook({ ...look, tabs: t })}>
                  {TAB_STYLES[t]}
                </button>
              ))}
            </div>
          </div>
        </Step>
      )}

      {step === 2 && (
        <Step title="Design your cover?" hint="you can always change it later in edit mode">
          <div className="flex flex-wrap gap-2">
            <button className={chip(coverNow === true)} onClick={() => setCoverNow(true)}>
              ✏️ design it now
            </button>
            <button className={chip(coverNow === false)} onClick={() => setCoverNow(false)}>
              ⏰ maybe later
            </button>
          </div>
          {coverNow && (
            <div className="mt-5 grid items-center gap-6 sm:grid-cols-[auto_1fr]" style={{ '--gingham-rgb': GINGHAM[look.gingham].rgb } as CSSProperties}>
              <div className="pl-6">
                <Notebook binding={look.binding} scale={0.5} title={look.title} comingSoon={false} />
              </div>
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-bold text-cocoa/70">Gingham</span>
                  <div className="mt-1 flex gap-2">
                    {(Object.keys(GINGHAM) as GinghamColor[]).map((g) => (
                      <button
                        key={g}
                        aria-label={GINGHAM[g].label}
                        onClick={() => setLook({ ...look, gingham: g })}
                        className={`gingham-red h-8 w-8 rounded-full ring-2 ring-offset-2 ${look.gingham === g ? 'ring-cocoa' : 'ring-transparent'}`}
                        style={{ '--gingham-rgb': GINGHAM[g].rgb, '--check': '8px' } as CSSProperties}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-sm font-bold text-cocoa/70">Cover words</span>
                  <div className="mt-1 grid grid-cols-3 gap-2">
                    <input className={input} value={look.title.top} maxLength={8} onChange={(e) => setLook({ ...look, title: { ...look.title, top: e.target.value.toUpperCase() } })} />
                    <input className={input} value={look.title.mid} maxLength={12} onChange={(e) => setLook({ ...look, title: { ...look.title, mid: e.target.value } })} />
                    <input className={input} value={look.title.bottom} maxLength={8} onChange={(e) => setLook({ ...look, title: { ...look.title, bottom: e.target.value.toUpperCase() } })} />
                  </div>
                </div>
                <div>
                  <span className="text-sm font-bold text-cocoa/70">Binding</span>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {BINDING_IDS.map((b) => (
                      <button key={b} className={chip(look.binding === b)} onClick={() => setLook({ ...look, binding: b })}>
                        {BINDINGS[b].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </Step>
      )}

      {step === 3 && (
        <Step title="What dishes should your book start with?" hint="each one becomes a section with its own tab">
          <div className="flex flex-wrap gap-2">
            {DISH_SUGGESTIONS.map((d) => {
              const picked = dishes.some((x) => x.name === d.name)
              return (
                <button
                  key={d.name}
                  className={`${chip(picked)} inline-flex items-center gap-1.5`}
                  onClick={() => setDishes(picked ? dishes.filter((x) => x.name !== d.name) : [...dishes, d])}
                >
                  <PixelIcon id={d.icon} size={18} /> {d.name}
                </button>
              )
            })}
            {dishes
              .filter((d) => !DISH_SUGGESTIONS.some((s) => s.name === d.name))
              .map((d) => (
                <button key={d.name} className={`${chip(true)} inline-flex items-center gap-1.5`} onClick={() => setDishes(dishes.filter((x) => x.name !== d.name))}>
                  <PixelIcon id={d.icon} size={18} /> {d.name} ×
                </button>
              ))}
          </div>
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              const n = custom.trim()
              if (n && !dishes.some((d) => d.name.toLowerCase() === n.toLowerCase())) setDishes([...dishes, { name: n, icon: 'cupcake' }])
              setCustom('')
            }}
          >
            <input className={input} placeholder="add your own, e.g. Grandma's classics" value={custom} onChange={(e) => setCustom(e.target.value)} />
            <button className={chip(false)}>add</button>
          </form>
        </Step>
      )}

      {step === 4 && (
        <Step title="Ready to make your cookbook!" hint="after this you can add pages, recipes and stickers in edit mode">
          <ul className="font-hand space-y-1 text-xl text-cocoa">
            <li>
              ♡ chef: <b>{profile.name}</b> ({profile.level})
            </li>
            <li>♡ layout: {LAYOUTS[look.layout].label.toLowerCase()}, {look.paper} paper, {TAB_STYLES[look.tabs].toLowerCase()}</li>
            <li>♡ cover: {coverNow ? `${look.title.top} ${look.title.mid} ${look.title.bottom}` : 'design later'}</li>
            <li>♡ sections: {dishes.map((d) => d.name).join(', ')}</li>
          </ul>
        </Step>
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        <button className="text-sm font-bold text-cocoa/60 underline disabled:opacity-0" disabled={step === 0} onClick={() => setStep(step - 1)}>
          ← back
        </button>
        <button className="text-xs text-cocoa/50 underline" onClick={nb.loadSample}>
          skip and show me the sample book
        </button>
        {step < 4 ? (
          <button disabled={!canNext} className="font-serif rounded-full bg-gingham px-6 py-2.5 text-lg text-white shadow-[0_4px_0_#9c2236] disabled:opacity-40" onClick={() => setStep(step + 1)}>
            next →
          </button>
        ) : (
          <button className="font-serif rounded-full bg-gingham px-6 py-2.5 text-lg text-white shadow-[0_4px_0_#9c2236]" onClick={finish}>
            make my cookbook ♡
          </button>
        )}
      </div>
    </div>
  )
}
