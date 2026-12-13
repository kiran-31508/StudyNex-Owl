import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import type { OwlState } from './Owl'

type V = [number, number, number]
const ease = THREE.MathUtils.damp

function Ball({ p, s, c, r = 0.55 }: { p: V; s: V; c: string; r?: number }) {
  return <mesh position={p} scale={s}><sphereGeometry args={[1, 40, 40]} /><meshStandardMaterial color={c} roughness={r} metalness={0.15} /></mesh>
}

function Books() {
  const ref = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    ref.current.rotation.y = clock.elapsedTime * 0.45
    ref.current.children.forEach((b, i) => {
      b.position.y = Math.sin(clock.elapsedTime * 1.4 + i * 2) * 0.35 - 0.2
      b.rotation.x = clock.elapsedTime * 0.3 + i
    })
  })
  return <group ref={ref}>{['#a78bfa', '#7c5cf5', '#d8b4fe', '#8b5cf6'].map((c, i) => {
    const a = i * Math.PI / 2
    return <group key={c} position={[Math.cos(a) * 1.75, 0, Math.sin(a) * 1.75]}>
      <mesh><boxGeometry args={[0.34, 0.44, 0.1]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.35} /></mesh>
      <mesh position={[0.02, 0, 0]}><boxGeometry args={[0.33, 0.39, 0.11]} /><meshStandardMaterial color="#f3f0ff" /></mesh>
    </group>
  })}</group>
}

function Prop({ kind, color }: { kind: string; color: string }) {
  const ref = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    ref.current.position.y = -0.6 + Math.sin(t * 2) * 0.12
    ref.current.rotation.y = kind === 'card' || kind === 'calendar' ? t * 1.6 : Math.sin(t) * 0.5
    ref.current.rotation.z = kind === 'gear' ? t : kind === 'quill' ? -0.6 + Math.sin(t * 6) * 0.15 : 0
  })
  const box = (p: V, s: V, r = 0, c = color) => <mesh key={p.join()} position={p} rotation={[0, 0, r]}><boxGeometry args={s} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.3} /></mesh>
  return <group ref={ref} position={[1.35, -0.6, 0.7]}>
    {kind === 'quill' && <>{box([0, 0.15, 0], [0.22, 0.7, 0.04])}{box([0, -0.35, 0], [0.05, 0.4, 0.05])}</>}
    {kind === 'tick' && <>{box([-0.18, -0.08, 0], [0.12, 0.34, 0.12], 0.8)}{box([0.12, 0.04, 0], [0.12, 0.62, 0.12], -0.7)}</>}
    {kind === 'calendar' && <>{box([0, 0, 0], [0.7, 0.62, 0.08], 0, '#f8fafc')}{box([0, 0.27, 0.02], [0.72, 0.16, 0.1])}</>}
    {kind === 'card' && box([0, 0, 0], [0.55, 0.75, 0.06])}
    {kind === 'chart' && [0.3, 0.5, 0.75].map((h, i) => box([(i - 1) * 0.25, h / 2 - 0.3, 0], [0.18, h, 0.18]))}
    {kind === 'gear' && <><mesh><torusGeometry args={[0.28, 0.1, 12, 32]} /><meshStandardMaterial color={color} /></mesh>{[0, 1, 2, 3].map(i => box([0, 0, i * 0.001], [0.14, 0.95, 0.1], i * Math.PI / 4))}</>}
  </group>
}

