import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { layoutBook, type BookLayout } from './book'
import {
  CATEGORIES,
  DEFAULT_APPEARANCE,
  DEFAULT_PROFILE,
  SAMPLE_RECIPES,
  TAB_COLORS,
  type Appearance,
  type Category,
  type DecorItem,
  type PageDecor,
  type Profile,
  type Recipe,
  type Sticker,
} from './data'
import { newCode, SAMPLE_CODE } from './codes'
import type { PixelIconId } from './pixel'

/**
 * Everything the cookbook remembers. For now it lives in this browser's
 * localStorage; it can move to the database once real accounts exist.
 */
export interface Saved {
  setupDone: boolean
  recipes: Recipe[]
  categories: Category[]
  appearance: Appearance
  profile: Profile
  signedIn: boolean
  decor: Record<string, PageDecor>
  stickers: Sticker[]
  extraPages: string[]
  /** Shareable cookbook code, e.g. PEACH-4K7Q. */
  code: string
}

const KEY = 'sugar-scraps:notebook:v2'

export const SAMPLE_BOOK: Saved = {
  setupDone: true,
  recipes: SAMPLE_RECIPES,
  categories: CATEGORIES,
  appearance: DEFAULT_APPEARANCE,
  profile: DEFAULT_PROFILE,
  signedIn: false,
  decor: {},
  stickers: [],
  extraPages: [],
  code: SAMPLE_CODE,
}

function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...SAMPLE_BOOK, setupDone: false }
    const s = JSON.parse(raw) as Partial<Saved>
    return {
      ...SAMPLE_BOOK,
      ...s,
      code: s.code ?? newCode(),
      appearance: { ...DEFAULT_APPEARANCE, ...s.appearance, title: { ...DEFAULT_APPEARANCE.title, ...s.appearance?.title } },
      profile: { ...DEFAULT_PROFILE, ...s.profile },
    }
  } catch {
    return { ...SAMPLE_BOOK, setupDone: false }
  }
}

export type Mode = 'view' | 'edit'
const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

interface Store extends Saved {
  book: BookLayout
  mode: Mode
  setMode: (m: Mode) => void
  saveError: string | null
  /** Current page index (left page of the open spread). */
  current: number
  setCurrent: (i: number) => void
  activeSide: 'left' | 'right'
  setActiveSide: (s: 'left' | 'right') => void
  activeKey: string | null
  selectedId: string | null
  select: (id: string | null) => void
  /** Section picked on the contents spread. */
  contentsCat: string | null
  setContentsCat: (id: string | null) => void

  finishSetup: (patch: Partial<Saved>) => void
  setAppearance: (patch: Partial<Appearance>) => void
  setProfile: (patch: Partial<Profile>) => void
  setSignedIn: (v: boolean) => void
  updateRecipe: (id: string, patch: Partial<Recipe>) => void
  addRecipe: (category: string) => string
  deleteRecipe: (id: string) => void
  addCategory: (name: string, icon?: PixelIconId) => void
  updateCategory: (id: string, patch: Partial<Category>) => void
  deleteCategory: (id: string) => void
  addExtraPages: (n: number) => void
  removeExtraPage: (id: string) => void

  setPageStyle: (key: string, patch: Partial<Omit<PageDecor, 'items'>>) => void
  addItem: (key: string, item: Omit<DecorItem, 'id' | 'z'>) => string
  updateItem: (key: string, id: string, patch: Partial<DecorItem>) => void
  removeItem: (key: string, id: string) => void
  reorderItem: (key: string, id: string, dir: 1 | -1 | 'front' | 'back') => void
  addSticker: (s: Omit<Sticker, 'id'>) => void
  removeSticker: (id: string) => void

  startOver: () => void
  loadSample: () => void
  goTo: (page: number) => void
  goToRef: React.MutableRefObject<((page: number) => void) | null>
  jumpRef: React.MutableRefObject<number | null>
  queueJump: (page: number) => void
}

const Ctx = createContext<Store | null>(null)

