import { Component, Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import type { RoastVariant } from '../../types/coffee'
import { WebGLFallback } from '../ui/WebGLFallback'
import { CoffeeStage } from './CoffeeStage'
import { StudioLighting } from './StudioLighting'

interface ErrorBoundaryState {
  hasError: boolean
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

interface CoffeeSceneCanvasProps {
  variant: RoastVariant
  isMobile: boolean
  prefersReducedMotion: boolean
  onReady?: () => void
}

export function CoffeeSceneCanvas({
  variant,
  isMobile,
  prefersReducedMotion,
  onReady,
}: CoffeeSceneCanvasProps) {
  const [webglSupported] = useState<boolean>(() => detectWebGLSupport())

  useEffect(() => {
    if (!webglSupported) {
      onReady?.()
    }
  }, [webglSupported, onReady])

  if (!webglSupported) {
    return <WebGLFallback variant={variant} />
  }

  return (
    <div
      className="fixed inset-0 z-10 pointer-events-none"
      aria-hidden="true"
    >
      <CanvasErrorBoundary fallback={<WebGLFallback variant={variant} />}>
        <Canvas
          dpr={isMobile ? [1, 1.35] : [1, 1.5]}
          camera={{
            position: [0, 0, 7.0],
            fov: isMobile ? 46 : 38,
            near: 0.1,
            far: 45,
          }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.1,
          }}
          onCreated={() => {
            onReady?.()
          }}
        >
          <Suspense fallback={null}>
            <StudioLighting />
            <CoffeeStage
              variant={variant}
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
            />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  )
}
