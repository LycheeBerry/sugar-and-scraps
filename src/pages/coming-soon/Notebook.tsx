import { useSearchParams } from 'react-router-dom'
import { AdminLink } from '../../components/AdminLink'
import { BRAND } from '../../lib/brand'
import { isBinding } from '../../notebook/bindings'
import { NB_H, NB_W } from '../../notebook/CoverArt'
import { Notebook } from '../../notebook/Notebook'
import { useFitScale } from '../../notebook/useFitScale'

const DEFAULT_BINDING = 'coil' as const

/** Public coming-soon page: a closed gingham notebook. Try ?binding=twin etc. */
export default function NotebookLook() {
  const [params] = useSearchParams()
  const b = params.get('binding')
  const binding = isBinding(b) ? b : DEFAULT_BINDING
  const scale = useFitScale(NB_W + 60, NB_H + 30)

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center bg-[#fbeef0] px-6 py-10">
      <div className="animate-rise" style={{ marginLeft: 30 * scale }}>
        <Notebook binding={binding} scale={scale} />
      </div>
      <p className="mt-8 text-center text-sm tracking-wide text-[#a24a5a]">{BRAND.tagline}</p>
      <AdminLink className="mt-3 text-[#a24a5a]" />
    </main>
  )
}
