import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createCremaTexture, createSteamTexture } from './textures'

interface V60PourOverStationProps {
  prefersReducedMotion: boolean
}

const STEAM_COUNT = 5

function createV60ConeGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.7, 0.0),
    new THREE.Vector2(0.72, 0.05),
    new THREE.Vector2(0.35, 0.085),
    new THREE.Vector2(0.8, 0.98),
    new THREE.Vector2(0.84, 1.04),
    new THREE.Vector2(0.78, 1.05),
    new THREE.Vector2(0.72, 0.96),
    new THREE.Vector2(0.26, 0.095),
    new THREE.Vector2(0.11, 0.05),
  ]
  return new THREE.LatheGeometry(pts, 48)
}

function createV60HandleGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.7, 0.88, 0),
    new THREE.Vector3(1.02, 0.82, 0),
    new THREE.Vector3(1.06, 0.46, 0),
    new THREE.Vector3(0.88, 0.2, 0),
    new THREE.Vector3(0.46, 0.14, 0),
  ])
  return new THREE.TubeGeometry(curve, 24, 0.044, 12, false)
}

function createGlassCarafeGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.78, 0.0),
    new THREE.Vector2(0.85, 0.14),
    new THREE.Vector2(0.79, 0.58),
    new THREE.Vector2(0.64, 1.12),
    new THREE.Vector2(0.7, 1.26),
    new THREE.Vector2(0.65, 1.26),
    new THREE.Vector2(0.59, 1.1),
    new THREE.Vector2(0.73, 0.58),
    new THREE.Vector2(0.78, 0.16),
    new THREE.Vector2(0.72, 0.05),
    new THREE.Vector2(0.0, 0.05),
  ]
  return new THREE.LatheGeometry(pts, 44)
}

function createCarafeHandleGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.64, 1.06, 0),
    new THREE.Vector3(0.98, 1.0, 0),
    new THREE.Vector3(1.08, 0.62, 0),
    new THREE.Vector3(0.96, 0.26, 0),
    new THREE.Vector3(0.76, 0.22, 0),
  ])
  return new THREE.TubeGeometry(curve, 24, 0.038, 12, false)
}

/**
 * Complete brushed-steel gooseneck kettle body + pouring spout entering cleanly
 * from the right side (eliminating the cut-off floating pipe!).
 */
function createGooseneckKettleBodyGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.64, 0.0),
    new THREE.Vector2(0.7, 0.14),
    new THREE.Vector2(0.66, 0.68),
    new THREE.Vector2(0.54, 1.12),
    new THREE.Vector2(0.52, 1.18),
    new THREE.Vector2(0.0, 1.22),
  ]
  return new THREE.LatheGeometry(pts, 36)
}

function createGooseneckSpoutGeometry(): THREE.TubeGeometry {
  // Starts seamlessly inside kettle lower belly (x = 2.55) and curves cleanly to pouring tip (x = 0.64)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.68, 1.02, -0.06),
    new THREE.Vector3(1.98, 0.96, -0.03),
    new THREE.Vector3(1.42, 1.44, 0.0),
    new THREE.Vector3(0.95, 1.58, 0.02),
    new THREE.Vector3(0.64, 1.44, 0.02),
  ])
  return new THREE.TubeGeometry(curve, 36, 0.052, 14, false)
}

function createWaterPourArcGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.64, 1.43, 0.02),
    new THREE.Vector3(0.4, 1.24, 0.02),
    new THREE.Vector3(0.24, 0.92, 0.02),
    new THREE.Vector3(0.16, 0.66, 0.02),
  ])
  return new THREE.TubeGeometry(curve, 24, 0.02, 10, false)
}

/**
 * Station 2 (Centered at Y = -4.68):
 * Compact, fully framed Terracotta V60 Cone Dripper + Clear Glass Carafe +
 * Complete Brushed-Steel Gooseneck Kettle pouring from the right.
 */