export function NotebookProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved>(load)
  const [mode, setMode] = useState<Mode>('view')
  const [current, setCurrent] = useState(0)
  const [activeSide, setActiveSide] = useState<'left' | 'right'>('right')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [contentsCat, setContentsCat] = useState<string | null>(null)
  const goToRef = useRef<((page: number) => void) | null>(null)
  const jumpRef = useRef<number | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved))
      setSaveError(null)
    } catch {
      setSaveError('This browser’s storage is full, so the latest change wasn’t saved. Try removing a few large stickers.')
    }
  }, [saved])

  const book = useMemo(
    () => layoutBook(saved.categories, saved.recipes, saved.extraPages, saved.appearance.layout),
    [saved.categories, saved.recipes, saved.extraPages, saved.appearance.layout],
  )

  const activeKey = (() => {
    const left = current % 2 === 1 ? current : current - 1
    const idx = current === 0 ? 0 : activeSide === 'left' ? left : left + 1
    return book.entries[idx]?.key ?? null
  })()

  const patchDecor = (key: string, fn: (d: PageDecor) => PageDecor) =>
    setSaved((s) => ({ ...s, decor: { ...s.decor, [key]: fn(s.decor[key] ?? { items: [] }) } }))

  const store: Store = {
    ...saved,
    book,
    mode,
    setMode: (m) => {
      setMode(m)
      setSelectedId(null)
    },
    saveError,
    current,
    setCurrent,
    activeSide,
    setActiveSide,
    activeKey,
    selectedId,
    select: setSelectedId,
    contentsCat: contentsCat && saved.categories.some((c) => c.id === contentsCat) ? contentsCat : (saved.categories[0]?.id ?? null),
    setContentsCat,
    goToRef,
    jumpRef,
    queueJump: (p) => {
      jumpRef.current = p
    },
    goTo: (p) => goToRef.current?.(p),

    finishSetup: (patch) => setSaved((s) => ({ ...s, code: newCode(), ...patch, setupDone: true })),
    setAppearance: (patch) => setSaved((s) => ({ ...s, appearance: { ...s.appearance, ...patch } })),
    setProfile: (patch) => setSaved((s) => ({ ...s, profile: { ...s.profile, ...patch } })),
    setSignedIn: (v) => setSaved((s) => ({ ...s, signedIn: v })),
    updateRecipe: (id, patch) => setSaved((s) => ({ ...s, recipes: s.recipes.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
    addRecipe: (category) => {
      const id = uid('r')
      const blank: Recipe = { id, category, title: 'New recipe', meta: 'serves ? · ? min', ingredients: ['first ingredient'], steps: ['first step'], note: '' }
      setSaved((s) => ({ ...s, recipes: [...s.recipes, blank] }))
      return id
    },
    deleteRecipe: (id) => setSaved((s) => ({ ...s, recipes: s.recipes.filter((r) => r.id !== id) })),
    addCategory: (name, icon = 'cupcake') =>
      setSaved((s) => ({
        ...s,
        categories: [...s.categories, { id: uid('c'), name, icon, color: TAB_COLORS[s.categories.length % TAB_COLORS.length] }],
      })),
    updateCategory: (id, patch) => setSaved((s) => ({ ...s, categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
    deleteCategory: (id) =>
      setSaved((s) => ({ ...s, categories: s.categories.filter((c) => c.id !== id), recipes: s.recipes.filter((r) => r.category !== id) })),
    addExtraPages: (n) => setSaved((s) => ({ ...s, extraPages: [...s.extraPages, ...Array.from({ length: n }, () => uid('p'))] })),
    removeExtraPage: (id) => setSaved((s) => ({ ...s, extraPages: s.extraPages.filter((x) => x !== id) })),

    setPageStyle: (key, patch) => patchDecor(key, (d) => ({ ...d, ...patch })),
    addItem: (key, item) => {
      const id = uid('i')
      patchDecor(key, (d) => ({ ...d, items: [...d.items, { ...item, id, z: Math.max(0, ...d.items.map((i) => i.z)) + 1 }] }))
      setSelectedId(id)
      return id
    },
    updateItem: (key, id, patch) => patchDecor(key, (d) => ({ ...d, items: d.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })),
    removeItem: (key, id) => {
      patchDecor(key, (d) => ({ ...d, items: d.items.filter((i) => i.id !== id) }))
      setSelectedId(null)
    },
    reorderItem: (key, id, dir) =>
      patchDecor(key, (d) => {
        const sorted = [...d.items].sort((a, b) => a.z - b.z)
        const i = sorted.findIndex((x) => x.id === id)
        if (i < 0) return d
        const [it] = sorted.splice(i, 1)
        const to = dir === 'front' ? sorted.length : dir === 'back' ? 0 : Math.max(0, Math.min(sorted.length, i + dir))
        sorted.splice(to, 0, it)
        return { ...d, items: sorted.map((x, n) => ({ ...x, z: n + 1 })) }
      }),
    addSticker: (st) => setSaved((s) => ({ ...s, stickers: [...s.stickers, { ...st, id: uid('s') }] })),
    removeSticker: (id) => setSaved((s) => ({ ...s, stickers: s.stickers.filter((x) => x.id !== id) })),

    startOver: () => {
      setSaved({ ...SAMPLE_BOOK, setupDone: false })
      setCurrent(0)
    },
    loadSample: () => {
      setSaved(SAMPLE_BOOK)
      setCurrent(0)
    },
  }

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotebook() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useNotebook must be inside <NotebookProvider>')
  return s
}
