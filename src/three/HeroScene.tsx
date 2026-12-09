import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useOnScreen } from '../hooks/useMedia'
import { createGlowPointsMaterial, PALETTE } from './pointsMaterial'

const rand = (a: number, b: number) => a + Math.random() * (b - a)

/** Spiral "data galaxy": every star is a data point. */
function Galaxy({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null)
  const material = useMemo(() => createGlowPointsMaterial(46), [])
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const scale = new Float32Array(count)
    const arms = 3
    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 1.6) * 6.2
      const arm = ((i % arms) / arms) * Math.PI * 2
      const spin = r * 0.85
      const spread = 0.55 * (1 - r / 7) + 0.12
      const a = arm + spin
      pos[i * 3] = Math.cos(a) * r + rand(-spread, spread) * 1.2
      pos[i * 3 + 1] = rand(-spread, spread) * 0.6
      pos[i * 3 + 2] = Math.sin(a) * r + rand(-spread, spread) * 1.2
      const inner = new THREE.Color('#FFF9FC')
      const outer = PALETTE[Math.floor(Math.random() * 5)]
      const c = inner.clone().lerp(outer, Math.min(1, r / 2.2))
      col.set([c.r, c.g, c.b], i * 3)
      scale[i] = rand(0.35, 1.25) * (r < 0.8 ? 1.4 : 1)
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
    g.setAttribute('aScale', new THREE.BufferAttribute(scale, 1))
    return g
  }, [count])

  useFrame((s, dt) => {
    material.uniforms.uTime.value = s.clock.elapsedTime
    if (ref.current) ref.current.rotation.y += dt * 0.045
  })
  useEffect(() => () => {
    geometry.dispose()
    material.dispose()
  }, [geometry, material])

  return <points ref={ref} geometry={geometry} material={material} />
}

/** Orbiting rings of particles — data streams circling the core. */
function Streams({ rings }: { rings: number }) {
  const group = useRef<THREE.Group>(null)
  const material = useMemo(() => createGlowPointsMaterial(30), [])
  const geos = useMemo(
    () =>
      Array.from({ length: rings }, (_, k) => {
        const n = 220
        const g = new THREE.BufferGeometry()
        const pos = new Float32Array(n * 3)
        const col = new Float32Array(n * 3)
        const sc = new Float32Array(n)
        const R = 3.2 + k * 1.15
        const c = PALETTE[k % 4]
        for (let i = 0; i < n; i++) {
          const t = (i / n) * Math.PI * 2
          const gap = Math.sin(t * 3 + k) > 0.6 ? 0 : 1 // dashed stream
          pos.set([Math.cos(t) * R, Math.sin(t * 4) * 0.05, Math.sin(t) * R], i * 3)
          col.set([c.r, c.g, c.b], i * 3)
          sc[i] = gap * rand(0.25, 0.7)
        }
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
        g.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
        g.setAttribute('aScale', new THREE.BufferAttribute(sc, 1))
        return { g, tilt: [rand(-0.5, 0.5), 0, rand(-0.4, 0.4)] as [number, number, number], speed: rand(0.04, 0.12) * (k % 2 ? -1 : 1) }
      }),
    [rings],
  )
  const refs = useRef<(THREE.Object3D | null)[]>([])
  useFrame((s, dt) => {
    material.uniforms.uTime.value = s.clock.elapsedTime
    refs.current.forEach((p, i) => p && (p.rotation.y += dt * geos[i].speed))
  })
  useEffect(() => () => {
    geos.forEach((x) => x.g.dispose())
    material.dispose()
  }, [geos, material])
  return (
    <group ref={group}>
      {geos.map((x, i) => (
        <group key={i} rotation={x.tilt}>
          <points ref={(el) => void (refs.current[i] = el)} geometry={x.g} material={material} />
        </group>
      ))}
    </group>
  )
}

/** Dust field in front/behind for depth. */
function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null)
  const material = useMemo(() => createGlowPointsMaterial(18), [])
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const sc = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos.set([rand(-16, 16), rand(-9, 9), rand(-10, 5)], i * 3)
      const c = PALETTE[Math.floor(Math.random() * PALETTE.length)]
      col.set([c.r, c.g, c.b], i * 3)
      sc[i] = rand(0.3, 1)
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
    g.setAttribute('aScale', new THREE.BufferAttribute(sc, 1))
    return g
  }, [count])
  useFrame((s, dt) => {
    material.uniforms.uTime.value = s.clock.elapsedTime
    if (ref.current) ref.current.rotation.z += dt * 0.006
  })
  useEffect(() => () => {
    geometry.dispose()
    material.dispose()
  }, [geometry, material])
  return <points ref={ref} geometry={geometry} material={material} />
}

function Rig() {
  const { camera, pointer } = useThree()
  const scrollY = useRef(0)
  useEffect(() => {
    const on = () => (scrollY.current = window.scrollY)
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useFrame(() => {
    const sy = Math.min(scrollY.current / window.innerHeight, 1.2)
    camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.04
    camera.position.y += (2.4 + pointer.y * 0.8 - sy * 1.5 - camera.position.y) * 0.04
    camera.position.z += (10.5 + sy * 3 - camera.position.z) * 0.04
    camera.lookAt(0, 0, 0)
  })
  return null
}

export default function HeroScene({ mobile, reduced }: { mobile: boolean; reduced: boolean }) {
  const wrap = useRef<HTMLDivElement>(null)
  const visible = useOnScreen(wrap, '0px')
  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={[1, mobile ? 1.5 : 1.75]}
        camera={{ position: [0, 2.4, 10.5], fov: 52 }}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
        frameloop={visible && !reduced ? 'always' : 'demand'}
      >
        <group position={[mobile ? 0 : 2.6, mobile ? 1.2 : 0, 0]} rotation={[0.35, 0, 0.12]}>
          <Galaxy count={mobile ? 2600 : 6500} />
          <Streams rings={mobile ? 2 : 3} />
        </group>
        <Dust count={mobile ? 350 : 800} />
        {!reduced && <Rig />}
      </Canvas>
    </div>
  )
}
