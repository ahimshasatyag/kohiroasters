import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { RoastVariant } from '../../types/coffee'
import { createPouchFrontTexture } from './textures'

interface CoffeePouchProps {
  variant: RoastVariant
  valveAnchorRef: React.RefObject<THREE.Object3D | null>
}

/**
 * Sculpts a smooth, high-craft flat-bottom gusseted coffee pouch.
 * Uses smooth C2 trigonometric rounding so specular highlights flow cleanly
 * across the matte front face and copper side gussets without hard shading creases.
 */
function createSculptedPouchGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(1.26, 2.04, 0.56, 28, 36, 16)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)

    // yn: 0 at bottom, 1 at top
    const yn = (v.y + 1.02) / 2.04
    const xn = v.x / 0.63 // -1..1
    const zn = v.z / 0.28 // -1..1

    // Subtle sleek taper toward top heat seal + soft organic belly fullness
    const widthScale =
      1.0 - 0.065 * Math.pow(yn, 1.9) + 0.025 * Math.sin(yn * Math.PI)
    v.x *= widthScale

    // Depth profile: sturdy flat bottom, full mid-belly, crisp pinch near top crimp
    const depthProfile =
      0.13 + 0.87 * Math.pow(1 - Math.pow(yn, 2.4), 0.72)
    const centerFullness =
      1 + 0.15 * Math.sin(yn * Math.PI) * Math.cos(xn * Math.PI * 0.45)
    v.z *= depthProfile * centerFullness

    // Smooth continuous gusset crease on left & right sides (no discontinuous jump)
    const sideMask = Math.pow(Math.abs(xn), 6)
    const creaseBell = Math.exp(-Math.pow(zn / 0.42, 2))
    const gussetIndent = sideMask * creaseBell * 0.055 * (1 - yn * 0.5)
    v.x -= Math.sign(v.x) * gussetIndent

    // Smooth beveled vertical edges
    const cornerBlend = Math.pow(Math.abs(xn), 5) * Math.pow(Math.abs(zn), 5)
    v.x -= Math.sign(v.x) * cornerBlend * 0.05
    v.z -= Math.sign(v.z) * cornerBlend * 0.035

    pos.setXYZ(i, v.x, v.y, v.z)
  }

  geo.computeVertexNormals()
  return geo
}

export function CoffeePouch({ variant, valveAnchorRef }: CoffeePouchProps) {
  const [fontsLoaded, setFontsLoaded] = useState(false)

  const bodyMatsRef = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  const gussetMatsRef = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  const targetBodyColor = useRef(new THREE.Color(variant.pouchColor))
  const targetGussetColor = useRef(new THREE.Color(variant.gussetColor))

  const pouchGeo = useMemo(() => createSculptedPouchGeometry(), [])

  useEffect(() => {
    let active = true
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) setFontsLoaded(true)
      })
    }
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    return () => {
      pouchGeo.dispose()
    }
  }, [pouchGeo])

  useEffect(() => {
    targetBodyColor.current.set(variant.pouchColor)
    targetGussetColor.current.set(variant.gussetColor)
  }, [variant.pouchColor, variant.gussetColor])

  // Seamless front face texture applied directly to material-4 (zero separate floating plane)
  const frontTexture = useMemo(() => {
    void fontsLoaded
    return createPouchFrontTexture(variant)
  }, [variant, fontsLoaded])

  useEffect(() => {
    return () => {
      frontTexture.dispose()
    }
  }, [frontTexture])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const damp = 1 - Math.exp(-dt * 8)
    for (const mat of bodyMatsRef.current) {
      if (mat) mat.color.lerp(targetBodyColor.current, damp)
    }
    for (const mat of gussetMatsRef.current) {
      if (mat) mat.color.lerp(targetGussetColor.current, damp)
    }
  })

  return (
    <group name="coffee-pouch">
      {/* Main sculpted coffee pouch:
          0: +x right copper gusset, 1: -x left copper gusset,
          2: +y top seal edge, 3: -y flat bottom,
          4: +z front graphic panel (direct UV map), 5: -z back matte panel */}
      <mesh geometry={pouchGeo}>
        <meshStandardMaterial
          ref={(el) => {
            gussetMatsRef.current[0] = el
          }}
          attach="material-0"
          color="#C87D55"
          roughness={0.5}
          metalness={0.22}
        />
        <meshStandardMaterial
          ref={(el) => {
            gussetMatsRef.current[1] = el
          }}
          attach="material-1"
          color="#C87D55"
          roughness={0.5}
          metalness={0.22}
        />
        <meshStandardMaterial
          ref={(el) => {
            bodyMatsRef.current[0] = el
          }}
          attach="material-2"
          color="#1B1614"
          roughness={0.68}
          metalness={0.08}
        />
        <meshStandardMaterial
          ref={(el) => {
            bodyMatsRef.current[1] = el
          }}
          attach="material-3"
          color="#1B1614"
          roughness={0.78}
          metalness={0.05}
        />
        <meshStandardMaterial
          attach="material-4"
          map={frontTexture}
          roughness={0.58}
          metalness={0.07}
        />
        <meshStandardMaterial
          ref={(el) => {
            bodyMatsRef.current[2] = el
          }}
          attach="material-5"
          color="#1B1614"
          roughness={0.64}
          metalness={0.08}
        />
      </mesh>

      {/* Subtle flush heat-sealed top fin */}
      <mesh position={[0, 1.035, 0]}>
        <boxGeometry args={[1.16, 0.055, 0.042]} />
        <meshStandardMaterial
          ref={(el) => {
            bodyMatsRef.current[3] = el
          }}
          color="#1B1614"
          roughness={0.6}
          metalness={0.14}
        />
      </mesh>

      {/* Top fold of the copper seal tape wrapping over the top crimp */}
      <mesh position={[0, 1.04, 0]}>
        <boxGeometry args={[0.23, 0.062, 0.048]} />
        <meshStandardMaterial
          ref={(el) => {
            gussetMatsRef.current[2] = el
          }}
          color="#C87D55"
          roughness={0.44}
          metalness={0.26}
        />
      </mesh>

      {/* Swiss One-Way Aroma Degassing Valve (subtle recessed dark button on upper right shoulder) */}
      <group
        ref={valveAnchorRef}
        position={[0.36, 0.62, 0.165]}
        rotation={[-0.22, 0.14, 0]}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.062, 0.066, 0.018, 24]} />
          <meshStandardMaterial
            color={variant.id === 'light' ? '#5A4637' : '#26201C'}
            roughness={0.38}
            metalness={0.42}
          />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <ringGeometry args={[0.032, 0.046, 24]} />
          <meshStandardMaterial
            ref={(el) => {
              gussetMatsRef.current[3] = el
            }}
            color="#C87D55"
            roughness={0.35}
            metalness={0.5}
          />
        </mesh>
        <mesh position={[0, 0, 0.011]}>
          <circleGeometry args={[0.01, 16]} />
          <meshBasicMaterial color="#0A0807" />
        </mesh>
      </group>
    </group>
  )
}
