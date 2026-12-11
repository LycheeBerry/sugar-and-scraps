import { Link } from 'react-router-dom'
import { BINDING_IDS, BINDINGS } from '../notebook/bindings'
import { Notebook } from '../notebook/Notebook'

export default function BindingsGallery() {
  return (
    <main className="min-h-dvh bg-[#fbeef0] px-6 pb-16 pt-20">
      <h1 className="font-serif text-center text-4xl text-gingham">Spiral & binding styles</h1>
      <p className="font-script mt-1 text-center text-3xl text-[#b8304a]">pick your favourite</p>
      <ul className="mx-auto mt-10 grid max-w-6xl gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {BINDING_IDS.map((id) => (
          <li key={id} className="flex flex-col items-center text-center">
            <div className="pl-6">
              <Notebook binding={id} scale={0.62} />
            </div>
            <h2 className="font-serif mt-4 text-2xl text-gingham">{BINDINGS[id].label}</h2>
            <p className="mt-1 max-w-64 text-sm leading-6 text-[#a24a5a]">{BINDINGS[id].blurb}</p>
            <div className="mt-2 flex gap-3 text-sm font-bold text-gingham">
              <Link className="underline decoration-wavy underline-offset-4" to={`/?look=notebook&binding=${id}`}>
                full size
              </Link>
              <Link className="underline decoration-wavy underline-offset-4" to={`/preview/notebook-flip?binding=${id}`}>
                flip through
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
