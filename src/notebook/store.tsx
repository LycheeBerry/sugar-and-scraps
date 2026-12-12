import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  DEFAULT_APPEARANCE,
  DEFAULT_PROFILE,
  SAMPLE_RECIPES,
  type Appearance,
  type Profile,
  type Recipe,
} from './data'

/**
 * Everything the cookbook remembers. For now it lives in this browser's
 * localStorage; it can move to the database once real accounts exist.
 */
interface Saved {
  recipes: Recipe[]
  appearance: Appearance
  profile: Profile
  signedIn: boolean
}

const KEY = 'sugar-scraps:notebook:v1'

function load(): Saved {
  const fallback: Saved = { recipes: SAMPLE_RECIPES, appearance: DEFAULT_APPEARANCE, profile: DEFAULT_PROFILE, signedIn: false }
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return fallback
    const s = JSON.parse(raw) as Partial<Saved>
    return {
      recipes: s.recipes ?? fallback.recipes,
      appearance: { ...fallback.appearance, ...s.appearance, title: { ...fallback.appearance.title, ...s.appearance?.title } },
      profile: { ...fallback.profile, ...s.profile },
      signedIn: !!s.signedIn,
    }
  } catch {
    return fallback
  }
}

export type Mode = 'view' | 'edit'

interface Store extends Saved {
  mode: Mode
  setMode: (m: Mode) => void
  setAppearance: (patch: Partial<Appearance>) => void
  setProfile: (patch: Partial<Profile>) => void
  setSignedIn: (v: boolean) => void
  updateRecipe: (id: string, patch: Partial<Recipe>) => void
  addRecipe: (category: string) => string
  deleteRecipe: (id: string) => void
  resetAll: () => void
  /** Recipes in book order (grouped by category). */
  ordered: Recipe[]
  /** Page index of a recipe's first (left) page. */
  pageOf: (id: string) => number
  /** Ask the flip book to turn to a page. */
  goTo: (page: number) => void
  goToRef: React.MutableRefObject<((page: number) => void) | null>
  /** Page to reopen on after the book is rebuilt (e.g. a recipe was added). */
  jumpRef: React.MutableRefObject<number | null>
  queueJump: (page: number) => void
}

const Ctx = createContext<Store | null>(null)

/** Page layout: 0 cover · 1 profile · 2 contents · then two pages per recipe. */
export const FIRST_RECIPE_PAGE = 3

export function NotebookProvider({ children, categoryOrder }: { children: ReactNode; categoryOrder: string[] }) {
  const [saved, setSaved] = useState<Saved>(load)
  const [mode, setMode] = useState<Mode>('view')
  const goToRef = useRef<((page: number) => void) | null>(null)
  const jumpRef = useRef<number | null>(null)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(saved))
  }, [saved])

  const ordered = useMemo(
    () => [...saved.recipes].sort((a, b) => categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category)),
    [saved.recipes, categoryOrder],
  )

  const pageOf = useCallback((id: string) => FIRST_RECIPE_PAGE + ordered.findIndex((r) => r.id === id) * 2, [ordered])

  const store: Store = {
    ...saved,
    mode,
    setMode,
    ordered,
    pageOf,
    goToRef,
    jumpRef,
    queueJump: (p) => {
      jumpRef.current = p
    },
    goTo: (p) => goToRef.current?.(p),
    setAppearance: (patch) => setSaved((s) => ({ ...s, appearance: { ...s.appearance, ...patch } })),
    setProfile: (patch) => setSaved((s) => ({ ...s, profile: { ...s.profile, ...patch } })),
    setSignedIn: (v) => setSaved((s) => ({ ...s, signedIn: v })),
    updateRecipe: (id, patch) => setSaved((s) => ({ ...s, recipes: s.recipes.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
    addRecipe: (category) => {
      const id = `r-${Date.now().toString(36)}`
      const blank: Recipe = { id, category, title: 'New recipe', meta: 'serves ? · ? min', ingredients: ['first ingredient'], steps: ['first step'], note: '' }
      setSaved((s) => ({ ...s, recipes: [...s.recipes, blank] }))
      return id
    },
    deleteRecipe: (id) => setSaved((s) => ({ ...s, recipes: s.recipes.filter((r) => r.id !== id) })),
    resetAll: () => setSaved({ recipes: SAMPLE_RECIPES, appearance: DEFAULT_APPEARANCE, profile: DEFAULT_PROFILE, signedIn: false }),
  }

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotebook() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useNotebook must be inside <NotebookProvider>')
  return s
}
