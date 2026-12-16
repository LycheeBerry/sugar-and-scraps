import type { Category, Layout, Recipe } from './data'

export type EntryKind =
  | 'cover'
  | 'inside-front'
  | 'profile'
  | 'contents'
  | 'contents-list'
  | 'recipe-left'
  | 'recipe-right'
  | 'recipe-single'
  | 'recipe-card'
  | 'extra'
  | 'end'
  | 'filler'
  | 'inside-back'
  | 'back'

export interface Entry {
  key: string
  kind: EntryKind
  side: 'left' | 'right'
  recipeId?: string
  extraId?: string
}

/** Page index of the contents spread (left page). */
export const CONTENTS_PAGE = 3

export interface BookLayout {
  entries: Entry[]
  recipePage: Record<string, number>
  sectionPage: Record<string, number>
  extrasPage: number | null
}

/** Work out which page everything lands on. */
export function layoutBook(categories: Category[], recipes: Recipe[], extraPages: string[], layout: Layout): BookLayout {
  const entries: Entry[] = []
  const push = (e: Omit<Entry, 'side'>) => entries.push({ ...e, side: entries.length % 2 === 1 ? 'left' : 'right' })
  push({ key: 'cover', kind: 'cover' })
  push({ key: 'inside-front', kind: 'inside-front' })
  push({ key: 'profile', kind: 'profile' })
  push({ key: 'contents', kind: 'contents' })
  push({ key: 'contents-list', kind: 'contents-list' })

  const recipePage: Record<string, number> = {}
  const sectionPage: Record<string, number> = {}
  for (const c of categories) {
    for (const r of recipes.filter((x) => x.category === c.id)) {
      if (layout === 'spread') {
        // keep spreads aligned: a recipe always starts on a left page
        if (entries.length % 2 === 0) push({ key: `fill-${r.id}`, kind: 'filler' })
        recipePage[r.id] = entries.length
        push({ key: `${r.id}-l`, kind: 'recipe-left', recipeId: r.id })
        push({ key: `${r.id}-r`, kind: 'recipe-right', recipeId: r.id })
      } else {
        recipePage[r.id] = entries.length
        push({ key: r.id, kind: layout === 'single' ? 'recipe-single' : 'recipe-card', recipeId: r.id })
      }
      if (sectionPage[c.id] === undefined) sectionPage[c.id] = recipePage[r.id]
    }
  }

  const extrasPage = extraPages.length ? entries.length : null
  for (const id of extraPages) push({ key: `x-${id}`, kind: 'extra', extraId: id })

  push({ key: 'end', kind: 'end' })
  if (entries.length % 2 === 1) push({ key: 'fill-end', kind: 'filler' })
  push({ key: 'inside-back', kind: 'inside-back' })
  push({ key: 'back', kind: 'back' })
  return { entries, recipePage, sectionPage, extrasPage }
}
