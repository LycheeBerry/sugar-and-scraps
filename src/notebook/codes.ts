import { CATEGORIES, SAMPLE_RECIPES } from './data'
import type { PixelIconId } from './pixel'

/**
 * Cookbook codes: a short, friendly code people can share instead of a
 * username, e.g. PEACH-4K7Q. Until real accounts exist, lookups only know
 * about this browser's own book and a couple of demo books.
 */
const WORDS = ['PEACH', 'MOCHI', 'BERRY', 'HONEY', 'CREAM', 'LEMON', 'MATCHA', 'COCOA', 'TOAST', 'CHERRY', 'PLUM', 'SUGAR']
const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

export function newCode() {
  const word = WORDS[Math.floor(Math.random() * WORDS.length)]
  let tail = ''
  for (let i = 0; i < 4; i++) tail += CHARS[Math.floor(Math.random() * CHARS.length)]
  return `${word}-${tail}`
}

/** Make whatever people type match the stored format. */
export function cleanCode(raw: string) {
  const s = raw.toUpperCase().replace(/[^A-Z0-9]/g, '')
  const m = s.match(/^([A-Z]+?)([A-Z0-9]{4})$/)
  return m ? `${m[1]}-${m[2]}` : s
}

export interface BookPreview {
  code: string
  chef: string
  avatar: PixelIconId
  level: string
  sections: { name: string; icon: PixelIconId; recipes: string[] }[]
  mine?: boolean
}

export const SAMPLE_CODE = 'CHERRY-0214'

export const DEMO_BOOKS: BookPreview[] = [
  {
    code: SAMPLE_CODE,
    chef: 'Sample Chef',
    avatar: 'strawberry',
    level: 'home cook',
    sections: CATEGORIES.map((c) => ({ name: c.name, icon: c.icon, recipes: SAMPLE_RECIPES.filter((r) => r.category === c.id).map((r) => r.title) })),
  },
  {
    code: 'MOCHI-7Q2K',
    chef: 'Chef Mochi',
    avatar: 'onigiri',
    level: 'sous chef',
    sections: [
      { name: 'Rice Bowls', icon: 'onigiri', recipes: ['Tamago rice bowl', 'Salmon mayo bowl'] },
      { name: 'Sweets', icon: 'cupcake', recipes: ['Strawberry daifuku', 'Matcha roll cake', 'Purin'] },
      { name: 'Drinks', icon: 'teacup', recipes: ['Hojicha latte'] },
    ],
  },
]
