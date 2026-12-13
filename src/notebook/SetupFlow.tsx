import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { LetterTiles } from '../components/LetterTiles'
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
import { Avatar, PIXEL_ICON_IDS, PixelIcon, type PixelIconId } from './pixel'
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
            <div key={n} className={`${page} flex flex-col gap-1 p-1`}>
              {[0, 1].map((m) => (
                <div key={m} className={`aspect-[5/3] w-full rounded-[2px] bg-white p-0.5 shadow ${m ? 'rotate-2' : '-rotate-2'}`}>
                  <div className="mb-0.5 h-[2px] bg-gingham/50" />
                  <div className={`${line} mb-0.5 h-[2px]`} />
                  <div className={`${line} h-[2px]`} />
                </div>
              ))}
            </div>
          ))}
        </>
      )}
    </div>
  )
}

/** A card that tilts toward the pointer with a little shine, and bursts when picked. */
function TiltCard({ on, onClick, children, className = '' }: { on: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLButtonElement>(null)
  const [t, setT] = useState({ x: 0, y: 0, gx: 50, gy: 50, hover: false })
  const [burst, setBurst] = useState(0)
  return (
    <button
      ref={ref}
      onClick={() => {
        setBurst((b) => b + 1)
        onClick()
      }}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width
        const py = (e.clientY - r.top) / r.height
        setT({ x: (0.5 - py) * 14, y: (px - 0.5) * 16, gx: px * 100, gy: py * 100, hover: true })
      }}
      onPointerLeave={() => setT({ x: 0, y: 0, gx: 50, gy: 50, hover: false })}
      className={`relative rounded-2xl p-3 text-center transition-[box-shadow,background-color] duration-300 [transform-style:preserve-3d] ${
        on ? 'bg-blush shadow-[0_18px_30px_-14px_rgb(184_48_74/0.55),0_0_0_3px_#d63a4f]' : 'bg-white shadow-[0_10px_20px_-14px_rgb(90_20_35/0.45),0_0_0_1.5px_#f7c6d3]'
      } ${className}`}
      style={{
        transform: `perspective(700px) rotateX(${t.x}deg) rotateY(${t.y}deg) translateY(${on ? -6 : t.hover ? -3 : 0}px)`,
        transition: t.hover ? 'transform 60ms linear, box-shadow .3s, background-color .3s' : 'transform .5s cubic-bezier(.2,.8,.3,1.4), box-shadow .3s, background-color .3s',
      }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300"
        style={{ opacity: t.hover ? 1 : 0, background: `radial-gradient(circle at ${t.gx}% ${t.gy}%, rgb(255 255 255 / 0.75), transparent 45%)` }}
      />
      {on && burst > 0 && <Burst key={burst} />}
      <span className="relative block" style={{ transform: 'translateZ(24px)' }}>
        {children}
      </span>
    </button>
  )
}

/** A little pop of hearts and sparkles. */
function Burst() {
  const bits = ['♡', '✦', '♥', '✧', '♡', '✦', '♥', '✧']
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 z-10">
      {bits.map((b, i) => {
        const a = (i / bits.length) * Math.PI * 2
        return (
          <span
            key={i}
            className="animate-burst absolute text-lg"
            style={{ '--bx': `${Math.cos(a) * 70}px`, '--by': `${Math.sin(a) * 52}px`, color: i % 2 ? '#f48fb1' : '#d63a4f', animationDelay: `${(i % 3) * 25}ms` } as CSSProperties}
          >
            {b}
          </span>
        )
      })}
    </span>
  )
}

/** Winding trail across the top; the chef hops from stop to stop. */
const STOPS: { label: string; icon: PixelIconId }[] = [
  { label: 'Chef', icon: 'chef' },
  { label: 'Layout', icon: 'toast' },
  { label: 'Cover', icon: 'strawberry' },
  { label: 'Dishes', icon: 'onigiri' },
  { label: 'Ready', icon: 'cupcake' },
]

