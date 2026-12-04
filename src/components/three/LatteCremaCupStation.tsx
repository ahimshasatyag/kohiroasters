import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createLatteArtTexture, createSteamTexture } from './textures'

interface LatteCremaCupStationProps {
  isMobile: boolean
  prefersReducedMotion: boolean
  cremaAnchorRef: React.RefObject<THREE.Object3D | null>
  microfoamAnchorRef: React.RefObject<THREE.Object3D | null>
  oilsAnchorRef: React.RefObject<THREE.Object3D | null>
}

const DROPLET_COUNT = 14

function createLatteMugGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.08),
    new THREE.Vector2(0.56, 0.08),
    new THREE.Vector2(0.8, 0.22),
    new THREE.Vector2(0.98, 0.56),
    new THREE.Vector2(1.04, 0.94),
    new THREE.Vector2(1.08, 1.02),
    new THREE.Vector2(1.14, 1.01),
    new THREE.Vector2(1.15, 0.9),
    new THREE.Vector2(1.08, 0.5),
    new THREE.Vector2(0.88, 0.16),
    new THREE.Vector2(0.64, 0.02),
    new THREE.Vector2(0.62, 0.0),
    new THREE.Vector2(0.0, 0.0),
  ]
  return new THREE.LatheGeometry(pts, 48)
}

function createMugHandleGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.04, 0.86, 0),
    new THREE.Vector3(1.42, 0.84, 0),
    new THREE.Vector3(1.48, 0.5),
    new THREE.Vector3(1.3, 0.24, 0),
    new THREE.Vector3(0.86, 0.22, 0),
  ])
  return new THREE.TubeGeometry(curve, 28, 0.084, 14, false)
}

function createTiltedCarafeGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.56, 0.0),
    new THREE.Vector2(0.62, 0.14),
    new THREE.Vector2(0.56, 0.54),
    new THREE.Vector2(0.42, 0.98),
    new THREE.Vector2(0.47, 1.12),
    new THREE.Vector2(0.43, 1.12),
    new THREE.Vector2(0.38, 0.96),
    new THREE.Vector2(0.52, 0.54),
    new THREE.Vector2(0.57, 0.16),
    new THREE.Vector2(0.52, 0.05),
    new THREE.Vector2(0.0, 0.05),
  ]
  return new THREE.LatheGeometry(pts, 36)
}

function createTiltedCarafeHandleGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.42, 0.9, 0),
    new THREE.Vector3(-0.74, 0.86, 0),
    new THREE.Vector3(-0.82, 0.52, 0),
    new THREE.Vector3(-0.72, 0.24, 0),
    new THREE.Vector3(-0.56, 0.2, 0),
  ])
  return new THREE.TubeGeometry(curve, 20, 0.036, 10, false)
}

function createVariableRadiusStreamGeometry(
  curve: THREE.CatmullRomCurve3,
  radiusFn: (u: number) => number,
  flatness = 1.0,
  tubularSegments = 64,
  radialSegments = 16,
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false)
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  const p = new THREE.Vector3()
  const normal = new THREE.Vector3()
  const binormal = new THREE.Vector3()
  const vertex = new THREE.Vector3()

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments
    curve.getPointAt(u, p)
    const r = radiusFn(u)
    const N = frames.normals[i]
    const B = frames.binormals[i]

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2
      const sin = Math.sin(v)
      const cos = -Math.cos(v)

      normal.copy(N).multiplyScalar(cos * r)
      binormal.copy(B).multiplyScalar(sin * r * flatness)
      vertex.copy(p).add(normal).add(binormal)

      positions.push(vertex.x, vertex.y, vertex.z)
      uvs.push(u, j / radialSegments)
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j
      const b = (i + 1) * (radialSegments + 1) + j
      const c = (i + 1) * (radialSegments + 1) + (j + 1)
      const d = i * (radialSegments + 1) + (j + 1)
      indices.push(a, b, d)
      indices.push(b, c, d)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/**
 * Station 3 (Centered at Y = -9.64, exact 2.0 screens below Hero):
 * Tilted pouring glass carafe (with exact spout-to-stream math) pouring an
 * organic tapered espresso & silky crema/milk ribbon directly into the center
 * of the artisan stoneware Rosetta Latte Art cup.
 */
