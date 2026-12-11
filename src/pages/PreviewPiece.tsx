import { Suspense } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { PIECES } from '../preview/pieces'

export default function PreviewPiece() {
  const { pieceId } = useParams()
  const piece = PIECES.find((p) => p.id === pieceId)
  if (!piece) return <Navigate to="/preview" replace />
  const { Component } = piece
  return (
    <div className="relative">
      <Link
        to="/preview"
        className="font-hand fixed left-4 top-4 z-50 rounded-full bg-white/90 px-4 py-1 text-xl text-cherry shadow-md ring-2 ring-petal hover:bg-white"
      >
        ← all pieces
      </Link>
      <Suspense fallback={<div className="min-h-dvh gingham" />}>
        <Component />
      </Suspense>
    </div>
  )
}
