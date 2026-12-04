import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sceneStore } from '../../store/sceneStore'
import { smoothstep } from '../../utils/format'
import { createBeanSkinTexture, createCremaTexture } from './textures'

interface SplittingBeanPortafilterProps {
  prefersReducedMotion: boolean
}

const FALLING_BEAN_COUNT = 34

/**
 * Sculpts one clean, seamless half of a giant roasted coffee bean.
 */
function createGiantBeanHalfGeometry(side: -1 | 1): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.86, 36, 28)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)

    if (side === -1 && v.x > 0.06) {
      v.x = 0.06 + (v.x - 0.06) * 0.14
    } else if (side === 1 && v.x < -0.06) {
      v.x = -0.06 + (v.x + 0.06) * 0.14
    }

    v.x *= 0.68
    v.y *= 1.24
    v.z *= 0.72

    const seamWave = Math.sin(v.y * 2.3) * 0.038
    v.x += seamWave * (1 - Math.min(1, Math.abs(v.x)))

    pos.setXYZ(i, v.x, v.y, v.z)
  }

  geo.computeVertexNormals()
  return geo
}

function createSmallBeanGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.075, 12, 10)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    v.x *= 0.78
    v.y *= 1.24
    v.z *= 0.62
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  geo.computeVertexNormals()
  return geo
}

function createGlassChamberGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.15, -0.68),
    new THREE.Vector2(0.22, -0.52),
    new THREE.Vector2(0.5, -0.18),
    new THREE.Vector2(0.68, 0.14),
    new THREE.Vector2(0.76, 0.48),
    new THREE.Vector2(0.78, 0.66),
    new THREE.Vector2(0.74, 0.66),
    new THREE.Vector2(0.71, 0.46),
    new THREE.Vector2(0.63, 0.14),
    new THREE.Vector2(0.45, -0.18),
    new THREE.Vector2(0.18, -0.52),
    new THREE.Vector2(0.13, -0.68),
  ]
  return new THREE.LatheGeometry(pts, 40)
}

/**
 * Continuous tapered espresso extraction stream bridging seamlessly from
 * portafilter spout (y = -1.58) straight into Station 2 V60 coffee bed (y = -4.18).
 */
function createSeamlessEspressoStreamGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.15, 0.0),
    new THREE.Vector2(0.115, -0.35),
    new THREE.Vector2(0.075, -0.95),
    new THREE.Vector2(0.062, -1.75),
    new THREE.Vector2(0.056, -2.35),
    new THREE.Vector2(0.07, -2.72),
  ]
  return new THREE.LatheGeometry(pts, 28)
}

