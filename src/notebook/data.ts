import type { BindingId } from './bindings'
import { DEFAULT_TITLE, type CoverTitle } from './CoverArt'
import type { PixelIconId } from './pixel'

export interface Category {
  id: string
  name: string
  icon: PixelIconId
  color: string
}

export type Layout = 'spread' | 'single' | 'card'
export type TabStyle = 'none' | 'side' | 'top' | 'washi'

export const LAYOUTS: Record<Layout, { label: string; blurb: string }> = {
  spread: { label: 'Classic spread', blurb: 'Ingredients on the left page, method on the right.' },
  single: { label: 'One page, split', blurb: 'Each recipe on one page: ingredients up top, method below.' },
  card: { label: 'Index cards', blurb: 'Two 5×3 index cards per recipe, ready to print on little cards.' },
}

export const TAB_STYLES: Record<TabStyle, string> = { none: 'No tabs', side: 'Side tabs', top: 'Top tabs', washi: 'Washi tabs' }

export type Font = 'hand' | 'serif' | 'script' | 'sans' | 'bubble'
export const FONTS: Record<Font, { label: string; css: string }> = {
  hand: { label: 'Handwritten', css: "'Caveat', cursive" },
  serif: { label: 'Serif', css: "'DM Serif Display', serif" },
  script: { label: 'Script', css: "'Great Vibes', cursive" },
  sans: { label: 'Rounded', css: "'Nunito', sans-serif" },
  bubble: { label: 'Bubbly', css: "'Cherry Bomb One', sans-serif" },
}

export type Torn = 'none' | 'top' | 'bottom' | 'outer'
export type TextOutline = 'none' | 'sticker' | 'outlined'

export interface DecorItem {
  id: string
  kind: 'text' | 'sticker'
  x: number
  y: number
  w: number
  h: number
  rot: number
  z: number
  locked?: boolean
  // text
  text?: string
  font?: Font
  size?: number
  color?: string
  bold?: boolean
  italic?: boolean
  align?: 'left' | 'center' | 'right'
  outline?: TextOutline
  // sticker
  stickerId?: string
  border?: boolean
}

export interface PageDecor {
  color?: string
  torn?: Torn
  items: DecorItem[]
}

export interface Sticker {
  id: string
  /** die-cut version with a white border */
  withBorder: string
  /** original artwork, no border */
  plain: string
  /** natural aspect ratio (w / h) */
  ratio: number
}

export const PAGE_COLORS = ['#fff8ef', '#ffffff', '#fde4ec', '#fbe7a1', '#d8f0e3', '#dfeaf8', '#ece3f7', '#f4e1cf']
export const INK_COLORS = ['#6b4148', '#d63a4f', '#f48fb1', '#3f7f5f', '#4f78b5', '#8a63c2', '#ffffff', '#2b2b2b']

export interface Recipe {
  id: string
  category: string
  title: string
  meta: string
  ingredients: string[]
  steps: string[]
  note: string
}

export type Paper = 'lined' | 'grid' | 'dots' | 'plain'
export type GinghamColor = 'cherry' | 'pink' | 'blue' | 'mint' | 'lilac'

export const GINGHAM: Record<GinghamColor, { label: string; rgb: string }> = {
  cherry: { label: 'Cherry', rgb: '214 58 79' },
  pink: { label: 'Pink', rgb: '236 120 155' },
  blue: { label: 'Blue', rgb: '96 150 214' },
  mint: { label: 'Mint', rgb: '96 178 140' },
  lilac: { label: 'Lilac', rgb: '160 128 206' },
}

export interface Appearance {
  binding: BindingId
  gingham: GinghamColor
  paper: Paper
  title: CoverTitle
  layout: Layout
  tabs: TabStyle
}

export interface Profile {
  name: string
  avatar: PixelIconId
  level: string
  favorite: string
}

export const TAB_COLORS = ['#f7a8c0', '#fbd34d', '#9fd8b8', '#a9cdf0', '#d4bdf0', '#f6b48f', '#f3c4d4', '#c8e6a0']

export const CATEGORIES: Category[] = [
  { id: 'breakfast', name: 'Breakfast', icon: 'egg', color: TAB_COLORS[1] },
  { id: 'breads', name: 'Breads & Baking', icon: 'toast', color: TAB_COLORS[5] },
  { id: 'mains', name: 'Mains', icon: 'onigiri', color: TAB_COLORS[2] },
  { id: 'fruity', name: 'Fruity Treats', icon: 'strawberry', color: TAB_COLORS[0] },
  { id: 'desserts', name: 'Desserts', icon: 'cupcake', color: TAB_COLORS[4] },
  { id: 'drinks', name: 'Drinks', icon: 'teacup', color: TAB_COLORS[3] },
]

/** Suggestions offered in the setup flow. */
export const DISH_SUGGESTIONS: { name: string; icon: PixelIconId }[] = [
  { name: 'Breakfast', icon: 'egg' },
  { name: 'Pasta', icon: 'onigiri' },
  { name: 'Lunch', icon: 'onigiri' },
  { name: 'Dinner', icon: 'chef' },
  { name: 'Soups', icon: 'teacup' },
  { name: 'Salads', icon: 'strawberry' },
  { name: 'Baking', icon: 'toast' },
  { name: 'Desserts', icon: 'cupcake' },
  { name: 'Snacks', icon: 'cherry' },
  { name: 'Drinks', icon: 'teacup' },
]

