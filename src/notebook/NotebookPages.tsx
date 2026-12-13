import { useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { useAuth } from '../auth/AuthProvider'
import { Doily } from '../components/Doily'
import { LaceTrim } from '../components/LaceTrim'
import { CoverArt } from './CoverArt'
import { CONTENTS_PAGE, type Entry } from './book'
import { cleanCode, DEMO_BOOKS, SAMPLE_CODE, type BookPreview } from './codes'
import { type Paper as PaperKind, type Recipe } from './data'
import { DecorLayer, tornClip } from './Decor'
import { Editable, EditableList } from './Editable'
import { Avatar, isCharacter, PIXEL_ICON_IDS, PixelIcon, type PixelIconId } from './pixel'
import { printCards } from './print'
import { useNotebook } from './store'

export interface PageDef {
  key: string
  hard?: boolean
  node: ReactNode
}

/* ---------- paper ---------- */

const RULE = 'rgb(140 180 220 / 0.45)'
const MARGIN = 'rgb(228 87 110 / 0.35)'

function paperBg(kind: PaperKind, side: 'left' | 'right') {
  const margin = `linear-gradient(${side === 'right' ? 90 : 270}deg, transparent 52px, ${MARGIN} 52px 53.5px, transparent 53.5px)`
  switch (kind) {
    case 'lined':
      return `${margin}, repeating-linear-gradient(transparent 0 27px, ${RULE} 27px 28px)`
    case 'grid':
      return `repeating-linear-gradient(transparent 0 13px, ${RULE} 13px 14px), repeating-linear-gradient(90deg, transparent 0 13px, ${RULE} 13px 14px)`
    case 'dots':
      return `radial-gradient(circle, rgb(140 160 200 / 0.6) 1px, transparent 1.4px) 0 0 / 14px 14px`
    default:
      return 'none'
  }
}

function Paper({
  side,
  page,
  children,
  center = false,
  pageKey,
  bare = false,
}: {
  side: 'left' | 'right'
  page?: number
  children?: ReactNode
  center?: boolean
  pageKey: string
  bare?: boolean
}) {
  const nb = useNotebook()
  const d = nb.decor[pageKey]
  const color = d?.color ?? 'var(--color-cream)'
  const torn = d?.torn && d.torn !== 'none' ? d.torn : null
  const active = nb.mode === 'edit' && nb.activeKey === pageKey
  return (
    <div
      data-page-root
      data-page-key={pageKey}
      className="relative h-full w-full"
      style={{ background: torn ? '#eadcc9' : undefined }}
      onPointerDown={() => {
        if (nb.mode !== 'edit') return
        nb.setActiveSide(side)
        nb.select(null)
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: `${paperBg(nb.appearance.paper, side)}, ${color}`,
          boxShadow: side === 'right' ? 'inset 20px 0 18px -14px rgb(90 40 30 / 0.28)' : 'inset -20px 0 18px -14px rgb(90 40 30 / 0.28)',
          clipPath: torn ? tornClip(torn, side) : undefined,
        }}
      />
      {!bare && (
        <div
          className={`font-hand absolute inset-y-0 pb-[30px] pt-[34px] text-[21px] leading-[28px] text-cocoa ${
            side === 'right' ? 'left-[62px] right-6' : 'left-6 right-[62px]'
          } ${center ? 'text-center' : ''}`}
        >
          {children}
        </div>
      )}
      {bare && children}
      {page !== undefined && (
        <span className={`font-hand absolute bottom-3 text-base text-cocoa/50 ${side === 'right' ? 'right-5' : 'left-5'}`}>{page}</span>
      )}
      <DecorLayer pageKey={pageKey} />
      {active && <div className="pointer-events-none absolute inset-1 rounded outline-2 outline-dashed outline-bubblegum/60" />}
    </div>
  )
}

function Endpaper({ children }: { children?: ReactNode }) {
  return (
    <div className="relative h-full w-full bg-[#fdf3f4]">
      <div className="gingham-red absolute inset-0 opacity-35" style={{ '--check': '14px' } as CSSProperties} />
      <div className="absolute inset-0 flex items-center justify-center p-6">{children}</div>
    </div>
  )
}

function BackCover() {
  return (
    <div
      className="gingham-red relative h-full w-full"
      style={{ '--check': '26px', borderRadius: '12px 4px 4px 12px', boxShadow: 'inset -14px 0 14px -10px rgb(60 10 20 / 0.35), inset 0 0 0 1px rgb(255 255 255 / 0.35)' } as CSSProperties}
    >
      <LaceTrim className="absolute inset-x-0 -top-1" />
      <LaceTrim flip className="absolute inset-x-0 -bottom-1" />
    </div>
  )
}

/* ---------- page 1: sign in / mini profile ---------- */

const field =
  'font-sans w-full rounded-lg border-2 border-petal bg-white px-3 py-1.5 text-sm text-cocoa outline-none focus:border-bubblegum'

function SignInCard() {
  const auth = useAuth()
  const { setSignedIn, setProfile } = useNotebook()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const real = auth.mode === 'supabase'

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (real) {
      const msg = await auth.signIn(email.trim(), password)
      if (msg) return setErr(msg)
      setProfile({ name: email.split('@')[0] })
    } else {
      setProfile({ name: name.trim() || 'cook' })
    }
    setSignedIn(true)
  }

  return (
    <form onSubmit={submit} data-interactive className="w-full rotate-[-1.5deg] rounded-md bg-white px-6 py-5 text-center shadow-[0_6px_14px_-6px_rgb(90_20_35/0.45)]">
      <p className="font-script text-[2rem] leading-none text-[#c4314c]">this book belongs to</p>
      <p className="font-hand mt-1 text-lg text-cocoa/70">sign in to open your cooking profile</p>
      <div className="mt-4 space-y-2 text-left">
        {real ? (
          <>
            <input className={field} type="email" placeholder="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input className={field} type="password" placeholder="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </>
        ) : (
          <input className={field} placeholder="your name" value={name} onChange={(e) => setName(e.target.value)} />
        )}
      </div>
      {err && <p className="font-hand mt-2 text-lg text-cherry">{err}</p>}
      <button className="font-serif mt-4 w-full rounded-full bg-gingham px-4 py-2 text-lg text-white shadow-[0_3px_0_#9c2236] hover:translate-y-px">
        sign in ♡
      </button>
      {!real && <p className="font-sans mt-2 text-[11px] text-cocoa/50">demo sign-in · real accounts come later</p>}
    </form>
  )
}

