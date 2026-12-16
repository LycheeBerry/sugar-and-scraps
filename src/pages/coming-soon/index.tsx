import { lazy } from 'react'
import { useSearchParams } from 'react-router-dom'
import { COMING_SOON_LOOK, type Look } from '../../lib/brand'

const LOOKS: Record<Look, { label: string; Component: React.LazyExoticComponent<React.ComponentType> }> = {
  doily: { label: 'Doily', Component: lazy(() => import('./Doily')) },
  notebook: { label: 'Notebook', Component: lazy(() => import('./Notebook')) },
  simple: { label: 'Simple', Component: lazy(() => import('./Simple')) },
  scrapbook: { label: 'Scrapbook (original)', Component: lazy(() => import('./Scrapbook')) },
}

/** Public "/" page. Try any look with ?look=doily|notebook|simple|scrapbook */
export default function ComingSoon() {
  const [params] = useSearchParams()
  const asked = params.get('look') as Look | null
  const { Component } = LOOKS[asked && asked in LOOKS ? asked : COMING_SOON_LOOK]
  return <Component />
}
