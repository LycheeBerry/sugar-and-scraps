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
    id: 'notebook-flip',
    title: 'Cookbook notebook',
    blurb: 'Open the cover, sign in, browse sections, curl pages, and switch to edit mode.',
    status: 'in the oven',
    color: 'var(--color-tile)',
    Component: lazy(() => import('./FlipDemo')),
  },
  {
    id: 'notebook-bindings',
    title: 'Notebook · binding styles',
    blurb: 'Six spiral and binding options side by side.',
    status: 'in the oven',
    color: 'var(--color-sky)',
    Component: lazy(() => import('./BindingsGallery')),
  },
  {
    id: 'coming-soon-doily',
    title: 'Coming soon · Doily',
    blurb: 'Red gingham, a paper doily and pink letter tiles.',
    status: 'ready to taste',
    color: 'var(--color-tile)',
    Component: lazy(() => import('../pages/coming-soon/Doily')),
  },
  {
    id: 'coming-soon-notebook',
    title: 'Coming soon · Notebook',
    blurb: 'A spiral gingham notebook with lace edging and a doily label.',
    status: 'ready to taste',
    color: 'var(--color-mint)',
    Component: lazy(() => import('../pages/coming-soon/Notebook')),
  },
  {
    id: 'coming-soon-simple',
    title: 'Coming soon · Simple',
    blurb: 'Cream page, gingham bands, just the name and “coming soon”.',
    status: 'ready to taste',
    color: 'var(--color-butter)',
    Component: lazy(() => import('../pages/coming-soon/Simple')),
  },
  {
    id: 'coming-soon-scrapbook',
    title: 'Coming soon · Scrapbook',
    blurb: 'The original busy scrapbook version, kept for comparison.',
    status: 'ready to taste',
    color: 'var(--color-lilac)',
    Component: lazy(() => import('../pages/coming-soon/Scrapbook')),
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