function Trail({ step, avatar, go }: { step: number; avatar: PixelIconId; go: (i: number) => void }) {
  const pct = (i: number) => 6 + (i / (STOPS.length - 1)) * 88
  return (
    <div className="relative mx-auto mb-4 h-[92px] w-full max-w-xl">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-x-0 top-[34px] h-10 w-full">
        <path d="M6 20 C 20 2, 30 38, 50 20 S 80 2, 94 20" fill="none" stroke="#f7a8c0" strokeWidth="1.2" strokeDasharray="2 2.4" vectorEffect="non-scaling-stroke" />
      </svg>
      {STOPS.map((s, i) => (
        <button
          key={s.label}
          disabled={i > step}
          onClick={() => go(i)}
          className={`absolute top-[38px] flex -translate-x-1/2 flex-col items-center transition ${i <= step ? 'opacity-100' : 'opacity-45'}`}
          style={{ left: `${pct(i)}%` }}
        >
          <span className={`grid h-8 w-8 place-items-center rounded-full ${i < step ? 'bg-petal' : i === step ? 'bg-white ring-2 ring-gingham' : 'bg-white ring-1 ring-petal'}`}>
            <PixelIcon id={s.icon} size={20} />
          </span>
          <span className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-cocoa/60">{s.label}</span>
        </button>
      ))}
      <span key={step} className="animate-hop absolute top-0 -translate-x-1/2 transition-[left] duration-700 ease-out" style={{ left: `${pct(step)}%` }}>
        <Avatar id={avatar} size={22} />
      </span>
    </div>
  )
}

function Step({ title, hint, children, dir }: { title: string; hint: string; children: ReactNode; dir: 1 | -1 }) {
  return (
    <div className={dir > 0 ? 'animate-card-in' : 'animate-card-back'}>
      <h2 className="font-serif text-3xl text-gingham">{title}</h2>
      <p className="font-hand mt-1 text-xl text-cocoa/70">{hint}</p>
      <div className="mt-5">{children}</div>
    </div>
  )
}

const LEVEL_HATS = [1, 2, 3, 4]

