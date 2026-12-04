import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { sceneStore } from '../../store/sceneStore'

/**
 * Adaptive 3D Studio Lighting:
 * Smoothly crossfades light intensity & copper rim mood inside useFrame
 * when transitioning between Light Cream Mode (airy bright studio)
 * and Dark Espresso Mode (moody warm copper rim lighting).
 */
export function StudioLighting() {
  const ambientRef = useRef<THREE.AmbientLight>(null)
  const keyLightRef = useRef<THREE.DirectionalLight>(null)
  const fillLightRef = useRef<THREE.DirectionalLight>(null)
  const rimLightRef = useRef<THREE.DirectionalLight>(null)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const dark = sceneStore.isDarkTheme

    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.damp(
        ambientRef.current.intensity,
        dark ? 0.38 : 0.64,
        4.5,
        dt,
      )
    }

    if (keyLightRef.current) {
      keyLightRef.current.intensity = THREE.MathUtils.damp(
        keyLightRef.current.intensity,
        dark ? 1.85 : 2.05,
        4.5,
        dt,
      )
    }

    if (fillLightRef.current) {
      fillLightRef.current.intensity = THREE.MathUtils.damp(
        fillLightRef.current.intensity,
        dark ? 0.68 : 1.1,
        4.5,
        dt,
      )
    }

    if (rimLightRef.current) {
      rimLightRef.current.intensity = THREE.MathUtils.damp(
        rimLightRef.current.intensity,
        dark ? 1.85 : 0.65,
        4.5,
        dt,
      )
    }
  })

  return (
    <>
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 4, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={2.6}
            color="#FFF7EE"
            scale={[8, 5, 1]}
            position={[0, 5, 3]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#F0C5A2"
            scale={[2.4, 8, 1]}
            position={[5.5, 1, -1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.0}
            color="#FFF3E6"
            scale={[3.2, 7, 1]}
            position={[-5.5, 0.5, 2]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={1.1}
            color="#DFC4AC"
            scale={6}
            position={[0, -4.5, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        </group>
      </Environment>

      <ambientLight ref={ambientRef} intensity={0.64} color="#FFF6EC" />

      <directionalLight
        ref={keyLightRef}
        position={[4.2, 5.5, 6.2]}
        intensity={2.05}
        color="#FFF5E8"
      />

      <directionalLight
        ref={fillLightRef}
        position={[-4.5, 2.2, 3.5]}
        intensity={1.1}
        color="#F3DFCA"
      />

      {/* Warm Copper Rim Backlight that glows softly in Dark Espresso Mode */}
      <directionalLight
        ref={rimLightRef}
        position={[-3.5, 3.8, -4.5]}
        intensity={0.65}
        color="#D4865C"
      />
    </>
  )
}
