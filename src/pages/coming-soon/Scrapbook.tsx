import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Fridge } from '../../components/Fridge'
import { Bow, Cherries, Cupcake, Heart, Sparkle, Star, Strawberry } from '../../components/Stickers'
import { WashiTape } from '../../components/WashiTape'
import { BRAND } from '../../lib/brand'

const MESSAGES = [
  'preheating the oven…',
  'taping down polaroids…',
  'sorting the sprinkles…',
  'stocking the fridge…',
  'tying lace bows…',
  'copying grandma’s handwriting…',
  'gluing in the good recipes…',
]

const FLOATERS = [
  { C: Strawberry, cls: 'left-[6%] top-[10%] w-14 md:w-20', r: -12, d: 0 },
  { C: Heart, cls: 'right-[8%] top-[8%] w-12 md:w-16', r: 10, d: 1.2 },
  { C: Cherries, cls: 'left-[4%] bottom-[14%] w-14 md:w-20', r: 8, d: 0.6 },
  { C: Bow, cls: 'right-[5%] bottom-[18%] w-16 md:w-24', r: -6, d: 2 },
  { C: Star, cls: 'left-[22%] bottom-[4%] w-10 md:w-12 hidden sm:block', r: 14, d: 1.6 },
  { C: Cupcake, cls: 'right-[20%] top-[3%] w-10 md:w-14 hidden sm:block', r: -10, d: 2.6 },
]

const SPARKLES = [
  'left-[15%] top-[30%] w-4',
  'right-[16%] top-[38%] w-5',
  'left-[40%] top-[6%] w-3',
  'right-[30%] bottom-[8%] w-4',
  'left-[10%] top-[55%] w-3',
  'right-[10%] top-[60%] w-3',
]

function useLoading() {
  const [progress, setProgress] = useState(0)
  const [msg, setMsg] = useState(0)
  useEffect(() => {
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = (now - start) / 1000
      setProgress(97 * (1 - Math.exp(-t / 5)))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const id = setInterval(() => setMsg((m) => (m + 1) % MESSAGES.length), 2600)
    return () => {
      cancelAnimationFrame(raf)
      clearInterval(id)
    }
  }, [])
  return { progress, message: MESSAGES[msg], key: msg }
}

export default function ComingSoon() {
  const { progress, message, key } = useLoading()

  return (
    <main className="gingham relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-12">
      {/* floating stickers */}
      {FLOATERS.map(({ C, cls, r, d }, i) => (
        <C
          key={i}
          className={`animate-floaty pointer-events-none absolute ${cls}`}
          style={{ '--r': `${r}deg`, animationDelay: `${d}s` } as CSSProperties}
        />
      ))}
      {SPARKLES.map((cls, i) => (
        <Sparkle
          key={cls}
          className={`animate-twinkle pointer-events-none absolute ${cls}`}
          style={{ animationDelay: `${i * 0.4}s` }}
        />
      ))}

      {/* the binder cover */}
      <section
        className="quilted stitched animate-page-in relative w-full max-w-4xl rounded-[2.75rem] px-5 pb-12 pt-14 md:px-12 md:pb-16 md:pt-16"
        style={{ '--r': '-0.6deg' } as CSSProperties}
        aria-labelledby="title"
      >
        <div className="lace absolute inset-x-8 top-0 -translate-y-1/2" />
        <div className="lace lace-bottom absolute inset-x-8 bottom-0 translate-y-1/2" />

        <div className="grid items-center gap-10 md:grid-cols-[auto_1fr] md:gap-12">
          {/* polaroid with the fridge */}
          <figure
            className="animate-wiggle relative mx-auto w-52 rounded-sm bg-white p-3 pb-12 shadow-[0_12px_24px_-8px_rgb(120_50_70/0.45)] md:w-60"
            style={{ '--r': '-4deg' } as CSSProperties}
          >
            <WashiTape color="var(--color-lilac)" className="-top-4 left-1/2 -translate-x-1/2 -rotate-3" />
            <div className="flex aspect-[4/5] items-end justify-center overflow-hidden rounded-[2px] bg-gradient-to-b from-sky to-cream pt-4">
              <Fridge className="h-[92%] w-auto" />
            </div>
            <figcaption className="font-hand absolute inset-x-0 bottom-2 text-center text-2xl text-cocoa/80">
              our kitchen, soon ♡
            </figcaption>
          </figure>

          {/* recipe card */}
          <div className="relative rotate-[1.2deg]">
            <WashiTape color="var(--color-butter)" dots className="-left-6 -top-3 -rotate-[24deg]" />
            <WashiTape color="var(--color-bubblegum)" className="-bottom-3 -right-6 -rotate-[24deg]" />
            <div className="recipe-paper rounded-xl px-6 py-7 pl-14 shadow-[0_14px_28px_-10px_rgb(120_50_70/0.4)] md:px-10 md:pl-16">
              <p className="font-hand text-xl leading-7 text-cherry/80">recipe no. 001 · vol. 1</p>
              <h1
                id="title"
                className="title-outline font-display mt-1 text-[2.6rem] leading-[1.05] text-cherry sm:text-6xl"
              >
                {BRAND.name}
              </h1>

              <p className="font-hand mt-3 flex flex-wrap text-[2.6rem] font-bold leading-[56px] sm:text-5xl text-bubblegum" aria-label="coming soon">
                {'coming soon'.split('').map((ch, i) => (
                  <span
                    key={i}
                    aria-hidden
                    className="animate-bounce-in inline-block"
                    style={{ animationDelay: `${0.5 + i * 0.07}s` }}
                  >
                    {ch === ' ' ? ' ' : ch}
                  </span>
                ))}
                <span aria-hidden className="animate-bounce-in ml-2 inline-block text-cherry" style={{ animationDelay: '1.4s' }}>
                  ♡
                </span>
              </p>

              <p className="font-hand text-2xl leading-7 text-cocoa">
                {BRAND.tagline}, being glued together page by page.
              </p>

              {/* washi tape loading bar */}
              <div className="mt-6" role="status" aria-live="polite">
                <div className="relative h-6 overflow-hidden rounded-full bg-white/80 ring-2 ring-white shadow-inner">
                  <div
                    className="h-full rounded-full transition-[width] duration-300"
                    style={{
                      width: `${progress}%`,
                      background:
                        'repeating-linear-gradient(45deg, rgb(255 255 255 / .55) 0 6px, transparent 6px 12px), linear-gradient(90deg, var(--color-petal), var(--color-bubblegum))',
                      backgroundSize: '24px 24px, 100% 100%',
                      animation: 'stripes 0.8s linear infinite',
                    }}
                  />
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-4 font-hand text-xl text-cocoa/80">
                  <span key={key} className="animate-fade-swap">
                    {message}
                  </span>
                  <span className="tabular-nums">{Math.floor(progress)}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative mt-12 flex flex-col items-center gap-3 text-center">
        <p className="font-hand text-xl text-cocoa/70">made with sugar, spice &amp; a lot of glue</p>
        <Link
          to="/admin"
          className="rounded-full bg-white/70 px-3 py-1 text-xs font-bold uppercase tracking-widest text-cocoa/50 ring-1 ring-white transition hover:bg-white hover:text-cherry focus-visible:outline-2 focus-visible:outline-cherry"
        >
          ✿ admin
        </Link>
      </footer>
    </main>
  )
}
