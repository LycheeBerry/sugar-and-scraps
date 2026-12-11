import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { RequireAdmin } from './auth/RequireAdmin'
import ComingSoon from './pages/coming-soon'
import AdminSignIn from './pages/AdminSignIn'

// The preview area is code-split so the public page never loads it.
const PreviewHome = lazy(() => import('./pages/PreviewHome'))
const PreviewPiece = lazy(() => import('./pages/PreviewPiece'))

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<div className="min-h-dvh gingham" />}>
          <Routes>
            <Route path="/" element={<ComingSoon />} />
            <Route path="/admin" element={<AdminSignIn />} />
            <Route
              path="/preview"
              element={
                <RequireAdmin>
                  <PreviewHome />
                </RequireAdmin>
              }
            />
            <Route
              path="/preview/:pieceId"
              element={
                <RequireAdmin>
                  <PreviewPiece />
                </RequireAdmin>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  )
}
