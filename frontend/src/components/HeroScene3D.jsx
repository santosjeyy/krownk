import React, { useRef, useMemo, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Stars, MeshDistortMaterial, Sphere } from '@react-three/drei'
import * as THREE from 'three'

// ── Floating golden particles ──
function Particles({ count = 120 }) {
  const mesh = useRef()
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * 22
      arr[i * 3 + 1] = (Math.random() - 0.5) * 22
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10
    }
    return arr
  }, [count])

  const sizes = useMemo(() => {
    const arr = new Float32Array(count)
    for (let i = 0; i < count; i++) arr[i] = Math.random() * 0.06 + 0.01
    return arr
  }, [count])

  useFrame((state) => {
    if (!mesh.current) return
    mesh.current.rotation.y = state.clock.elapsedTime * 0.04
    mesh.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.02) * 0.1
  })

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        color="#F5C518"
        size={0.08}
        sizeAttenuation
        transparent
        opacity={0.75}
        depthWrite={false}
      />
    </points>
  )
}

// ── Crown geometry built from primitives ──
function CrownMesh({ mouseX, mouseY }) {
  const group = useRef()
  const goldMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#F5C518',
    metalness: 0.95,
    roughness: 0.08,
    envMapIntensity: 1.2,
    emissive: '#D4A800',
    emissiveIntensity: 0.18,
  }), [])

  useFrame((state) => {
    if (!group.current) return
    const t = state.clock.elapsedTime
    group.current.rotation.y = t * 0.35 + mouseX * 0.4
    group.current.rotation.x = Math.sin(t * 0.3) * 0.12 + mouseY * 0.25
    group.current.position.y = Math.sin(t * 0.6) * 0.18
  })

  // Crown points — 5 spikes
  const spikePositions = [
    [0, 1.1, 0],
    [-1.1, 0.55, 0],
    [1.1, 0.55, 0],
    [-0.62, 0.78, 0],
    [0.62, 0.78, 0],
  ]
  const spikeHeights = [1.4, 0.9, 0.9, 1.05, 1.05]

  return (
    <group ref={group} scale={1.4}>
      {/* Base band */}
      <mesh material={goldMat} castShadow receiveShadow>
        <cylinderGeometry args={[1.45, 1.2, 0.38, 64, 1, true]} />
      </mesh>
      {/* Bottom rim */}
      <mesh material={goldMat} position={[0, -0.19, 0]}>
        <torusGeometry args={[1.32, 0.055, 16, 64]} />
      </mesh>
      {/* Top rim */}
      <mesh material={goldMat} position={[0, 0.19, 0]}>
        <torusGeometry args={[1.32, 0.055, 16, 64]} />
      </mesh>
      {/* 5 Spikes */}
      {spikePositions.map(([x, y, z], i) => (
        <mesh
          key={i}
          position={[x, y + 0.19, z]}
          material={goldMat}
          castShadow
        >
          <coneGeometry args={[0.18, spikeHeights[i], 16]} />
        </mesh>
      ))}
      {/* Jewels on base */}
      {[0, 72, 144, 216, 288].map((angle, i) => {
        const rad = (angle * Math.PI) / 180
        return (
          <mesh key={i} position={[Math.sin(rad) * 1.3, 0, Math.cos(rad) * 1.3]} material={goldMat}>
            <sphereGeometry args={[0.1, 16, 16]} />
          </mesh>
        )
      })}
    </group>
  )
}

// ── Orbiting rings ──
function OrbitRings() {
  const ring1 = useRef()
  const ring2 = useRef()
  const ring3 = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (ring1.current) { ring1.current.rotation.z = t * 0.5; ring1.current.rotation.x = 0.9 }
    if (ring2.current) { ring2.current.rotation.z = -t * 0.35; ring2.current.rotation.x = 0.4; ring2.current.rotation.y = t * 0.2 }
    if (ring3.current) { ring3.current.rotation.z = t * 0.25; ring3.current.rotation.y = 0.7 }
  })

  const mat = new THREE.MeshStandardMaterial({ color: '#F5C518', metalness: 0.95, roughness: 0.1, transparent: true, opacity: 0.35 })

  return (
    <>
      <mesh ref={ring1} material={mat}><torusGeometry args={[3.2, 0.022, 16, 100]} /></mesh>
      <mesh ref={ring2} material={mat}><torusGeometry args={[4.0, 0.015, 16, 100]} /></mesh>
      <mesh ref={ring3} material={mat}><torusGeometry args={[2.5, 0.012, 16, 100]} /></mesh>
    </>
  )
}

// ── Floating diamonds ──
function FloatingDiamonds() {
  const diamonds = useMemo(() =>
    Array.from({ length: 8 }, (_, i) => ({
      pos: [(Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 5 - 2],
      speed: 0.3 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      scale: 0.08 + Math.random() * 0.15,
    })), [])

  const refs = useRef(diamonds.map(() => React.createRef()))
  const mat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#F5C518', metalness: 1, roughness: 0,
    transparent: true, opacity: 0.8,
    emissive: '#F5C518', emissiveIntensity: 0.12,
  }), [])

  useFrame((state) => {
    diamonds.forEach((d, i) => {
      const ref = refs.current[i]?.current
      if (!ref) return
      const t = state.clock.elapsedTime
      ref.position.y = d.pos[1] + Math.sin(t * d.speed + d.phase) * 0.6
      ref.rotation.y = t * d.speed * 1.2
      ref.rotation.x = t * d.speed * 0.7
    })
  })

  return (
    <>
      {diamonds.map((d, i) => (
        <mesh key={i} ref={refs.current[i]} position={d.pos} scale={d.scale} material={mat}>
          <octahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
    </>
  )
}

// ── Main exported scene ──
export default function HeroScene3D({ mouseX = 0, mouseY = 0 }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0, 7], fov: 50 }}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 8, 5]} intensity={1.8} color="#FFD740" castShadow />
      <directionalLight position={[-5, -3, -5]} intensity={0.6} color="#F5C518" />
      <pointLight position={[0, 4, 3]} intensity={2.0} color="#F5C518" distance={12} />
      <pointLight position={[0, -4, 3]} intensity={0.8} color="#FFD740" distance={8} />
      <spotLight position={[0, 8, 0]} intensity={1.5} color="#FFFFFF" angle={0.4} penumbra={0.8} />

      <Suspense fallback={null}>
        <Stars radius={60} depth={50} count={2000} factor={3} fade speed={0.8} />
        <Particles count={140} />
        <FloatingDiamonds />
        <OrbitRings />
        <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.6}>
          <CrownMesh mouseX={mouseX} mouseY={mouseY} />
        </Float>
      </Suspense>
    </Canvas>
  )
}
