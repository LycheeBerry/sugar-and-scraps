import type { CSSProperties } from 'react'

type P = { className?: string; style?: CSSProperties }
const W = { stroke: '#fff', strokeWidth: 5, strokeLinejoin: 'round' as const, paintOrder: 'stroke' as const }

export const Heart = ({ className, style }: P) => (
  <svg viewBox="0 0 64 60" className={`sticker ${className ?? ''}`} style={style} aria-hidden>
    <path {...W} fill="#f48fb1" d="M32 54S6 38 6 21C6 12 12 6 19.5 6 25 6 29.5 9 32 13c2.5-4 7-7 12.5-7C52 6 58 12 58 21c0 17-26 33-26 33z" />
    <path d="M17 19c1-4 4-6 7-6" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity=".8" />
  </svg>
)

export const Strawberry = ({ className, style }: P) => (
  <svg viewBox="0 0 64 72" className={`sticker ${className ?? ''}`} style={style} aria-hidden>
    <path {...W} fill="#e4576e" d="M32 68C18 60 8 46 9 32c1-10 10-14 23-14s22 4 23 14c1 14-9 28-23 36z" />
    <path {...W} fill="#8fd1a8" d="M32 22 20 14l8 1-4-9 8 6 8-6-4 9 8-1z" />
    {[[22, 32], [32, 30], [42, 32], [18, 42], [28, 42], [38, 42], [46, 43], [24, 52], [34, 52], [30, 60]].map(([x, y]) => (
      <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.6" ry="2.4" fill="#fbe7a1" />
    ))}
  </svg>
)

export const Cherries = ({ className, style }: P) => (
  <svg viewBox="0 0 72 72" className={`sticker ${className ?? ''}`} style={style} aria-hidden>
    <path d="M24 48C28 30 36 16 50 8M50 8c0 16 2 28 0 40" stroke="#6aa57d" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    <path {...W} fill="#8fd1a8" d="M50 8c8-4 16-2 18 4-8 4-14 2-18-4z" />
    <circle {...W} cx="22" cy="54" r="13" fill="#e4576e" />
    <circle {...W} cx="50" cy="54" r="13" fill="#e4576e" />
    <circle cx="17" cy="49" r="3" fill="#fff" opacity=".7" />
    <circle cx="45" cy="49" r="3" fill="#fff" opacity=".7" />
  </svg>
)

export const Bow = ({ className, style }: P) => (
  <svg viewBox="0 0 80 56" className={`sticker ${className ?? ''}`} style={style} aria-hidden>
    <path {...W} fill="#f9c6d3" d="M40 26C30 10 8 4 6 16s8 22 34 10zM40 26c10-16 32-22 34-10S66 38 40 26z" />
    <path {...W} fill="#f9c6d3" d="M38 28 26 52l8-2 4 5 4-24zM42 28l12 24-8-2-4 5-4-24z" />
    <circle {...W} cx="40" cy="26" r="7" fill="#f48fb1" />
  </svg>
)

export const Sparkle = ({ className, style }: P) => (
  <svg viewBox="0 0 40 40" className={className} style={style} aria-hidden>
    <path fill="#fff" d="M20 0c2 12 8 18 20 20-12 2-18 8-20 20-2-12-8-18-20-20C12 18 18 12 20 0z" />
  </svg>
)

export const Star = ({ className, style }: P) => (
  <svg viewBox="0 0 64 64" className={`sticker ${className ?? ''}`} style={style} aria-hidden>
    <path {...W} fill="#fbe7a1" d="m32 5 8 17 18 2-13 13 4 19-17-9-17 9 4-19L6 24l18-2z" />
  </svg>
)

export const Cupcake = ({ className, style }: P) => (
  <svg viewBox="0 0 64 72" className={`sticker ${className ?? ''}`} style={style} aria-hidden>
    <path {...W} fill="#c6dff5" d="M12 38h40l-6 30H18z" />
    <path d="M22 40l2 26M32 40v26M42 40l-2 26" stroke="#fff" strokeWidth="2.5" opacity=".7" />
    <path {...W} fill="#fde4ec" d="M8 40c-2-10 6-14 10-14 0-10 8-16 14-16s14 6 14 16c4 0 12 4 10 14z" />
    <circle {...W} cx="32" cy="9" r="6" fill="#e4576e" />
    {[[20, 30, '#8fd1a8'], [30, 24, '#fbe7a1'], [42, 30, '#dccdf2'], [36, 34, '#8fd1a8'], [24, 36, '#c6dff5']].map(([x, y, c]) => (
      <rect key={`${x}-${y}`} x={x as number} y={y as number} width="5" height="2" rx="1" fill={c as string} transform={`rotate(30 ${x} ${y})`} />
    ))}
  </svg>
)