function ProfileCard() {
  const auth = useAuth()
  const { profile, setProfile, setSignedIn, recipes, categories, mode, code } = useNotebook()
  const edit = mode === 'edit'
  return (
    <div className="relative w-full text-center">
      <p className="font-script text-[2.1rem] leading-none text-[#c4314c]">this book belongs to</p>
      <div className={`relative mx-auto grid place-items-center ${edit ? 'mt-3 h-[84px]' : 'mt-5 h-[110px]'}`}>
        {!isCharacter(profile.avatar) && <Doily className="absolute h-full" color="#fde4ec" />}
        <Avatar id={profile.avatar} size={edit ? 44 : 60} className="relative" />
      </div>
      <p className="font-serif mt-3 text-[28px] leading-[30px] text-gingham">
        <Editable value={profile.name || 'cook'} onChange={(v) => setProfile({ name: v })} />
      </p>
      <span className="font-sans relative mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#ffe3ec] px-3 py-[3px] text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#c4314c] ring-1 ring-[#f7a8c0]">
        <PixelIcon id="chef" size={14} />
        <Editable value={profile.level} onChange={(v) => setProfile({ level: v })} />
      </span>
      <p className="font-hand mt-3 text-[20px] leading-6 text-[#e0607e]">
        favorite dish: <Editable value={profile.favorite} onChange={(v) => setProfile({ favorite: v })} placeholder="add one" />
      </p>
      <div className="font-sans mt-3 flex justify-center gap-6 text-xs text-cocoa/70">
        <span>
          <b className="block text-lg text-gingham">{recipes.length}</b>recipes
        </span>
        <span>
          <b className="block text-lg text-gingham">{categories.length}</b>sections
        </span>
      </div>
      <p className="font-sans mx-auto mt-3 w-fit rounded-md border border-dashed border-[#f7a8c0] bg-white/80 px-3 py-1 text-[11px] text-cocoa/60">
        cookbook code <b className="ml-1 font-mono text-[13px] tracking-wider text-gingham">{code}</b>
      </p>
      {edit && (
        <div data-interactive className="mt-2 border-t border-dashed border-petal pt-2">
          <p className="font-sans mb-1.5 text-[11px] font-bold uppercase tracking-widest text-cocoa/50">pick an avatar</p>
          <div className="flex flex-wrap justify-center gap-1">
            {PIXEL_ICON_IDS.map((id) => (
              <button
                key={id}
                aria-label={id}
                onClick={() => setProfile({ avatar: id })}
                className={`rounded-md p-1 ring-2 transition ${profile.avatar === id ? 'bg-blush ring-gingham' : 'ring-transparent hover:bg-blush'}`}
              >
                <PixelIcon id={id} size={20} />
              </button>
            ))}
          </div>
        </div>
      )}
      <button
        data-interactive
        className="font-hand mt-1 text-base text-cocoa/50 underline decoration-wavy underline-offset-4 hover:text-cherry"
        onClick={async () => {
          setSignedIn(false)
          if (auth.mode === 'supabase') await auth.signOut()
        }}
      >
        sign out
      </button>
    </div>
  )
}