export function V60PourOverStation({
  prefersReducedMotion,
}: V60PourOverStationProps) {
  const bloomBedRef = useRef<THREE.Mesh>(null)
  const steamRefs = useRef<(THREE.Sprite | null)[]>([])

  const v60Geo = useMemo(() => createV60ConeGeometry(), [])
  const v60HandleGeo = useMemo(() => createV60HandleGeometry(), [])
  const carafeGeo = useMemo(() => createGlassCarafeGeometry(), [])
  const carafeHandleGeo = useMemo(() => createCarafeHandleGeometry(), [])
  const kettleBodyGeo = useMemo(() => createGooseneckKettleBodyGeometry(), [])
  const spoutGeo = useMemo(() => createGooseneckSpoutGeometry(), [])
  const waterArcGeo = useMemo(() => createWaterPourArcGeometry(), [])
  const cremaTex = useMemo(() => createCremaTexture(), [])
  const steamTex = useMemo(() => createSteamTexture(), [])

  const steamSeeds = useMemo(
    () =>
      Array.from({ length: STEAM_COUNT }, (_, i) => ({
        phase: i / STEAM_COUNT,
        speed: 0.28 + (i % 3) * 0.06,
        ox: Math.sin(i * 2.2) * 0.14,
        oz: Math.cos(i * 1.9) * 0.12,
      })),
    [],
  )

  useEffect(() => {
    return () => {
      v60Geo.dispose()
      v60HandleGeo.dispose()
      carafeGeo.dispose()
      carafeHandleGeo.dispose()
      kettleBodyGeo.dispose()
      spoutGeo.dispose()
      waterArcGeo.dispose()
      cremaTex.dispose()
      steamTex.dispose()
    }
  }, [
    v60Geo,
    v60HandleGeo,
    carafeGeo,
    carafeHandleGeo,
    kettleBodyGeo,
    spoutGeo,
    waterArcGeo,
    cremaTex,
    steamTex,
  ])

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    const motion = prefersReducedMotion ? 0.15 : 1

    if (bloomBedRef.current) {
      const pulse = 1 + Math.sin(t * 2.4 * motion) * 0.022
      bloomBedRef.current.scale.set(pulse, 1, pulse)
    }

    steamSeeds.forEach((s, i) => {
      const sprite = steamRefs.current[i]
      if (!sprite) return
      const cycle = (((t * s.speed * motion + s.phase) % 1) + 1) % 1
      const env = Math.sin(cycle * Math.PI)
      sprite.position.set(
        s.ox + Math.sin(t * 0.8 + i) * 0.07 * cycle,
        1.08 + cycle * 0.72,
        s.oz,
      )
      const sc = 0.22 + cycle * 0.34
      sprite.scale.set(sc, sc * 1.3, 1)
      ;(sprite.material as THREE.SpriteMaterial).opacity = env * 0.2
    })
  })

  return (
    <group
      position={[-0.08, -4.68, 0]}
      rotation={[0.06, -0.1, 0]}
      scale={0.92}
      name="station-2-v60-pourover"
    >
      {/* Terracotta Ceramic V60 Cone Dripper */}
      <group position={[0, 0.08, 0]}>
        <mesh geometry={v60Geo}>
          <meshStandardMaterial
            color="#BA6B48"
            roughness={0.44}
            metalness={0.07}
          />
        </mesh>
        <mesh geometry={v60HandleGeo}>
          <meshStandardMaterial
            color="#BA6B48"
            roughness={0.44}
            metalness={0.07}
          />
        </mesh>

        {/* Subtle Ceramic Exterior Collar Ring */}
        <mesh position={[0, 1.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.81, 0.018, 12, 48]} />
          <meshStandardMaterial
            color="#C97B57"
            roughness={0.38}
            metalness={0.06}
          />
        </mesh>

        {/* Blooming Golden Coffee Bed inside V60 */}
        <mesh
          ref={bloomBedRef}
          position={[0, 0.78, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[0.63, 36]} />
          <meshStandardMaterial
            map={cremaTex}
            roughness={0.38}
            metalness={0.04}
          />
        </mesh>

        {/* Complete Gooseneck Pour-Over Kettle (Body + Lid Knob + Spout) */}
        <group>
          <mesh geometry={spoutGeo}>
            <meshStandardMaterial
              color="#CFC5BA"
              roughness={0.22}
              metalness={0.86}
            />
          </mesh>

          {/* Tilted brushed-steel kettle body seamlessly attached to spout base */}
          <group position={[3.15, 0.88, -0.08]} rotation={[0, 0, 0.42]}>
            <mesh geometry={kettleBodyGeo}>
              <meshStandardMaterial
                color="#C7BDB2"
                roughness={0.24}
                metalness={0.84}
              />
            </mesh>
            {/* Dark walnut lid knob */}
            <mesh position={[0, 1.28, 0]}>
              <sphereGeometry args={[0.1, 16, 16]} />
              <meshStandardMaterial color="#3A2215" roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* Glistening hot water pouring arc */}
        <mesh geometry={waterArcGeo}>
          <meshPhysicalMaterial
            color="#FFFBF5"
            transparent
            opacity={0.8}
            roughness={0.05}
            clearcoat={1}
          />
        </mesh>

        {steamSeeds.map((_, idx) => (
          <sprite
            key={idx}
            ref={(el) => {
              steamRefs.current[idx] = el
            }}
            position={[0, 1.15, 0]}
          >
            <spriteMaterial
              map={steamTex}
              transparent
              depthWrite={false}
              opacity={0.18}
            />
          </sprite>
        ))}
      </group>

      {/* Clear Glass Coffee Server Carafe beneath V60 — 100% framed in viewport */}
      <group position={[0, -1.18, 0]}>
        <mesh geometry={carafeGeo}>
          <meshPhysicalMaterial
            color="#FFFFFF"
            transparent
            opacity={0.34}
            roughness={0.06}
            metalness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.05}
            depthWrite={false}
          />
        </mesh>

        <mesh geometry={carafeHandleGeo}>
          <meshPhysicalMaterial
            color="#FFFFFF"
            transparent
            opacity={0.42}
            roughness={0.08}
            clearcoat={1}
            depthWrite={false}
          />
        </mesh>

        {/* Rich brewed coffee pooled inside carafe */}
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.72, 0.76, 0.46, 36]} />
          <meshPhysicalMaterial
            color="#3B1A0A"
            roughness={0.14}
            metalness={0.06}
            clearcoat={0.85}
          />
        </mesh>

        {/* Glossy drip stream falling from V60 tip into brewed coffee */}
        <mesh position={[0, 0.88, 0]}>
          <cylinderGeometry args={[0.032, 0.02, 0.84, 16]} />
          <meshPhysicalMaterial
            color="#7B3915"
            roughness={0.14}
            clearcoat={0.9}
          />
        </mesh>
      </group>
    </group>
  )
}