export function SetupFlow() {
  const nb = useNotebook()
  const [step, setStepRaw] = useState(0)
  const [dir, setDir] = useState<1 | -1>(1)
  const [profile, setProfile] = useState<Profile>({ name: '', avatar: 'chef', level: 'home cook', favorite: '' })
  const [look, setLook] = useState<Appearance>({ ...DEFAULT_APPEARANCE, title: DEFAULT_TITLE })
  const [coverNow, setCoverNow] = useState<boolean | null>(null)
  const [dishes, setDishes] = useState<{ name: string; icon: PixelIconId }[]>([DISH_SUGGESTIONS[0], DISH_SUGGESTIONS[7]])
  const [custom, setCustom] = useState('')
  const [spin, setSpin] = useState(0)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  const setStep = (n: number) => {
    setDir(n >= step ? 1 : -1)
    setStepRaw(n)
  }
  const canNext = [profile.name.trim().length > 0, true, coverNow !== null, dishes.length > 0, true][step]
  const levelIdx = Math.max(0, LEVELS.indexOf(profile.level))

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
    <div className="relative mx-auto w-full max-w-3xl">
      <Trail step={step} avatar={profile.avatar} go={setStep} />
      {/* the stack of cards waiting underneath */}
      <div aria-hidden className="absolute inset-x-6 bottom-[-14px] top-[110px] rotate-[2.2deg] rounded-3xl bg-[#fde4ec] shadow-sm" />
      <div aria-hidden className="absolute inset-x-3 bottom-[-7px] top-[104px] -rotate-[1.4deg] rounded-3xl bg-[#fff3f6] shadow-sm" />
      <div
        className="relative overflow-hidden rounded-3xl bg-white p-6 shadow-[0_24px_44px_-22px_rgb(120_30_40/0.5)] ring-1 ring-petal sm:p-10"
        style={{ backgroundImage: 'radial-gradient(rgb(247 168 192 / 0.22) 1px, transparent 1.4px)', backgroundSize: '16px 16px' }}
      >
        <div key={step}>
          {step === 0 && (
            <Step dir={dir} title="Create your chef profile" hint="this goes on the first page of your book">
              <div className="grid gap-6 sm:grid-cols-[auto_1fr]">
                <div className="flex flex-col items-center gap-3">
                  <div key={`${profile.avatar}-${spin}`} className="animate-pop grid h-28 w-28 place-items-center">
                    <div className="animate-bob">
                      <Avatar id={profile.avatar} size={64} />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {PIXEL_ICON_IDS.map((id) => (
                      <button
                        key={id}
                        aria-label={id}
                        onClick={() => {
                          setProfile({ ...profile, avatar: id })
                          setSpin((n) => n + 1)
                        }}
                        className={`rounded-md p-1 ring-2 transition hover:-translate-y-1 hover:rotate-6 ${profile.avatar === id ? 'bg-blush ring-gingham' : 'ring-transparent hover:bg-blush'}`}
                      >
                        <PixelIcon id={id} size={24} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <label className="block text-sm font-bold text-cocoa/70">
                    Chef name
                    <input className={`${input} mt-1`} value={profile.name} maxLength={18} placeholder="e.g. Chef Strawberry" onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                  </label>
                  <div className="min-h-[44px] text-[26px]">
                    {profile.name.trim() ? (
                      <span className="flex flex-wrap justify-center gap-x-4 gap-y-1">
                        {profile.name.trim().toUpperCase().slice(0, 18).split(/\s+/).map((w, i) => (
                          <LetterTiles key={i} text={w} arc="none" animate={false} />
                        ))}
                      </span>
                    ) : (
                      <p className="font-hand text-center text-lg text-cocoa/40">your name appears here in letter tiles</p>
                    )}
                  </div>
                  <div>
                    <span className="text-sm font-bold text-cocoa/70">Cooking level</span>
                    <div className="mt-1 flex items-end gap-2">
                      {LEVELS.map((l, i) => (
                        <button
                          key={l}
                          onClick={() => setProfile({ ...profile, level: l })}
                          className="group flex flex-1 flex-col items-center gap-1"
                          title={l}
                        >
                          <span className="flex h-9 items-end">
                            {LEVEL_HATS.slice(0, i + 1).map((h) => (
                              <span key={h} className={`-ml-1 transition ${i <= levelIdx ? (i === levelIdx ? 'animate-stamp' : '') : 'opacity-25 grayscale'} group-hover:-translate-y-0.5`}>
                                <PixelIcon id="chef" size={22 + i * 2} />
                              </span>
                            ))}
                          </span>
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${profile.level === l ? 'bg-gingham text-white' : 'text-cocoa/60'}`}>{l}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="block text-sm font-bold text-cocoa/70">
                    Favorite dish
                    <input className={`${input} mt-1`} value={profile.favorite} placeholder="strawberry shortcake" onChange={(e) => setProfile({ ...profile, favorite: e.target.value })} />
                  </label>
                </div>
              </div>
            </Step>
          )}

          {step === 1 && (
            <Step dir={dir} title="Pick your cookbook layout" hint="how should each recipe sit on the page?">
              <div className="grid gap-4 sm:grid-cols-3">
                {(Object.keys(LAYOUTS) as Layout[]).map((l) => (
                  <TiltCard key={l} on={look.layout === l} onClick={() => setLook({ ...look, layout: l })} className="flex flex-col items-center">
                    <span className="flex justify-center">
                      <LayoutThumb layout={l} />
                    </span>
                    <span className="font-serif mt-2 block text-lg text-gingham">{LAYOUTS[l].label}</span>
                    <span className="block text-xs text-cocoa/70">{LAYOUTS[l].blurb}</span>
                  </TiltCard>
                ))}
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-[100px_1fr] sm:items-center">
                <span className="text-sm font-bold text-cocoa/70">Paper</span>
                <div className="flex flex-wrap gap-2">
                  {(['lined', 'grid', 'dots', 'plain'] as Paper[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => setLook({ ...look, paper: p })}
                      className={`h-14 w-12 rounded-sm bg-cream shadow transition hover:-translate-y-1 hover:-rotate-3 ${look.paper === p ? '-translate-y-1 ring-2 ring-gingham' : ''}`}
                      style={{ backgroundImage: PAPER_SWATCH[p], backgroundColor: '#fffaf2', backgroundSize: p === 'dots' ? '6px 6px' : undefined }}
                      title={p}
                    >
                      <span className="sr-only">{p}</span>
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
            <Step dir={dir} title="Design your cover?" hint="you can always change it later in edit mode">
              <div className="grid grid-cols-2 gap-4">
                <TiltCard on={coverNow === true} onClick={() => setCoverNow(true)}>
                  <span className="block text-4xl">✏️</span>
                  <span className="font-serif block text-xl text-gingham">design it now</span>
                  <span className="block text-xs text-cocoa/60">pick your gingham, words and binding</span>
                </TiltCard>
                <TiltCard on={coverNow === false} onClick={() => setCoverNow(false)}>
                  <span className="block text-4xl">⏰</span>
                  <span className="font-serif block text-xl text-gingham">maybe later</span>
                  <span className="block text-xs text-cocoa/60">start with the classic red cover</span>
                </TiltCard>
              </div>
              {coverNow && (
                <div className="animate-card-in mt-6 grid items-center gap-6 sm:grid-cols-[auto_1fr]" style={{ '--gingham-rgb': GINGHAM[look.gingham].rgb } as CSSProperties}>
                  <div
                    className="pl-6"
                    onPointerMove={(e) => {
                      const r = e.currentTarget.getBoundingClientRect()
                      setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -14, y: ((e.clientX - r.left) / r.width - 0.5) * 18 })
                    }}
                    onPointerLeave={() => setTilt({ x: 0, y: 0 })}
                  >
                    <div className="transition-transform duration-200 ease-out" style={{ transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}>
                      <Notebook binding={look.binding} scale={0.5} title={look.title} comingSoon={false} />
                    </div>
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
                            className={`gingham-red h-9 w-9 rounded-full ring-2 ring-offset-2 transition hover:scale-110 ${look.gingham === g ? 'scale-110 ring-cocoa' : 'ring-transparent'}`}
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
            <Step dir={dir} title="What dishes should your book start with?" hint="tap a dish to drop it in the bowl; each one becomes a section with its own tab">
              <div className="flex flex-wrap gap-2">
                {DISH_SUGGESTIONS.map((d) => {
                  const picked = dishes.some((x) => x.name === d.name)
                  return (
                    <button
                      key={d.name}
                      className={`${chip(picked)} inline-flex items-center gap-1.5 hover:-translate-y-0.5`}
                      onClick={() => setDishes(picked ? dishes.filter((x) => x.name !== d.name) : [...dishes, d])}
                    >
                      <PixelIcon id={d.icon} size={18} /> {d.name}
                    </button>
                  )
                })}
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
              {/* the mixing bowl */}
              <div className="relative mx-auto mt-6 h-[150px] max-w-md">
                <svg viewBox="0 0 300 70" className="absolute inset-x-0 bottom-0 w-full" aria-hidden>
                  <path d="M8 6 H292 C 286 46, 240 66, 150 66 C 60 66, 14 46, 8 6 Z" fill="#fde4ec" stroke="#d63a4f" strokeWidth="3" />
                  <path d="M8 6 H292" stroke="#f7a8c0" strokeWidth="8" strokeLinecap="round" />
                  {[40, 80, 120, 160, 200, 240].map((x) => (
                    <circle key={x} cx={x + 10} cy={30 + Math.abs(150 - x) / 14} r="4" fill="#fff" opacity="0.8" />
                  ))}
                </svg>
                <div className="absolute inset-x-10 bottom-[48px] top-0 z-[1] flex flex-wrap content-end items-end justify-center gap-x-1 gap-y-0 px-6 pb-2">
                  {dishes.map((d, i) => (
                    <button
                      key={d.name}
                      title={`take out ${d.name}`}
                      onClick={() => setDishes(dishes.filter((x) => x.name !== d.name))}
                      className="animate-drop-in flex flex-col items-center"
                      style={{ '--r': `${((i * 37) % 30) - 15}deg` } as CSSProperties}
                    >
                      <PixelIcon id={d.icon} size={42} className="drop-shadow-[0_2px_0_rgb(90_20_35/0.15)]" />
                      <span className="font-hand -mt-1 max-w-[90px] truncate text-base leading-4 text-cocoa">{d.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </Step>
          )}

          {step === 4 && (
            <Step dir={dir} title="Ready to make your cookbook!" hint="after this you can add pages, recipes and stickers in edit mode">
              <div className="grid items-center gap-6 sm:grid-cols-[auto_1fr]" style={{ '--gingham-rgb': GINGHAM[look.gingham].rgb } as CSSProperties}>
                <div className="animate-bob pl-6">
                  <Notebook binding={look.binding} scale={0.42} title={look.title} comingSoon={false} />
                </div>
                <ul className="font-hand space-y-2 text-xl text-cocoa">
                  <li className="flex items-center gap-2">
                    <Avatar id={profile.avatar} size={22} /> <b>{profile.name}</b>, {profile.level}
                  </li>
                  <li>♡ {LAYOUTS[look.layout].label.toLowerCase()}, {look.paper} paper, {TAB_STYLES[look.tabs].toLowerCase()}</li>
                  <li>♡ cover: {coverNow ? `${look.title.top} ${look.title.mid} ${look.title.bottom}` : 'design later'}</li>
                  <li className="flex flex-wrap items-center gap-1">
                    ♡ sections:
                    {dishes.map((d) => (
                      <span key={d.name} className="inline-flex items-center gap-1 rounded-full bg-blush px-2 text-base">
                        <PixelIcon id={d.icon} size={14} /> {d.name}
                      </span>
                    ))}
                  </li>
                </ul>
              </div>
            </Step>
          )}
        </div>

        <div className="mt-8 flex items-center justify-between gap-3">
          <button className="text-sm font-bold text-cocoa/60 underline disabled:opacity-0" disabled={step === 0} onClick={() => setStep(step - 1)}>
            ← back
          </button>
          <button className="text-xs text-cocoa/50 underline" onClick={nb.loadSample}>
            skip and show me the sample book
          </button>
          {step < 4 ? (
            <button
              disabled={!canNext}
              className="font-serif group rounded-full bg-gingham px-6 py-2.5 text-lg text-white shadow-[0_4px_0_#9c2236] transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_1px_0_#9c2236] disabled:opacity-40"
              onClick={() => setStep(step + 1)}
            >
              next <span className="inline-block transition group-hover:translate-x-1">→</span>
            </button>
          ) : (
            <button className="font-serif animate-glow-btn rounded-full bg-gingham px-6 py-2.5 text-lg text-white shadow-[0_4px_0_#9c2236] transition hover:-translate-y-0.5 active:translate-y-1" onClick={finish}>
              make my cookbook ♡
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

const PAPER_SWATCH: Record<Paper, string> = {
  lined: 'repeating-linear-gradient(transparent 0 6px, rgb(140 180 220 / 0.6) 6px 7px)',
  grid: 'repeating-linear-gradient(transparent 0 5px, rgb(140 180 220 / 0.5) 5px 6px), repeating-linear-gradient(90deg, transparent 0 5px, rgb(140 180 220 / 0.5) 5px 6px)',
  dots: 'radial-gradient(circle, rgb(140 160 200 / 0.8) 0.9px, transparent 1.3px)',
  plain: 'none',
}
