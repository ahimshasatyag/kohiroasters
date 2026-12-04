import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sceneStore } from '../../store/sceneStore'
import type { RoastVariant } from '../../types/coffee'
import { clamp, smoothstep } from '../../utils/format'
import { CoffeeBeansOrbit } from './CoffeeBeansOrbit'
import { CoffeePouch } from './CoffeePouch'
import { LatteCremaCupStation } from './LatteCremaCupStation'
import { SplittingBeanPortafilter } from './SplittingBeanPortafilter'
import { V60PourOverStation } from './V60PourOverStation'

interface CoffeeStageProps {
  variant: RoastVariant
  isMobile: boolean
  prefersReducedMotion: boolean
}

/**
 * Exact vertical world span of 1 viewport height (100vh).
 * Camera Z is automatically solved from FOV so 100vh ALWAYS equals 4.82 world units
 * on every screen size — guaranteeing exact 1:1 pixel alignment between HTML sections
 * and the 4 connected 3D stations (0.0, -4.82, -9.64, -14.46).
 */
const WORLD_UNITS_PER_SCREEN = 4.82

export function CoffeeStage({
  variant,
  isMobile,
  prefersReducedMotion,
}: CoffeeStageProps) {
  const pouchStageRef = useRef<THREE.Group>(null)
  const pouchPivotRef = useRef<THREE.Group>(null)
  const cremaAnchorRef = useRef<THREE.Object3D | null>(null)
  const microfoamAnchorRef = useRef<THREE.Object3D | null>(null)
  const oilsAnchorRef = useRef<THREE.Object3D | null>(null)
  const valveAnchorRef = useRef<THREE.Object3D | null>(null)
  const dummyOilsRef = useRef<THREE.Object3D | null>(null)

  const tempVec = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const screens = sceneStore.scrollScreens
    const t = state.clock.getElapsedTime()

    // Compute exact camera Z for current FOV so 100vh == WORLD_UNITS_PER_SCREEN
    const targetFov = isMobile ? 46 : 38
    const halfFovRad = THREE.MathUtils.degToRad(targetFov / 2)
    const exactCamZ = WORLD_UNITS_PER_SCREEN / (2 * Math.tan(halfFovRad))
    const targetCamZ = isMobile ? exactCamZ * 1.18 : exactCamZ

    // 1:1 synchronized vertical camera descent matching DOM scroll position
    const targetCamY = -screens * WORLD_UNITS_PER_SCREEN + (isMobile ? -0.45 : 0)

    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      targetCamY,
      9,
      dt,
    )
    state.camera.position.z = THREE.MathUtils.damp(
      state.camera.position.z,
      targetCamZ,
      6,
      dt,
    )

    if (state.camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(state.camera.fov - targetFov) > 0.05) {
        state.camera.fov = THREE.MathUtils.damp(
          state.camera.fov,
          targetFov,
          6,
          dt,
        )
        state.camera.updateProjectionMatrix()
      }
    }

    // Apply smooth 360° drag inertia for Station 4 KŌHĪ Pouch Configurator
    if (!sceneStore.isDragging) {
      sceneStore.dragRotY += sceneStore.dragVelY * dt * 60
      sceneStore.dragVelY *= Math.exp(-dt * 5.2)
      sceneStore.dragRotX = THREE.MathUtils.damp(sceneStore.dragRotX, 0, 4.5, dt)
    }

    if (pouchStageRef.current && pouchPivotRef.current) {
      const targetPouchX = isMobile ? 0 : -1.68
      const targetPouchY =
        -3 * WORLD_UNITS_PER_SCREEN +
        (isMobile ? 0.55 : 0) +
        Math.sin(t * 1.2) * (prefersReducedMotion ? 0.01 : 0.04)
      const targetScale = isMobile ? 0.82 : 1.04

      pouchStageRef.current.position.x = THREE.MathUtils.damp(
        pouchStageRef.current.position.x,
        targetPouchX,
        6,
        dt,
      )
      pouchStageRef.current.position.y = THREE.MathUtils.damp(
        pouchStageRef.current.position.y,
        targetPouchY,
        6,
        dt,
      )
      pouchStageRef.current.scale.setScalar(
        THREE.MathUtils.damp(pouchStageRef.current.scale.x, targetScale, 6, dt),
      )

      pouchPivotRef.current.rotation.x = THREE.MathUtils.damp(
        pouchPivotRef.current.rotation.x,
        0.04 + sceneStore.dragRotX,
        7,
        dt,
      )
      pouchPivotRef.current.rotation.y = THREE.MathUtils.damp(
        pouchPivotRef.current.rotation.y,
        0.16 + sceneStore.dragRotY,
        7,
        dt,
      )
    }

    // Sync ambient radial studio glow
    let targetSpotX = 50
    if (!isMobile) {
      if (screens > 2.55) targetSpotX = 30
      else if (screens > 1.55) targetSpotX = 35
      else targetSpotX = 50
    }
    sceneStore.spotlightX = THREE.MathUtils.damp(
      sceneStore.spotlightX,
      clamp(targetSpotX, 20, 80),
      5.5,
      dt,
    )
    sceneStore.spotlightOpacity = 1 - smoothstep(3.35, 3.85, screens)

    // Project 3D callout pins cleanly while Section 3 (screens ≈ 2.0) is in view
    const annotationOpacity = !isMobile
      ? smoothstep(1.65, 1.92, screens) * (1 - smoothstep(2.22, 2.5, screens))
      : 0

    const projectAnchor = (
      key: 'crema' | 'valve' | 'oils',
      anchor: THREE.Object3D | null,
      offsetX: number,
      offsetY: number,
    ) => {
      const target = sceneStore.annotations[key]
      if (!anchor || annotationOpacity <= 0.01) {
        target.visible = false
        target.opacity = 0
        return
      }
      anchor.getWorldPosition(tempVec)
      tempVec.project(state.camera)

      target.x = (tempVec.x * 0.5 + 0.5) * state.size.width + offsetX
      target.y = (-tempVec.y * 0.5 + 0.5) * state.size.height + offsetY
      target.visible = tempVec.z < 1
      target.opacity = annotationOpacity
    }

    projectAnchor('crema', cremaAnchorRef.current, 18, -16)
    projectAnchor('valve', microfoamAnchorRef.current, -20, 26)
    projectAnchor('oils', oilsAnchorRef.current, 30, -14)
  })

  return (
    <group name="brew-journey-world">
      {/* Station 1 (Y = 0.00): Splitting Giant Coffee Bean + Glass & Brass Portafilter + Stream 1->2 */}
      <SplittingBeanPortafilter prefersReducedMotion={prefersReducedMotion} />

      {/* Station 2 (Y = -4.82): Terracotta V60 Pour-Over + Gooseneck Kettle + Glass Carafe */}
      <V60PourOverStation prefersReducedMotion={prefersReducedMotion} />

      {/* Station 3 (Y = -9.64): Tilted Carafe Pour + Organic Espresso/Milk Ribbons + Rosetta Latte Art Cup */}
      <LatteCremaCupStation
        isMobile={isMobile}
        prefersReducedMotion={prefersReducedMotion}
        cremaAnchorRef={cremaAnchorRef}
        microfoamAnchorRef={microfoamAnchorRef}
        oilsAnchorRef={oilsAnchorRef}
      />

      {/* Station 4 (Y = -14.46): Interactive 360° KŌHĪ Coffee Pouch Configurator */}
      <group
        ref={pouchStageRef}
        position={[isMobile ? 0 : -1.68, -3 * WORLD_UNITS_PER_SCREEN, 0.3]}
        name="station-4-pouch-configurator"
      >
        <group ref={pouchPivotRef}>
          <CoffeePouch variant={variant} valveAnchorRef={valveAnchorRef} />
          <CoffeeBeansOrbit
            oilsAnchorRef={dummyOilsRef}
            prefersReducedMotion={prefersReducedMotion}
          />
        </group>
      </group>
    </group>
  )
}
