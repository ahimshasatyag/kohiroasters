import { useCallback, useRef, useState } from 'react'
import { sceneStore } from '../../store/sceneStore'

interface DragStageZoneProps {
  className?: string
  ariaLabel?: string
  children?: React.ReactNode
}

export function DragStageZone({
  className = '',
  ariaLabel = 'Interactive 3D coffee pouch rotation area. Drag horizontally to rotate 360 degrees.',
  children,
}: DragStageZoneProps) {
  const [dragging, setDragging] = useState(false)
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null)
  const pointerIdRef = useRef<number | null>(null)

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      pointerIdRef.current = e.pointerId
      lastPointerRef.current = { x: e.clientX, y: e.clientY }
      setDragging(true)
      e.currentTarget.setPointerCapture(e.pointerId)

      sceneStore.isDragging = true
      sceneStore.dragVelY = 0
    },
    [],
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (pointerIdRef.current !== e.pointerId || !lastPointerRef.current) return
      const dx = e.clientX - lastPointerRef.current.x
      const dy = e.clientY - lastPointerRef.current.y
      lastPointerRef.current = { x: e.clientX, y: e.clientY }

      const rotDeltaY = dx * 0.011
      sceneStore.dragRotY += rotDeltaY
      sceneStore.dragVelY = rotDeltaY * 0.72
      sceneStore.dragRotX = Math.max(
        -0.38,
        Math.min(0.42, sceneStore.dragRotX + dy * 0.0045),
      )
    },
    [],
  )

  const endDrag = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return
    pointerIdRef.current = null
    lastPointerRef.current = null
    setDragging(false)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    sceneStore.isDragging = false
  }, [])

  return (
    <div
      role="region"
      aria-label={ariaLabel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      style={{ touchAction: 'pan-y' }}
      className={`pointer-events-auto select-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      } ${className}`}
    >
      {children}
    </div>
  )
}
