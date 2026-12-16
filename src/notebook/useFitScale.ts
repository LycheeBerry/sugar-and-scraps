import { useEffect, useState } from 'react'
import { fitScale } from './Notebook'

export function useFitScale(w: number, h: number, padX?: number, padY?: number) {
  const [s, setS] = useState(() => fitScale(w, h, padX, padY))
  useEffect(() => {
    const on = () => setS(fitScale(w, h, padX, padY))
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [w, h, padX, padY])
  return s
}
