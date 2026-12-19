import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, Float } from '@react-three/drei'
import * as THREE from 'three'

function Knot({ reduced }: { reduced: boolean }) {
  const g = useRef<THREE.Group>(null)
  useFrame((s, dt) => {
    if (!g.current || reduced) return
    g.current.rotation.y += dt * 0.25
    g.current.rotation.x += (s.pointer.y * 0.5 - g.current.rotation.x) * 0.05
    g.current.rotation.z += (s.pointer.x * 0.3 - g.current.rotation.z) * 0.05
  })
  return (
    <Float speed={reduced ? 0 : 1.4} floatIntensity={0.6} rotationIntensity={0.2}>
      <group ref={g}>
        <mesh>
          <torusKnotGeometry args={[1, 0.28, 220, 24, 2, 3]} />
          <meshStandardMaterial color="#cfe0d6" metalness={1} roughness={0.16} envMapIntensity={1.5} />
        </mesh>
        <mesh scale={1.55}>
          <icosahedronGeometry args={[1, 1]} />
          <meshBasicMaterial wireframe color="#65B889" transparent opacity={0.28} />
        </mesh>
        <mesh scale={0.42}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#65B889" emissive="#65B889" emissiveIntensity={1.2} />
        </mesh>
      </group>
    </Float>
  )
}

export default function GeometryScene({ reduced, active }: { reduced: boolean; active: boolean }) {
  return (
    <Canvas dpr={[1, 1.6]} frameloop={reduced ? 'demand' : active ? 'always' : 'never'} camera={{ position: [0, 0, 5.2], fov: 42 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.3} />
      <pointLight position={[3, 3, 4]} intensity={30} color="#65B889" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={4} color="#65B889" position={[-4, 2, 3]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[3, 4, -2]} scale={[5, 2, 1]} />
      </Environment>
      <Knot reduced={reduced} />
    </Canvas>
  )
}
