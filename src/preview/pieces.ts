import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

export type Status = 'sketching' | 'in the oven' | 'ready to taste'

export interface Piece {
  id: string
  title: string
  blurb: string
  status: Status
  color: string
  /** The in-progress component itself. Add new pieces here as they're built. */
  Component: LazyExoticComponent<ComponentType>
}

export const PIECES: Piece[] = [
  {
    id: 'coming-soon',
    title: 'Coming-soon screen',
    blurb: 'The public landing page everyone sees right now.',
    status: 'ready to taste',
    color: 'var(--color-mint)',
    Component: lazy(() => import('../pages/ComingSoon')),
  },
  {
    id: 'binder',
    title: 'Recipe binder',
    blurb: 'Quilted, lace-trimmed scrapbook with flippable pages, stickers and handwritten recipe cards.',
    status: 'sketching',
    color: 'var(--color-petal)',
    Component: lazy(() => import('./BinderSketch')),
  },
  {
    id: 'fridge',
    title: 'Retro fridge',
    blurb: 'Pastel fridge for pantry & grocery inventory, with expiration tracking.',
    status: 'sketching',
    color: 'var(--color-sky)',
    Component: lazy(() => import('./FridgeSketch')),
  },
  {
    id: 'meal-prep',
    title: 'Meal-prep planner',
    blurb: 'Plan the week from what’s in the fridge, pinned up like a calendar page.',
    status: 'sketching',
    color: 'var(--color-butter)',
    Component: lazy(() => import('./MealPrepSketch')),
  },
]