export const SAMPLE_RECIPES: Recipe[] = [
  {
    id: 'strawberry-pancakes',
    category: 'breakfast',
    title: 'Strawberry pancakes',
    meta: 'serves 4 · 25 min',
    ingredients: ['1½ cups flour', '2 tbsp sugar', '2 tsp baking powder', '1¼ cups milk', '1 egg', '3 tbsp melted butter', '1 cup sliced strawberries'],
    steps: ['Whisk the dry things together.', 'Whisk milk, egg and butter, then fold in.', 'Rest 5 minutes while the pan heats.', 'Cook ¼ cup at a time, berries on top.', 'Flip when bubbles pop. Syrup!'],
    note: 'a dusting of powdered sugar makes them extra cute',
  },
  {
    id: 'soft-scrambled-eggs',
    category: 'breakfast',
    title: 'Soft scrambled eggs',
    meta: 'serves 1 · 5 min',
    ingredients: ['3 eggs', '1 tbsp butter', 'pinch of salt', 'chives'],
    steps: ['Beat eggs with salt.', 'Melt butter on low heat.', 'Stir slowly and constantly.', 'Pull off heat while still glossy.'],
    note: 'low and slow is the whole secret',
  },
  {
    id: 'honey-milk-bread',
    category: 'breads',
    title: 'Honey milk bread',
    meta: 'one loaf · 3 hrs',
    ingredients: ['3 cups bread flour', '¼ cup honey', '1 cup warm milk', '2¼ tsp yeast', '1 egg', '4 tbsp soft butter', '1 tsp salt'],
    steps: ['Mix everything but butter.', 'Knead in butter until smooth and stretchy.', 'Rise until doubled, about 1 hour.', 'Shape into rolls, tuck into a loaf pan.', 'Rise again, egg wash, bake 30 min at 350°.'],
    note: 'brush with honey butter while warm',
  },
  {
    id: 'salmon-onigiri',
    category: 'mains',
    title: 'Salmon onigiri',
    meta: 'makes 6 · 30 min',
    ingredients: ['2 cups cooked short-grain rice', '1 salmon fillet', 'salt', 'nori strips', 'sesame seeds'],
    steps: ['Salt and roast the salmon, then flake.', 'Wet hands and salt them lightly.', 'Fill a ball of rice with salmon.', 'Press into a triangle, wrap with nori.'],
    note: 'pack them in a bento with a little strawberry',
  },
  {
    id: 'strawberry-shortcake',
    category: 'fruity',
    title: 'Strawberry shortcake',
    meta: 'serves 6 · 40 min',
    ingredients: ['2 cups flour', '¼ cup sugar', '1 tbsp baking powder', '½ cup cold butter', '¾ cup cream', '1 lb strawberries', 'whipped cream, lots'],
    steps: ['Rub butter into the dry stuff.', 'Stir in cream, just until shaggy.', 'Pat out, cut rounds, bake 15 min at 425°.', 'Toss berries with a little sugar.', 'Split, pile high, devour.'],
    note: 'double the berries next time!!',
  },
  {
    id: 'lemon-bars',
    category: 'desserts',
    title: 'Lemon bars',
    meta: '16 bars · 1 hr',
    ingredients: ['shortbread crust', '4 eggs', '1½ cups sugar', '3 lemons, zest + juice', '¼ cup flour', 'powdered sugar'],
    steps: ['Bake the crust 20 min at 350°.', 'Whisk eggs, sugar, lemon and flour.', 'Pour over the hot crust.', 'Bake 20 min more, cool completely, dust.'],
    note: 'chill overnight for the cleanest slices',
  },
  {
    id: 'cherry-hand-pies',
    category: 'desserts',
    title: 'Cherry hand pies',
    meta: 'makes 8 · 1 hr',
    ingredients: ['pie dough', '2 cups cherries', '2 tbsp cornstarch', '⅓ cup sugar', 'egg wash', 'sparkly sugar'],
    steps: ['Cook cherries, sugar and cornstarch until thick.', 'Cut dough into circles.', 'Fill, fold, crimp with a fork.', 'Egg wash, sugar, bake 20 min at 400°.'],
    note: 'little heart cut-outs on top!',
  },
  {
    id: 'strawberry-milk',
    category: 'drinks',
    title: 'Strawberry milk',
    meta: 'serves 2 · 10 min',
    ingredients: ['1 cup strawberries', '2 tbsp sugar', '2 cups cold milk', 'ice'],
    steps: ['Mash berries with sugar, let sit 10 min.', 'Spoon into glasses.', 'Pour over cold milk and ice.', 'Stir and swirl.'],
    note: 'pink and dreamy',
  },
]

export const DEFAULT_APPEARANCE: Appearance = { binding: 'coil', gingham: 'cherry', paper: 'lined', title: DEFAULT_TITLE, layout: 'spread', tabs: 'side' }
export const DEFAULT_PROFILE: Profile = { name: '', avatar: 'chef', level: 'home cook', favorite: 'strawberry shortcake' }
