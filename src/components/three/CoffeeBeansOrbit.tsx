import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface CoffeeBeansOrbitProps {
  oilsAnchorRef: React.RefObject<THREE.Object3D | null>
  prefersReducedMotion: boolean
}

const BEAN_COUNT = 16

function createCoffeeBeanGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.088, 14, 10)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    v.x *= 0.84
    v.y *= 1.28
    v.z *= 0.62

    if (v.z > 0) {
      v.z *= 0.56
      const sCurveOffset = Math.sin(v.y * 15) * 0.008
      const distToCrease = Math.abs(v.x - sCurveOffset)
      const cleftDepth = Math.exp(-Math.pow(distToCrease / 0.015, 2)) * 0.03
      const endTaper = Math.max(0, 1 - Math.pow(v.y / 0.115, 4))
      v.z -= cleftDepth * endTaper
    }

    pos.setXYZ(i, v.x, v.y, v.z)
  }

  geo.computeVertexNormals()
  return geo
}

interface BeanSeed {
  angle: number
  radius: number
  yOffset: number
  zBias: number
  scale: number
  orbitSpeed: number
  tumbleSpeedX: number
  tumbleSpeedY: number
  phase: number
}

/**
 * Subtle floating roasted coffee bean halo orbiting the KŌHĪ pouch in Station 4.
 * Uses a single InstancedMesh draw call for locked 60 FPS performance.
 */
export function CoffeeBeansOrbit({
  oilsAnchorRef,
  prefersReducedMotion,
}: CoffeeBeansOrbitProps) {
  const instancedRef = useRef<THREE.InstancedMesh>(null)
  const beanGeo = useMemo(() => createCoffeeBeanGeometry(), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const seeds = useMemo<BeanSeed[]>(() => {
    return Array.from({ length: BEAN_COUNT }, (_, i) => {
      const golden = i * 2.399963
      const ring = i % 2
      return {
        angle: golden,
        radius: 1.08 + ring * 0.28 + ((i * 37) % 10) * 0.02,
        yOffset: (i / (BEAN_COUNT - 1) - 0.5) * 1.9,
        zBias: Math.sin(i * 1.9) * 0.28,
        scale: 0.72 + ((i * 29) % 10) * 0.04,
        orbitSpeed: (0.12 + (i % 4) * 0.03) * (i % 2 === 0 ? 1 : -1),
        tumbleSpeedX: 0.26 + (i % 5) * 0.07,
        tumbleSpeedY: 0.2 + (i % 3) * 0.08,
        phase: i * 0.71,
      }
    })
  }, [])

  useEffect(() => {
    const mesh = instancedRef.current
    if (!mesh) return
    const dark = new THREE.Color('#2B170E')
    const medium = new THREE.Color('#472716')
    const warm = new THREE.Color('#5E361E')
    for (let i = 0; i < BEAN_COUNT; i++) {
      mesh.setColorAt(i, i % 3 === 0 ? dark : i % 3 === 1 ? medium : warm)
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [])

  useEffect(() => {
    return () => {
      beanGeo.dispose()
    }
  }, [beanGeo])

  useFrame((state) => {
    const mesh = instancedRef.current
    if (!mesh) return

    const t = state.clock.getElapsedTime()
    const motion = prefersReducedMotion ? 0.12 : 1

    for (let i = 0; i < BEAN_COUNT; i++) {
      const seed = seeds[i]
      const currentAngle = seed.angle + t * seed.orbitSpeed * motion

      const x = Math.cos(currentAngle) * seed.radius
      const y =
        seed.yOffset + Math.sin(t * 0.8 * motion + seed.phase) * 0.06
      const z = Math.sin(currentAngle) * seed.radius * 0.6 + seed.zBias

      dummy.position.set(x, y, z)
      dummy.rotation.set(
        seed.phase + t * seed.tumbleSpeedX * motion,
        seed.angle + t * seed.tumbleSpeedY * motion,
        Math.sin(t * 0.4 * motion + seed.phase) * 0.5,
      )
      dummy.scale.setScalar(seed.scale)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }

    mesh.instanceMatrix.needsUpdate = true
    void oilsAnchorRef
  })

  return (
    <instancedMesh
      ref={instancedRef}
      args={[beanGeo, undefined, BEAN_COUNT]}
      frustumCulled={false}
      name="coffee-beans-orbit"
    >
      <meshStandardMaterial color="#FFFFFF" roughness={0.32} metalness={0.12} />
    </instancedMesh>
  )
}
