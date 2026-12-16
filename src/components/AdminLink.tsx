import { Link } from 'react-router-dom'

export function AdminLink({ className = '' }: { className?: string }) {
  return (
    <Link
      to="/admin"
      className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] opacity-60 transition hover:opacity-100 focus-visible:outline-2 ${className}`}
    >
      admin
    </Link>
  )
}