export function LatteCremaCupStation({
  isMobile,
  prefersReducedMotion,
  cremaAnchorRef,
  microfoamAnchorRef,
  oilsAnchorRef,
}: LatteCremaCupStationProps) {
  const stationRef = useRef<THREE.Group>(null)
  const splashRef = useRef<THREE.Group>(null)
  const dropletsRef = useRef<THREE.InstancedMesh>(null)
  const steamRefs = useRef<(THREE.Sprite | null)[]>([])

  const mugGeo = useMemo(() => createLatteMugGeometry(), [])
  const handleGeo = useMemo(() => createMugHandleGeometry(), [])
  const tiltedCarafeGeo = useMemo(() => createTiltedCarafeGeometry(), [])
  const tiltedCarafeHandleGeo = useMemo(
    () => createTiltedCarafeHandleGeometry(),
    [],
  )
  const dropletGeo = useMemo(() => new THREE.SphereGeometry(0.028, 10, 8), [])
  const latteArtTex = useMemo(() => createLatteArtTexture(), [])
  const steamTex = useMemo(() => createSteamTexture(), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  // All 3 ribbons emerge directly from the exact tilted carafe lip at (-0.46, 2.58, 0.0)
  // and taper gracefully into the Rosetta Latte Art cup center at (0, 0.42, 0).
  const mainEspressoPourGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, 2.58, 0.0),
      new THREE.Vector3(-0.12, 2.18, 0.12),
      new THREE.Vector3(0.14, 1.62, 0.07),
      new THREE.Vector3(-0.11, 1.08, -0.08),
      new THREE.Vector3(0.04, 0.68, 0.05),
      new THREE.Vector3(0.0, 0.42, 0.0),
    ])
    return createVariableRadiusStreamGeometry(
      curve,
      (u) => 0.105 * (1 - 0.56 * Math.pow(u, 0.72)) + Math.sin(u * Math.PI) * 0.015,
      0.64,
      68,
      18,
    )
  }, [])

  const cremaRibbonGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, 2.58, 0.02),
      new THREE.Vector3(-0.04, 2.12, -0.1),
      new THREE.Vector3(-0.18, 1.56, 0.14),
      new THREE.Vector3(0.14, 1.06, 0.06),
      new THREE.Vector3(-0.05, 0.66, -0.04),
      new THREE.Vector3(0.0, 0.42, 0.0),
    ])
    return createVariableRadiusStreamGeometry(
      curve,
      (u) => Math.sin(u * Math.PI) * 0.042 + 0.012 * (1 - u * 0.4),
      0.44,
      68,
      14,
    )
  }, [])

  // Silky microfoam thread emerging seamlessly from the core pour stream (zero floating end!)
  const milkSilkGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.1, 2.12, 0.08),
      new THREE.Vector3(0.18, 1.72, -0.06),
      new THREE.Vector3(-0.16, 1.24, 0.12),
      new THREE.Vector3(0.12, 0.84, -0.08),
      new THREE.Vector3(-0.02, 0.58, 0.04),
      new THREE.Vector3(0.0, 0.42, 0.0),
    ])
    return createVariableRadiusStreamGeometry(
      curve,
      (u) => Math.pow(Math.sin(u * Math.PI), 0.85) * 0.036,
      0.48,
      64,
      14,
    )
  }, [])

  const dropletSeeds = useMemo(
    () =>
      Array.from({ length: DROPLET_COUNT }, (_, i) => ({
        angle: (i / DROPLET_COUNT) * Math.PI * 2 + (i % 3) * 0.4,
        radius: 0.12 + (i % 5) * 0.065,
        yBase: 0.62 + (i / DROPLET_COUNT) * 1.45,
        speed: 0.5 + (i % 4) * 0.16,
        scale: 0.52 + (i % 4) * 0.25,
      })),
    [],
  )

  const steamSeeds = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => ({
        phase: i / 5,
        speed: 0.25 + (i % 3) * 0.06,
        ox: Math.sin(i * 2.5) * 0.24,
        oz: Math.cos(i * 1.8) * 0.2,
      })),
    [],
  )

  useEffect(() => {
    const mesh = dropletsRef.current
    if (!mesh) return
    const espresso = new THREE.Color('#4B220F')
    const caramel = new THREE.Color('#C67E47')
    const cream = new THREE.Color('#F5EAE0')
    for (let i = 0; i < DROPLET_COUNT; i++) {
      mesh.setColorAt(i, i % 3 === 0 ? espresso : i % 3 === 1 ? caramel : cream)
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [])

  useEffect(() => {
    return () => {
      mugGeo.dispose()
      handleGeo.dispose()
      tiltedCarafeGeo.dispose()
      tiltedCarafeHandleGeo.dispose()
      dropletGeo.dispose()
      mainEspressoPourGeo.dispose()
      cremaRibbonGeo.dispose()
      milkSilkGeo.dispose()
      latteArtTex.dispose()
      steamTex.dispose()
    }
  }, [
    mugGeo,
    handleGeo,
    tiltedCarafeGeo,
    tiltedCarafeHandleGeo,
    dropletGeo,
    mainEspressoPourGeo,
    cremaRibbonGeo,
    milkSilkGeo,
    latteArtTex,
    steamTex,
  ])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.getElapsedTime()
    const motion = prefersReducedMotion ? 0.12 : 1

    if (stationRef.current) {
      const targetX = isMobile ? 0 : -1.1
      stationRef.current.position.x = THREE.MathUtils.damp(
        stationRef.current.position.x,
        targetX,
        6,
        dt,
      )
      stationRef.current.position.y =
        -9.95 + Math.sin(t * 1.1 * motion) * 0.025
    }

    if (splashRef.current) {
      splashRef.current.rotation.y = Math.sin(t * 0.65 * motion) * 0.08
    }

    const dropMesh = dropletsRef.current
    if (dropMesh) {
      for (let i = 0; i < DROPLET_COUNT; i++) {
        const d = dropletSeeds[i]
        const a = d.angle + t * 0.42 * motion
        const bob = Math.sin(t * d.speed * 2.0 * motion + i) * 0.06
        dummy.position.set(
          Math.cos(a) * d.radius,
          d.yBase + bob,
          Math.sin(a) * d.radius,
        )
        dummy.scale.set(d.scale * 0.85, d.scale * 1.25, d.scale * 0.85)
        dummy.updateMatrix()
        dropMesh.setMatrixAt(i, dummy.matrix)
      }
      dropMesh.instanceMatrix.needsUpdate = true
    }

    steamSeeds.forEach((s, i) => {
      const sprite = steamRefs.current[i]
      if (!sprite) return
      const cycle = (((t * s.speed * motion + s.phase) % 1) + 1) % 1
      const env = Math.sin(cycle * Math.PI)
      sprite.position.set(
        s.ox + Math.sin(t * 0.7 + i) * 0.08 * cycle,
        0.88 + cycle * 0.8,
        s.oz,
      )
      const sc = 0.28 + cycle * 0.4
      sprite.scale.set(sc, sc * 1.3, 1)
      ;(sprite.material as THREE.SpriteMaterial).opacity = env * 0.18
    })
  })

  return (
    <group
      ref={stationRef}
      position={[isMobile ? 0 : -1.1, -9.95, 0.2]}
      scale={0.94}
      name="station-3-latte-crema"
    >
      {/* Complete Tilted Pouring Glass Carafe with exact lip at (-0.46, 2.58) */}
      <group position={[-1.68, 2.56, 0.0]} rotation={[0.04, 0.08, -1.16]}>
        <mesh geometry={tiltedCarafeGeo}>
          <meshPhysicalMaterial
            color="#FFFFFF"
            transparent
            opacity={0.34}
            roughness={0.06}
            metalness={0.05}
            clearcoat={1}
            depthWrite={false}
          />
        </mesh>
        <mesh geometry={tiltedCarafeHandleGeo}>
          <meshPhysicalMaterial
            color="#FFFFFF"
            transparent
            opacity={0.42}
            roughness={0.08}
            clearcoat={1}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.38, 0.52, 0.66, 32]} />
          <meshPhysicalMaterial
            color="#3B1A0A"
            roughness={0.14}
            clearcoat={0.85}
          />
        </mesh>
      </group>

      {/* Organic Tapered Espresso + Golden Crema + Milk Silk Pour Ribbons */}
      <group ref={splashRef}>
        <mesh geometry={mainEspressoPourGeo}>
          <meshPhysicalMaterial
            color="#461F0E"
            roughness={0.12}
            metalness={0.06}
            clearcoat={0.95}
            clearcoatRoughness={0.08}
          />
        </mesh>

        <mesh geometry={cremaRibbonGeo}>
          <meshPhysicalMaterial
            color="#C47942"
            roughness={0.18}
            metalness={0.04}
            clearcoat={0.85}
            clearcoatRoughness={0.12}
          />
        </mesh>

        <mesh geometry={milkSilkGeo}>
          <meshPhysicalMaterial
            color="#F8F1E7"
            roughness={0.2}
            metalness={0.02}
            clearcoat={0.75}
            clearcoatRoughness={0.15}
          />
        </mesh>

        <instancedMesh
          ref={dropletsRef}
          args={[dropletGeo, undefined, DROPLET_COUNT]}
          frustumCulled={false}
        >
          <meshStandardMaterial color="#FFFFFF" roughness={0.18} metalness={0.08} />
        </instancedMesh>

        <object3D ref={oilsAnchorRef} position={[0.24, 1.52, 0.1]} />
      </group>

      {/* Artisan Stoneware Latte Cup cleanly centered inside Section 3 viewport */}
      <group rotation={[0.48, -0.3, 0.03]} position={[0, -0.45, 0]}>
        <mesh geometry={mugGeo}>
          <meshStandardMaterial
            color="#DFD4C6"
            roughness={0.34}
            metalness={0.04}
          />
        </mesh>

        <mesh geometry={handleGeo}>
          <meshStandardMaterial
            color="#DFD4C6"
            roughness={0.34}
            metalness={0.04}
          />
        </mesh>

        <mesh position={[0, 1.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.11, 0.024, 12, 48]} />
          <meshStandardMaterial
            color="#9C6A4A"
            roughness={0.38}
            metalness={0.08}
          />
        </mesh>

        {/* High-res Procedural Rosetta Latte Art + Golden Crema Surface */}
        <mesh
          ref={cremaAnchorRef as React.RefObject<THREE.Mesh>}
          position={[0, 0.92, 0]}
          rotation={[-Math.PI / 2, 0, 0.14]}
        >
          <circleGeometry args={[1.03, 48]} />
          <meshPhysicalMaterial
            map={latteArtTex}
            roughness={0.28}
            metalness={0.03}
            clearcoat={0.52}
            clearcoatRoughness={0.22}
          />
        </mesh>

        <object3D ref={microfoamAnchorRef} position={[-0.56, 0.96, 0.36]} />

        {steamSeeds.map((_, idx) => (
          <sprite
            key={idx}
            ref={(el) => {
              steamRefs.current[idx] = el
            }}
            position={[0, 1.08, 0]}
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
    </group>
  )
}
