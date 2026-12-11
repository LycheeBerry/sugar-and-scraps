import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BINDING_IDS, BINDINGS, isBinding } from '../notebook/bindings'
import { FlipBook } from '../notebook/FlipBook'

export default function FlipDemo() {
  const [params, setParams] = useSearchParams()
  const b = params.get('binding')
  const binding = isBinding(b) ? b : 'coil'
  const [pos, setPos] = useState({ i: 0, n: 0 })
  const onPage = useCallback((i: number, n: number) => setPos({ i, n }), [])

  return (
    <main className="flex min-h-dvh flex-col items-center bg-[#fbeef0] px-4 pb-10 pt-20">
      <h1 className="font-serif text-center text-3xl text-gingham">Open the notebook</h1>
      <p className="font-script text-center text-2xl text-[#b8304a]">
        {pos.i === 0 ? 'tap the cover, or drag its corner' : 'drag a page corner to curl it over'}
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {BINDING_IDS.map((id) => (
          <button
            key={id}
            onClick={() => setParams({ binding: id })}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              id === binding ? 'bg-gingham text-white' : 'bg-white text-gingham ring-1 ring-petal hover:bg-petal/40'
            }`}
          >
            {BINDINGS[id].label}
          </button>
        ))}
      </div>
      <div className="mt-8 w-full max-w-[960px] px-6 sm:px-12">
        <FlipBook key={binding} binding={binding} onPage={onPage} />
      </div>
    </main>
  )
}