function ProfilePage() {
  const auth = useAuth()
  const { signedIn } = useNotebook()
  const isIn = auth.mode === 'supabase' ? !!auth.email && signedIn : signedIn
  return (
    <Paper side="right" pageKey="profile" bare>
      <div className="absolute inset-y-0 left-[62px] right-6 flex flex-col justify-center pb-4">{isIn ? <ProfileCard /> : <SignInCard />}</div>
    </Paper>
  )
}

/* ---------- inside of the front cover: find a cookbook by code ---------- */

function InsideFront() {
  const nb = useNotebook()
  const [q, setQ] = useState('')
  const [found, setFound] = useState<BookPreview | null | 'none'>(null)

  function search(e: FormEvent) {
    e.preventDefault()
    const c = cleanCode(q)
    if (!c) return
    if (c === nb.code) {
      return setFound({
        code: nb.code,
        chef: nb.profile.name || 'you',
        avatar: nb.profile.avatar,
        level: nb.profile.level,
        mine: true,
        sections: nb.categories.map((cat) => ({ name: cat.name, icon: cat.icon, recipes: nb.recipes.filter((r) => r.category === cat.id).map((r) => r.title) })),
      })
    }
    setFound(DEMO_BOOKS.find((b) => b.code === c) ?? 'none')
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#fdf3f4]" style={{ borderRadius: '4px 12px 12px 4px' }}>
      <div className="gingham-red absolute inset-0 opacity-40" style={{ '--check': '18px' } as CSSProperties} />
      <div className="absolute inset-0" style={{ boxShadow: 'inset -18px 0 22px -12px rgb(60 10 20 / 0.35), inset 0 0 0 10px rgb(255 255 255 / 0.18)' }} />
      <div className="absolute inset-x-7 top-1/2 -translate-y-1/2">
        <div className="relative rotate-[1.2deg] rounded-sm bg-white px-5 pb-5 pt-6 text-center shadow-[0_8px_16px_-8px_rgb(90_20_35/0.5)]">
          <span className="washi absolute -top-3 left-6 block h-6 w-20 -rotate-6" style={{ '--tape': '#f7a8c0' } as CSSProperties} />
          <span className="washi absolute -top-3 right-6 block h-6 w-20 rotate-6" style={{ '--tape': '#a9cdf0' } as CSSProperties} />
          <p className="font-script text-[2rem] leading-none text-[#c4314c]">peek in a friend’s book</p>
          <p className="font-hand mt-1 text-lg leading-5 text-cocoa/70">type their cookbook code, no usernames needed</p>
          <form onSubmit={search} data-interactive className="mt-3 flex gap-1.5">
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value.toUpperCase())
                setFound(null)
              }}
              placeholder="PEACH-4K7Q"
              aria-label="cookbook code"
              className="font-mono min-w-0 flex-1 rounded-lg border-2 border-dashed border-petal bg-[#fffafb] px-2 py-1.5 text-center text-sm tracking-[0.2em] text-cocoa outline-none placeholder:text-cocoa/25 focus:border-bubblegum"
            />
            <button className="font-serif rounded-lg bg-gingham px-3 text-white shadow-[0_3px_0_#9c2236] active:translate-y-px">find</button>
          </form>
          {found === 'none' && <p className="font-hand mt-3 text-lg text-cherry">no cookbook with that code yet</p>}
          {found && found !== 'none' && (
            <div className="animate-rise mt-3 rounded-md bg-[#fff6f8] p-3 text-left ring-1 ring-petal">
              <div className="flex items-center gap-3">
                <Avatar id={found.avatar} size={30} />
                <div className="leading-tight">
                  <p className="font-serif text-lg text-gingham">{found.mine ? 'this is your book!' : `${found.chef}’s cookbook`}</p>
                  <p className="font-sans text-[11px] text-cocoa/60">
                    {found.sections.length} sections · {found.sections.reduce((n, x) => n + x.recipes.length, 0)} recipes
                  </p>
                </div>
              </div>
              <ul className="font-hand mt-2 max-h-[92px] space-y-0.5 overflow-auto text-[16px] leading-5 text-cocoa">
                {found.sections.map((sec) => (
                  <li key={sec.name} className="flex items-center gap-1.5">
                    <PixelIcon id={sec.icon} size={14} />
                    <b className="shrink-0 whitespace-nowrap font-normal text-gingham">{sec.name}</b>
                    <span className="truncate text-cocoa/60">{sec.recipes.join(', ') || 'empty'}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="font-sans mt-3 text-[10px] text-cocoa/45">try {SAMPLE_CODE} or MOCHI-7Q2K</p>
        </div>
      </div>
    </div>
  )
}

/* ---------- contents spread: sections (left) and recipes (right) ---------- */

function Leader({ title, page, onClick }: { title: ReactNode; page: number; onClick: () => void }) {
  return (
    <button data-interactive onClick={onClick} className="group flex w-full items-baseline gap-2 text-left hover:text-cherry">
      <span className="shrink-0">{title}</span>
      <span className="mb-[6px] flex-1 border-b-2 border-dotted border-cocoa/30 group-hover:border-cherry/50" />
      <span className="shrink-0 tabular-nums">{page}</span>
    </button>
  )
}

function ContentsPage() {
  const nb = useNotebook()
  const { categories, recipes, mode, contentsCat, setContentsCat } = nb
  const edit = mode === 'edit'
  const cycleIcon = (icon: PixelIconId) => PIXEL_ICON_IDS[(PIXEL_ICON_IDS.indexOf(icon) + 1) % PIXEL_ICON_IDS.length]

  return (
    <Paper side="left" page={CONTENTS_PAGE} center pageKey="contents">
      <h2 className="font-serif text-[34px] leading-[28px] text-gingham">Contents</h2>
      <p className="font-script mt-1 text-[22px] leading-[28px] text-[#c4314c]">what are we making?</p>
      <ul className="mt-[14px]">
        {categories.map((c) => {
          const n = recipes.filter((r) => r.category === c.id).length
          const on = c.id === contentsCat
          return (
            <li key={c.id} className="flex items-center justify-center gap-2 py-[2px]">
              {edit ? (
                <>
                  <button data-interactive title="change icon" onClick={() => nb.updateCategory(c.id, { icon: cycleIcon(c.icon) })}>
                    <PixelIcon id={c.icon} size={22} />
                  </button>
                  <span className="text-[23px] leading-[24px]">
                    <Editable value={c.name} onChange={(v) => (v ? nb.updateCategory(c.id, { name: v }) : null)} />
                  </span>
                  <button data-interactive className="font-sans text-sm text-cherry/60 hover:text-cherry" aria-label={`delete ${c.name}`} onClick={() => nb.deleteCategory(c.id)}>
                    ×
                  </button>
                </>
              ) : (
                <button
                  data-interactive
                  onClick={() => setContentsCat(c.id)}
                  className={`group relative inline-flex items-center gap-2 rounded-full px-2 transition hover:text-cherry ${on ? 'text-cherry' : ''}`}
                >
                  {on && <span className="absolute inset-x-0 bottom-[3px] h-[9px] -rotate-1 rounded-full bg-[#ffd0dc]/80" />}
                  <PixelIcon id={c.icon} size={22} className="relative transition group-hover:-rotate-6 group-hover:scale-110" />
                  <span className="relative text-[23px] leading-[24px]">{c.name}</span>
                  <span className="font-sans relative text-xs text-cocoa/40">{n}</span>
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {edit && (
        <button data-interactive className="mt-2 text-bubblegum hover:text-cherry" onClick={() => nb.addCategory('New section')}>
          + add a section
        </button>
      )}
    </Paper>
  )
}

function ContentsList() {
  const nb = useNotebook()
  const { categories, recipes, book, goTo, mode, contentsCat } = nb
  const current = categories.find((c) => c.id === contentsCat)
  const list = current ? recipes.filter((r) => r.category === current.id) : []
  return (
    <Paper side="right" page={CONTENTS_PAGE + 1} center pageKey="contents-list">
      {current ? (
        <>
          <div key={current.id} className="animate-rise">
            <div className="flex items-center justify-center gap-2">
              <PixelIcon id={current.icon} size={26} />
              <h2 className="font-serif text-[28px] leading-[28px] text-gingham">{current.name}</h2>
            </div>
            <div className="mx-auto mt-[28px] w-[86%]">
              {list.map((r) => (
                <Leader key={r.id} title={r.title} page={book.recipePage[r.id]} onClick={() => goTo(book.recipePage[r.id])} />
              ))}
              {list.length === 0 && <p className="text-cocoa/50">nothing here yet</p>}
            </div>
          </div>
          {mode === 'edit' && (
            <button
              data-interactive
              className="mt-2 text-bubblegum hover:text-cherry"
              onClick={() => {
                const last = list.length ? book.recipePage[list[list.length - 1].id] + (nb.appearance.layout === 'spread' ? 2 : 1) : (book.sectionPage[current.id] ?? book.entries.length - 4)
                nb.queueJump(last)
                nb.addRecipe(current.id)
              }}
            >
              + add a recipe
            </button>
          )}
        </>
      ) : (
        <p className="text-cocoa/50">add a section to get started</p>
      )}
    </Paper>
  )
}

/* ---------- recipe spreads ---------- */

function RecipeHeader({ r }: { r: Recipe }) {
  const { goTo, categories } = useNotebook()
  const cat = categories.find((c) => c.id === r.category)
  return (
    <div className="flex items-center gap-2">
      {cat && <PixelIcon id={cat.icon} size={22} />}
      <span className="font-sans text-[11px] font-bold uppercase tracking-widest text-cocoa/45">{cat?.name}</span>
      <button data-interactive onClick={() => goTo(CONTENTS_PAGE)} className="font-sans ml-auto text-[11px] text-cocoa/45 hover:text-cherry">
        contents ↩
      </button>
    </div>
  )
}

function DeleteRecipe({ r }: { r: Recipe }) {
  const { deleteRecipe, mode } = useNotebook()
  if (mode !== 'edit') return null
  return (
    <button data-interactive className="font-sans mt-3 block text-xs text-cherry/70 hover:text-cherry" onClick={() => deleteRecipe(r.id)}>
      delete this recipe
    </button>
  )
}

function RecipeLeft({ r, page, pageKey }: { r: Recipe; page: number; pageKey: string }) {
  const { updateRecipe } = useNotebook()
  return (
    <Paper side="left" page={page} pageKey={pageKey}>
      <RecipeHeader r={r} />
      <h2 className="font-serif mt-[2px] text-[27px] leading-[28px] text-gingham">
        <Editable value={r.title} onChange={(v) => updateRecipe(r.id, { title: v || 'Untitled' })} />
      </h2>
      <p className="text-cocoa/70">
        <Editable value={r.meta} onChange={(v) => updateRecipe(r.id, { meta: v })} />
      </p>
      <EditableList items={r.ingredients} onChange={(v) => updateRecipe(r.id, { ingredients: v })} marker={() => '☐'} />
      <DeleteRecipe r={r} />
    </Paper>
  )
}

function RecipeRight({ r, page, pageKey }: { r: Recipe; page: number; pageKey: string }) {
  const { updateRecipe } = useNotebook()
  return (
    <Paper side="right" page={page} pageKey={pageKey}>
      <p className="font-sans text-[11px] font-bold uppercase leading-[28px] tracking-widest text-cocoa/45">method</p>
      <EditableList items={r.steps} onChange={(v) => updateRecipe(r.id, { steps: v })} marker={(i) => `${i + 1}.`} />
      <p className="mt-[28px] -rotate-1 text-bubblegum">
        note: <Editable value={r.note} onChange={(v) => updateRecipe(r.id, { note: v })} placeholder="add a note" />
      </p>
    </Paper>
  )
}

function RecipeSingle({ r, page, side, pageKey }: { r: Recipe; page: number; side: 'left' | 'right'; pageKey: string }) {
  const { updateRecipe } = useNotebook()
  return (
    <Paper side={side} page={page} pageKey={pageKey}>
      <div className="text-[18px] leading-[28px]">
        <RecipeHeader r={r} />
        <h2 className="font-serif text-[25px] leading-[28px] text-gingham">
          <Editable value={r.title} onChange={(v) => updateRecipe(r.id, { title: v || 'Untitled' })} />
        </h2>
        <p className="text-cocoa/70">
          <Editable value={r.meta} onChange={(v) => updateRecipe(r.id, { meta: v })} />
        </p>
        <div className="columns-2 gap-4">
          <EditableList items={r.ingredients} onChange={(v) => updateRecipe(r.id, { ingredients: v })} marker={() => '☐'} />
        </div>
        <p className="text-center text-bubblegum">· · ♡ · ·</p>
        <EditableList items={r.steps} onChange={(v) => updateRecipe(r.id, { steps: v })} marker={(i) => `${i + 1}.`} />
        <p className="-rotate-1 text-bubblegum">
          note: <Editable value={r.note} onChange={(v) => updateRecipe(r.id, { note: v })} placeholder="add a note" />
        </p>
        <DeleteRecipe r={r} />
      </div>
    </Paper>
  )
}

const CARD_LINES = 'linear-gradient(transparent 33px, rgb(228 87 110 / 0.55) 33px 34.5px, transparent 34.5px), repeating-linear-gradient(transparent 0 17px, rgb(140 180 220 / 0.45) 17px 18px)'

/** Recipe on two 5 × 3 index cards: front (ingredients) and back (method). */
function RecipeCard({ r, page, side, pageKey }: { r: Recipe; page: number; side: 'left' | 'right'; pageKey: string }) {
  const { updateRecipe } = useNotebook()
  const front = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLDivElement>(null)
  const inner = side === 'right' ? 'left-[48px] right-[18px]' : 'left-[18px] right-[48px]'
  const card = 'font-hand absolute aspect-[5/3] overflow-hidden rounded-[3px] bg-white px-3.5 pb-2 pt-[9px] text-[14px] leading-[18px] text-cocoa shadow-[0_6px_12px_-6px_rgb(90_20_35/0.5),0_0_0_1px_rgb(0_0_0/0.04)]'
  return (
    <Paper side={side} page={page} pageKey={pageKey} bare>
      <div className={`absolute top-6 ${inner}`}>
        <RecipeHeader r={r} />
      </div>
      <div ref={front} className={`${card} top-[60px] -rotate-[1.5deg] ${inner}`} style={{ backgroundImage: CARD_LINES }}>
        <span data-no-print className="washi absolute -top-2 left-1/2 block h-5 w-20 -translate-x-1/2 rotate-2" style={{ '--tape': 'var(--color-tile)' } as CSSProperties} />
        <div className="flex items-baseline gap-2">
          <h2 className="font-serif truncate text-[19px] leading-[24px] text-gingham">
            <Editable value={r.title} onChange={(v) => updateRecipe(r.id, { title: v || 'Untitled' })} />
          </h2>
          <span className="ml-auto shrink-0 text-[13px] text-cocoa/55">
            <Editable value={r.meta} onChange={(v) => updateRecipe(r.id, { meta: v })} />
          </span>
        </div>
        <div className="mt-[3px] columns-2 gap-3">
          <EditableList items={r.ingredients} onChange={(v) => updateRecipe(r.id, { ingredients: v })} marker={() => '•'} />
        </div>
      </div>
      <div ref={back} className={`${card} top-[262px] rotate-[1deg] ${inner}`} style={{ backgroundImage: CARD_LINES }}>
        <p className="font-sans text-[10px] font-bold uppercase leading-[24px] tracking-[0.2em] text-cocoa/45">method · {r.title}</p>
        <div className="mt-[3px]">
          <EditableList items={r.steps} onChange={(v) => updateRecipe(r.id, { steps: v })} marker={(i) => `${i + 1}.`} />
        </div>
        {r.note && <p className="-rotate-1 text-bubblegum">note: {r.note}</p>}
      </div>
      <div className={`absolute bottom-[18px] flex items-center gap-3 ${inner} justify-center`}>
        <button
          data-interactive
          className="font-sans rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-gingham ring-1 ring-petal hover:bg-blush"
          onClick={() => front.current && back.current && printCards([front.current, back.current])}
        >
          🖨 print as 5×3 cards
        </button>
        <DeleteRecipeInline r={r} />
      </div>
    </Paper>
  )
}

function DeleteRecipeInline({ r }: { r: Recipe }) {
  const { deleteRecipe, mode } = useNotebook()
  if (mode !== 'edit') return null
  return (
    <button data-interactive className="font-sans text-[10px] font-bold text-cherry/70 hover:text-cherry" onClick={() => deleteRecipe(r.id)}>
      delete recipe
    </button>
  )
}

function ExtraPage({ page, side, pageKey, id }: { page: number; side: 'left' | 'right'; pageKey: string; id?: string }) {
  const { mode, removeExtraPage } = useNotebook()
  return (
    <Paper side={side} page={page} pageKey={pageKey}>
      {mode === 'edit' && id && (
        <button data-interactive className="font-sans text-xs text-cherry/60 hover:text-cherry" onClick={() => removeExtraPage(id)}>
          remove this page
        </button>
      )}
    </Paper>
  )
}

function EndPage({ page, side }: { page: number; side: 'left' | 'right' }) {
  return (
    <Paper side={side} page={page} center pageKey="end">
      <div className="flex h-full flex-col items-center justify-center">
        <div className="relative w-48">
          <Doily className="w-full" color="#fde4ec" />
          <p className="font-script absolute inset-0 flex items-center justify-center text-3xl text-gingham">to be continued</p>
        </div>
      </div>
    </Paper>
  )
}

function Cover() {
  const { appearance } = useNotebook()
  return <CoverArt title={appearance.title} />
}

function renderEntry(e: Entry, i: number, find: (id: string) => Recipe | undefined): ReactNode {
  const r = e.recipeId ? find(e.recipeId) : undefined
  switch (e.kind) {
    case 'cover':
      return <Cover />
    case 'inside-front':
      return <InsideFront />
    case 'profile':
      return <ProfilePage />
    case 'contents':
      return <ContentsPage />
    case 'contents-list':
      return <ContentsList />
    case 'recipe-left':
      return r && <RecipeLeft r={r} page={i} pageKey={e.key} />
    case 'recipe-right':
      return r && <RecipeRight r={r} page={i} pageKey={e.key} />
    case 'recipe-single':
      return r && <RecipeSingle r={r} page={i} side={e.side} pageKey={e.key} />
    case 'recipe-card':
      return r && <RecipeCard r={r} page={i} side={e.side} pageKey={e.key} />
    case 'extra':
      return <ExtraPage page={i} side={e.side} pageKey={e.key} id={e.extraId} />
    case 'filler':
      return <ExtraPage page={i} side={e.side} pageKey={e.key} />
    case 'end':
      return <EndPage page={i} side={e.side} />
    case 'inside-back':
      return <Endpaper />
    case 'back':
      return <BackCover />
  }
}

/** Every page of the book, in order. */
// eslint-disable-next-line react-refresh/only-export-components
export function useNotebookPages(): PageDef[] {
  const { book, recipes } = useNotebook()
  const find = (id: string) => recipes.find((r) => r.id === id)
  return book.entries.map((e, i) => ({
    key: e.key,
    hard: e.kind === 'cover' || e.kind === 'inside-front' || e.kind === 'inside-back' || e.kind === 'back',
    node: renderEntry(e, i, find),
  }))
}
