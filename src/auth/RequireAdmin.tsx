import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthProvider'

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { loading, isAdmin } = useAuth()
  if (loading) return <div className="min-h-dvh gingham" />
  if (!isAdmin) return <Navigate to="/admin" replace />
  return children
}