export function SplittingBeanPortafilter({
  prefersReducedMotion,
}: SplittingBeanPortafilterProps) {
  const leftHalfRef = useRef<THREE.Group>(null)
  const rightHalfRef = useRef<THREE.Group>(null)
  const fallingBeansRef = useRef<THREE.InstancedMesh>(null)
  const streamRef = useRef<THREE.Mesh>(null)

  const leftHalfGeo = useMemo(() => createGiantBeanHalfGeometry(-1), [])
  const rightHalfGeo = useMemo(() => createGiantBeanHalfGeometry(1), [])
  const smallBeanGeo = useMemo(() => createSmallBeanGeometry(), [])
  const glassChamberGeo = useMemo(() => createGlassChamberGeometry(), [])
  const streamGeo = useMemo(() => createSeamlessEspressoStreamGeometry(), [])
  const beanSkinTex = useMemo(() => createBeanSkinTexture(), [])
  const cremaTex = useMemo(() => createCremaTexture(), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const seeds = useMemo(
    () =>
      Array.from({ length: FALLING_BEAN_COUNT }, (_, i) => ({
        phase: i / FALLING_BEAN_COUNT,
        speed: 0.38 + (i % 5) * 0.065,
        spreadX: Math.sin(i * 3.7) * 0.3,
        spreadZ: Math.cos(i * 2.9) * 0.24,
        scale: 0.55 + (i % 4) * 0.2,
        spinX: 2.0 + (i % 4) * 0.75,
        spinY: 1.5 + (i % 3) * 0.85,
      })),
    [],
  )

  useEffect(() => {
    const mesh = fallingBeansRef.current
    if (!mesh) return
    const c1 = new THREE.Color('#2A150B')
    const c2 = new THREE.Color('#472716')
    const c3 = new THREE.Color('#613820')
    for (let i = 0; i < FALLING_BEAN_COUNT; i++) {
      mesh.setColorAt(i, i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3)
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [])

  useEffect(() => {
    return () => {
      leftHalfGeo.dispose()
      rightHalfGeo.dispose()
      smallBeanGeo.dispose()
      glassChamberGeo.dispose()
      streamGeo.dispose()
      beanSkinTex.dispose()
      cremaTex.dispose()
    }
  }, [
    leftHalfGeo,
    rightHalfGeo,
    smallBeanGeo,
    glassChamberGeo,
    streamGeo,
    beanSkinTex,
    cremaTex,
  ])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const screens = sceneStore.scrollScreens
    const t = state.clock.getElapsedTime()
    const motion = prefersReducedMotion ? 0.15 : 1

    const scrollOpen = smoothstep(0.0, 0.55, screens)
    const openAmt = 0.36 + scrollOpen * 0.62
    const gentleFloat = Math.sin(t * 1.4) * (prefersReducedMotion ? 0.01 : 0.04)

    if (leftHalfRef.current && rightHalfRef.current) {
      const targetX = 0.3 + openAmt * 0.52
      const targetRotZ = 0.15 + openAmt * 0.34
      const targetRotY = -0.18 - openAmt * 0.22

      leftHalfRef.current.position.x = THREE.MathUtils.damp(
        leftHalfRef.current.position.x,
        -targetX,
        7,
        dt,
      )
      leftHalfRef.current.position.y = THREE.MathUtils.damp(
        leftHalfRef.current.position.y,
        0.92 + gentleFloat,
        7,
        dt,
      )
      leftHalfRef.current.rotation.z = THREE.MathUtils.damp(
        leftHalfRef.current.rotation.z,
        targetRotZ,
        7,
        dt,
      )
      leftHalfRef.current.rotation.y = THREE.MathUtils.damp(
        leftHalfRef.current.rotation.y,
        targetRotY,
        7,
        dt,
      )

      rightHalfRef.current.position.x = THREE.MathUtils.damp(
        rightHalfRef.current.position.x,
        targetX,
        7,
        dt,
      )
      rightHalfRef.current.position.y = THREE.MathUtils.damp(
        rightHalfRef.current.position.y,
        0.92 - gentleFloat * 0.6,
        7,
        dt,
      )
      rightHalfRef.current.rotation.z = THREE.MathUtils.damp(
        rightHalfRef.current.rotation.z,
        -targetRotZ,
        7,
        dt,
      )
      rightHalfRef.current.rotation.y = THREE.MathUtils.damp(
        rightHalfRef.current.rotation.y,
        -targetRotY,
        7,
        dt,
      )
    }

    const mesh = fallingBeansRef.current
    if (mesh) {
      for (let i = 0; i < FALLING_BEAN_COUNT; i++) {
        const s = seeds[i]
        const cycle = (((t * s.speed * motion + s.phase) % 1) + 1) % 1
        const fall = Math.pow(cycle, 1.45)
        const y = THREE.MathUtils.lerp(0.7, -1.02, fall)
        const funnelNarrow = 1 - fall * 0.4
        const x = s.spreadX * funnelNarrow * (0.62 + openAmt * 0.55)
        const z = s.spreadZ * funnelNarrow

        const fadeScale =
          Math.sin(Math.min(1, cycle * 3.5) * (Math.PI / 2)) *
          (1 - smoothstep(0.84, 1.0, cycle))

        dummy.position.set(x, y, z)
        dummy.rotation.set(t * s.spinX * motion + i, t * s.spinY * motion + i, i * 0.4)
        dummy.scale.setScalar(Math.max(0.0001, s.scale * fadeScale))
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    }

    if (streamRef.current) {
      const pulse = 1 + Math.sin(t * 5.0 * motion) * 0.04
      streamRef.current.scale.set(pulse, 1, pulse)
    }
  })

  return (
    <group position={[0, 0, 0]} name="station-1-bean-portafilter">
      {/* Giant Split Coffee Bean — Left Half */}
      <group ref={leftHalfRef} position={[-0.52, 0.92, 0.08]} rotation={[0.14, -0.26, 0.3]}>
        <mesh geometry={leftHalfGeo}>
          <meshStandardMaterial
            map={beanSkinTex}
            color="#9B6A4D"
            roughness={0.34}
            metalness={0.08}
          />
        </mesh>
      </group>

      {/* Giant Split Coffee Bean — Right Half */}
      <group ref={rightHalfRef} position={[0.52, 0.92, 0.08]} rotation={[0.14, 0.26, -0.3]}>
        <mesh geometry={rightHalfGeo}>
          <meshStandardMaterial
            map={beanSkinTex}
            color="#9B6A4D"
            roughness={0.34}
            metalness={0.08}
          />
        </mesh>
      </group>

      {/* Cascading roasted coffee beans pouring into the portafilter */}
      <instancedMesh
        ref={fallingBeansRef}
        args={[smallBeanGeo, undefined, FALLING_BEAN_COUNT]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#FFFFFF" roughness={0.34} metalness={0.1} />
      </instancedMesh>

      {/* Glass & Brushed-Brass Extraction Portafilter Chamber (y = -0.98) */}
      <group position={[0, -0.98, 0]} rotation={[0.08, 0.14, 0]}>
        <mesh geometry={glassChamberGeo}>
          <meshPhysicalMaterial
            color="#FFF8F0"
            transparent
            opacity={0.36}
            roughness={0.08}
            metalness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.06}
            depthWrite={false}
          />
        </mesh>

        {/* Rich swirling espresso & golden crema inside chamber */}
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.62, 0.16, 0.82, 36]} />
          <meshStandardMaterial
            color="#6A3314"
            roughness={0.22}
            metalness={0.08}
          />
        </mesh>

        <mesh position={[0, 0.235, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.615, 36]} />
          <meshStandardMaterial
            map={cremaTex}
            roughness={0.32}
            metalness={0.05}
          />
        </mesh>

        {/* Brushed Brass Collar Rings */}
        <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.76, 0.04, 16, 48]} />
          <meshStandardMaterial
            color="#C9A875"
            roughness={0.26}
            metalness={0.85}
          />
        </mesh>

        <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.7, 0.032, 14, 48]} />
          <meshStandardMaterial
            color="#B8935E"
            roughness={0.28}
            metalness={0.86}
          />
        </mesh>

        {/* Left Side Portafilter Handle */}
        <group position={[-0.7, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.05, 0.065, 0.44, 20]} />
            <meshStandardMaterial
              color="#C9A875"
              roughness={0.24}
              metalness={0.88}
            />
          </mesh>
          <mesh position={[0, 0.56, 0]}>
            <cylinderGeometry args={[0.084, 0.062, 0.38, 20]} />
            <meshStandardMaterial
              color="#3A2215"
              roughness={0.52}
              metalness={0.08}
            />
          </mesh>
          <mesh position={[0, 0.76, 0]}>
            <sphereGeometry args={[0.084, 16, 16]} />
            <meshStandardMaterial
              color="#C9A875"
              roughness={0.26}
              metalness={0.86}
            />
          </mesh>
        </group>

        {/* Continuous glossy espresso stream bridging seamlessly into Station 2 V60 bloom bed */}
        <mesh ref={streamRef} geometry={streamGeo} position={[0, -0.56, 0]}>
          <meshPhysicalMaterial
            color="#7B3915"
            roughness={0.14}
            metalness={0.06}
            clearcoat={0.92}
            clearcoatRoughness={0.1}
          />
        </mesh>
      </group>
    </group>
  )
}
