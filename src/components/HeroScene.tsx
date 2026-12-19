import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { Environment, Lightformer, Line, Sparkles, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'

const EMERALD = '#65B889'
const FOREST = '#145C3B'

function Medallion() {
  const tex = useLoader(THREE.TextureLoader, '/assets/logo-medallion.webp')
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return (
    <group>
      <mesh>
        <circleGeometry args={[0.95, 96]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.6} metalness={0} envMapIntensity={0.3} />
      </mesh>
      <mesh position={[0, 0, -0.04]}>
        <torusGeometry args={[0.99, 0.06, 24, 120]} />
        <meshStandardMaterial color="#c8d6cd" metalness={1} roughness={0.18} envMapIntensity={1.4} />
      </mesh>
    </group>
  )
}

// Great-circle-ish arcs on the shell, read as circuit pathways
function useArcs(radius: number, count: number) {
  return useMemo(() => {
    const arcs: THREE.Vector3[][] = []
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < count; i++) {
      const a = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize()
      const axis = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize()
      const span = 0.5 + rnd() * 0.9
      const pts: THREE.Vector3[] = []
      for (let s = 0; s <= 24; s++) pts.push(a.clone().applyAxisAngle(axis, (s / 24) * span).multiplyScalar(radius))
      arcs.push(pts)
    }
    return arcs
  }, [radius, count])
}

function Shell({ reduced, small }: { reduced: boolean; small: boolean }) {
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1.55, 2), [])
  const arcs = useArcs(1.57, small ? 8 : 14)
  const shell = useRef<THREE.Group>(null)
  const r1 = useRef<THREE.Mesh>(null)
  const r2 = useRef<THREE.Mesh>(null)
  const r3 = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (reduced) return
    if (shell.current) shell.current.rotation.y += dt * 0.12
    if (r1.current) r1.current.rotation.z += dt * 0.25
    if (r2.current) { r2.current.rotation.x += dt * 0.18; r2.current.rotation.y -= dt * 0.1 }
    if (r3.current) r3.current.rotation.y += dt * 0.3
  })
  return (
    <>
      <group ref={shell}>
        <mesh geometry={geo}>
          <meshBasicMaterial wireframe color={EMERALD} transparent opacity={0.16} />
        </mesh>
        <points geometry={geo}>
          <pointsMaterial color={EMERALD} size={0.06} sizeAttenuation transparent opacity={0.95} depthWrite={false} />
        </points>
        {arcs.map((pts, i) => (
          <Line key={i} points={pts} color={i % 3 === 0 ? '#ffffff' : EMERALD} lineWidth={1.1} transparent opacity={0.55} />
        ))}
        <mesh>
          <sphereGeometry args={[1.53, 48, 48]} />
          <meshPhysicalMaterial color={FOREST} metalness={0.4} roughness={0.05} transparent opacity={0.1} envMapIntensity={1.6} />
        </mesh>
      </group>
      <mesh ref={r1} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[1.95, 0.028, 16, 160]} />
        <meshStandardMaterial color="#d3e0d8" metalness={1} roughness={0.2} envMapIntensity={1.6} />
        <mesh position={[1.95, 0, 0]}><sphereGeometry args={[0.09, 20, 20]} /><meshStandardMaterial color="#ffffff" emissive={EMERALD} emissiveIntensity={2.2} /></mesh>
      </mesh>
      <mesh ref={r2} rotation={[0.3, 0.6, 0.2]}>
        <torusGeometry args={[2.15, 0.045, 6, 8]} />
        <meshStandardMaterial color="#2f8a5c" metalness={0.85} roughness={0.28} envMapIntensity={1.6} flatShading />
      </mesh>
      <mesh ref={r3} rotation={[1.2, 0.2, 0]}>
        <torusGeometry args={[2.35, 0.012, 12, 200]} />
        <meshStandardMaterial color={EMERALD} emissive={EMERALD} emissiveIntensity={0.9} metalness={0.6} roughness={0.3} />
        <mesh position={[2.35, 0, 0]}><octahedronGeometry args={[0.1, 0]} /><meshStandardMaterial color="#ffffff" emissive={EMERALD} emissiveIntensity={2} /></mesh>
        <mesh position={[-2.35, 0, 0]}><sphereGeometry args={[0.06, 16, 16]} /><meshStandardMaterial color="#ffffff" emissive={EMERALD} emissiveIntensity={2} /></mesh>
      </mesh>
    </>
  )
}

function Rig({ reduced, small }: { reduced: boolean; small: boolean }) {
  const rig = useRef<THREE.Group>(null)
  useFrame((state, dt) => {
    const g = rig.current
    if (!g) return
    const p = reduced ? 0 : Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.4)
    const tx = reduced ? 0 : state.pointer.y * -0.35
    const ty = reduced ? 0 : state.pointer.x * 0.5 + p * 1.6
    const k = 1 - Math.exp(-dt * 3)
    g.rotation.x += (tx - g.rotation.x) * k
    g.rotation.y += (ty - g.rotation.y) * k
    const floatY = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.8) * 0.12
    const base = small ? 0.62 : 1
    g.position.y += (p * 0.9 + floatY - g.position.y) * k
    g.scale.setScalar(base * (1 - p * 0.18))
  })
  return (
    <group ref={rig}>
      <Medallion />
      <Shell reduced={reduced} small={small} />
    </group>
  )
}

export default function HeroScene({ reduced, active }: { reduced: boolean; active: boolean }) {
  const [dpr, setDpr] = useState(1.75)
  const small = typeof window !== 'undefined' && window.innerWidth < 700
  return (
    <Canvas
      dpr={[1, dpr]}
      frameloop={reduced ? 'demand' : active ? 'always' : 'never'}
      camera={{ position: [0, 0, 8.6], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-label="Interactive 3D IS LOOPX emblem"
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <ambientLight intensity={0.35} />
      <pointLight position={[4, 3, 5]} intensity={40} color={EMERALD} />
      <pointLight position={[-5, -2, 3]} intensity={18} color="#ffffff" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={4} color={EMERALD} position={[-5, 2, 3]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[4, 5, -2]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={1.6} color={FOREST} position={[0, -5, 2]} scale={[10, 2, 1]} />
      </Environment>
      <Rig reduced={reduced} small={small} />
      {!reduced && <Sparkles count={small ? 40 : 90} scale={[9, 7, 5]} size={2.2} speed={0.25} color={EMERALD} opacity={0.7} />}
    </Canvas>
  )
}