function Owl3D({ state, login }: { state: OwlState; login: boolean }) {
  const coat = login ? '#8b5cf6' : '#6b72c8'
  const body = useRef<THREE.Group>(null!)
  const eyes = useRef<THREE.Group[]>([])
  const wings = useRef<THREE.Group[]>([])
  const rings = useRef<THREE.Group>(null!)
  const flight = useRef<THREE.Group>(null!)
  const spin = useRef(0)
  useFrame(({ pointer, clock }, dt) => {
    const t = clock.elapsedTime
    const g = body.current
    const hide = state === 'hiding'
    g.position.y = Math.sin(t * 2.2) * 0.18
    const f = flight.current
    f.position.y = ease(f.position.y, 0, 2.2, dt)
    f.position.z = ease(f.position.z, 0, 2.2, dt)
    f.position.x = ease(f.position.x, hide ? 0 : Math.sin(t * 0.7) * 0.5, 2, dt)
    f.rotation.z = ease(f.rotation.z, hide ? 0 : -Math.cos(t * 0.7) * 0.14, 3, dt)
    spin.current = ease(spin.current, 0, 3, dt)
    f.rotation.y = spin.current
    g.rotation.y = ease(g.rotation.y, hide ? 0 : pointer.x * 0.35, 4, dt)
    const nod = state === 'success' ? 0.25 : state === 'thinking' ? -0.15 : -pointer.y * 0.15
    g.rotation.x = ease(g.rotation.x, nod, 5, dt)
    eyes.current.forEach(e => { e.scale.y = t % 4.5 > 4.35 ? 0.1 : 1 })
    wings.current.forEach((w, i) => {
      const side = i ? 1 : -1
      w.rotation.z = ease(w.rotation.z, hide ? -side * 2.45 : side * (0.7 + Math.sin(t * 7) * 0.5), 12, dt)
      w.position.z = ease(w.position.z, hide ? 1.05 : 0, 7, dt)
    })
    rings.current.rotation.y = t * 0.25
  })
  return <>
    <group ref={flight} position={login ? [-4, 2.5, -4] : [3, 0, 0]} scale={0.88} onClick={() => { spin.current = Math.PI * 2 }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}>
    <group ref={body}>
      <Ball p={[0, -0.1, 0]} s={[1, 1.15, 0.85]} c={coat} />
      <Ball p={[0, -0.45, 0.42]} s={[0.66, 0.66, 0.5]} c="#bcc0f2" />
      {[-1, 1].map((side, i) => <group key={side}>
        <mesh position={[side * 0.6, 1, 0]} rotation={[0, 0, -side * 0.45]}><coneGeometry args={[0.24, 0.55, 24]} /><meshStandardMaterial color={coat} /></mesh>
        <Ball p={[side * 0.37, 0.35, 0.68]} s={[0.36, 0.36, 0.2]} c="#eef0fa" />
        <group ref={e => { if (e) eyes.current[i] = e }} position={[side * 0.37, 0.35, 0.86]}>
          <Ball p={[0, 0, 0]} s={[0.15, 0.15, 0.08]} c="#11182a" r={0.15} />
          <Ball p={[0.05, 0.05, 0.08]} s={[0.035, 0.035, 0.02]} c="#ffffff" />
        </group>
        <mesh position={[side * 0.37, 0.35, 0.9]}><torusGeometry args={[0.36, 0.022, 12, 64]} /><meshStandardMaterial color="#83cbd0" metalness={0.8} roughness={0.2} /></mesh>
        <group ref={w => { if (w) wings.current[i] = w }} position={[side * 0.9, 0.15, 0]}>
          <Ball p={[side * 0.08, -0.5, 0]} s={[0.24, 0.65, 0.34]} c={login ? '#6d3fd6' : '#545aa8'} />
        </group>
        <Ball p={[side * 0.3, -1.23, 0.35]} s={[0.2, 0.09, 0.25]} c="#e8b475" />
      </group>)}
      <mesh position={[0, 0.06, 0.92]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.13, 0.28, 24]} /><meshStandardMaterial color="#e8b475" /></mesh>
    </group>
    </group>
    <group ref={rings}>
      {[1.55, 1.75].map((r, i) => <mesh key={r} position={[0, -0.3, 0]} rotation={[1.45 + i * 0.25, i * 0.3, 0]}>
        <torusGeometry args={[r, 0.01, 8, 128]} /><meshStandardMaterial color="#9298e8" emissive="#6474c5" emissiveIntensity={0.8} />
      </mesh>)}
    </group>
  </>
}

export default function Scene({ detailed = true, state = 'idle', login = false, prop, accent = '#a6a9ff' }: { detailed?: boolean; state?: OwlState; login?: boolean; prop?: string; accent?: string }) {
  return <div className="scene-wrap" aria-hidden><Canvas camera={{ position: [0, 0, 5.2], fov: 42 }} dpr={detailed ? [1, 1.5] : [0.8, 1]}>
    <ambientLight intensity={1.3} /><directionalLight position={[2, 3, 4]} intensity={1.6} />
    <pointLight position={[-3, 1, 1]} intensity={14} color="#83cbd0" /><pointLight position={[3, -1, -1]} intensity={14} color={accent} />
    <Owl3D state={state} login={login} />
    {(login || prop === 'books') && <Books />}
    {prop && prop !== 'books' && <Prop kind={prop} color={accent} />}
  </Canvas></div>
}
