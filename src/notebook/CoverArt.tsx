import type { CSSProperties } from 'react'
import { Doily } from '../components/Doily'
import { BRAND } from '../lib/brand'

export const NB_W = 360
export const NB_H = 480

/** The front-cover artwork. Fills its parent (NB_W × NB_H units). */
export function CoverArt({ spineLeft = true }: { spineLeft?: boolean }) {
  return (
    <div
      className="gingham-red relative h-full w-full overflow-hidden"
      style={
        {
          '--check': '26px',
          borderRadius: spineLeft ? '4px 12px 12px 4px' : '12px 4px 4px 12px',
          boxShadow: [
            'inset 0 0 0 1px rgb(255 255 255 / 0.35)',
            'inset 3px 3px 6px rgb(255 255 255 / 0.35)',
            'inset -5px -6px 10px rgb(90 15 30 / 0.28)',
            spineLeft ? 'inset 14px 0 14px -10px rgb(90 15 30 / 0.35)' : 'inset -14px 0 14px -10px rgb(90 15 30 / 0.35)',
          ].join(', '),
        } as CSSProperties
      }
    >
      {/* woven cloth texture */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-70 mix-blend-soft-light"
        style={{
          background:
            'repeating-linear-gradient(0deg, rgb(255 255 255 / 0.22) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgb(0 0 0 / 0.1) 0 1px, transparent 1px 3px)',
        }}
      />
      {/* soft sheen */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ background: 'linear-gradient(135deg, rgb(255 255 255 / 0.22), transparent 40%, transparent 70%, rgb(80 10 25 / 0.12))' }}
      />
      {/* lace edging */}
      <div className="lace absolute inset-x-0 top-0" />
      <div className="lace lace-bottom absolute inset-x-0 bottom-0" />

      {/* doily label */}
      <div className="absolute left-1/2 top-1/2 w-[300px] -translate-x-[46%] -translate-y-1/2">
        <Doily className="absolute inset-0 h-full w-full drop-shadow-[0_3px_3px_rgb(90_15_30/0.35)]" />
        <div className="relative flex aspect-square flex-col items-center justify-center text-center">
          <h1 className="font-serif text-[2.5rem] leading-[1] text-gingham">
            {BRAND.name.replace(' & ', ' &\n').split('\n').map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className="font-script mt-1 text-[2.2rem] leading-none text-[#b8304a]">coming soon</p>
        </div>
      </div>
    </div>
  )
}
