import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useOnScreen } from '../hooks/useMedia'
import { createGlowPointsMaterial } from './pointsMaterial'

export const LAYERS = [4, 8, 8, 6, 3]
const GAP = 2.1
const PULSES = 140

type Net = {
  nodes: THREE.Vector3[]
  layerOf: number[]
  edges: [number, number][]
  outgoing: number[][]
}

function buildNet(): Net {
  const nodes: THREE.Vector3[] = []
  const layerOf: number[] = []
  const idx: number[][] = []
  LAYERS.forEach((n, l) => {
    idx[l] = []
    const x = (l - (LAYERS.length - 1) / 2) * GAP
    const R = n <= 3 ? 0.9 : 0.55 + n * 0.17
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + l * 0.4
      idx[l].push(nodes.length)
      nodes.push(new THREE.Vector3(x, Math.cos(a) * R, Math.sin(a) * R))
      layerOf.push(l)
    }
  })
  const edges: [number, number][] = []
  const outgoing: number[][] = nodes.map(() => [])
  for (let l = 0; l < LAYERS.length - 1; l++)
    for (const a of idx[l])
      for (const b of idx[l + 1]) {
        outgoing[a].push(edges.length)
        edges.push([a, b])
      }
  return { nodes, layerOf, edges, outgoing }
}

const NODE_COLORS = ['#F5B8D0', '#D98EAF', '#C7B6F2', '#A78BFA', '#FFF9FC'].map((c) => new THREE.Color(c))

function Network({ burst, dragRot }: { burst: number; dragRot: React.RefObject<number> }) {
  const net = useMemo(buildNet, [])
  const group = useRef<THREE.Group>(null)
  const nodesMesh = useRef<THREE.InstancedMesh>(null)
  const activation = useRef(new Float32Array(net.nodes.length))

  // edges
  const edgeGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const p = new Float32Array(net.edges.length * 6)
    net.edges.forEach(([a, b], i) => {
      p.set([net.nodes[a].x, net.nodes[a].y, net.nodes[a].z, net.nodes[b].x, net.nodes[b].y, net.nodes[b].z], i * 6)
    })
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    return g
  }, [net])
  const edgeMat = useMemo(
    () => new THREE.LineBasicMaterial({ color: '#C7B6F2', transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false }),
    [],
  )

  // pulses
  const pulseMat = useMemo(() => createGlowPointsMaterial(70), [])
  const pulse = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(PULSES * 3)
    const col = new Float32Array(PULSES * 3)
    const sc = new Float32Array(PULSES)
    const c = new THREE.Color('#F5B8D0')
    for (let i = 0; i < PULSES; i++) col.set([c.r, c.g, c.b], i * 3)
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
    g.setAttribute('aScale', new THREE.BufferAttribute(sc, 1))
    const state = Array.from({ length: PULSES }, () => ({ edge: -1, t: 0, speed: 1 }))
    return { g, state }
  }, [])

  // halos
  const haloMat = useMemo(() => createGlowPointsMaterial(150), [])
  const halo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(net.nodes.length * 3)
    const col = new Float32Array(net.nodes.length * 3)
    net.nodes.forEach((v, i) => {
      pos.set([v.x, v.y, v.z], i * 3)
      const c = NODE_COLORS[net.layerOf[i] % NODE_COLORS.length]
      col.set([c.r, c.g, c.b], i * 3)
    })
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3))
    g.setAttribute('aScale', new THREE.BufferAttribute(new Float32Array(net.nodes.length).fill(0.2), 1))
    return g
  }, [net])

  const spawn = (edge: number) => {
    const free = pulse.state.find((p) => p.edge < 0)
    if (!free) return
    free.edge = edge
    free.t = 0
    free.speed = 0.7 + Math.random() * 0.6
  }
  const spawnFromInputs = (all: boolean) => {
    net.nodes.forEach((_, i) => {
      if (net.layerOf[i] !== 0) return
      const outs = net.outgoing[i]
      if (all) outs.forEach((e) => Math.random() < 0.5 && spawn(e))
      else if (Math.random() < 0.5) spawn(outs[Math.floor(Math.random() * outs.length)])
    })
  }

  useEffect(() => {
    if (burst > 0) spawnFromInputs(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [burst])

  const tmp = useMemo(() => new THREE.Object3D(), [])
  const tmpColor = useMemo(() => new THREE.Color(), [])
  const acc = useRef(0)

  useFrame((s, dt) => {
    const d = Math.min(dt, 0.05)
    const t = s.clock.elapsedTime
    pulseMat.uniforms.uTime.value = t
    haloMat.uniforms.uTime.value = t
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.18) * 0.5 + (dragRot.current ?? 0)
      group.current.rotation.x = Math.sin(t * 0.13) * 0.12
    }
    // ambient spawn
    acc.current += d
    if (acc.current > 0.55) {
      acc.current = 0
      spawnFromInputs(false)
    }
    // advance pulses
    const pos = pulse.g.attributes.position as THREE.BufferAttribute
    const sc = pulse.g.attributes.aScale as THREE.BufferAttribute
    pulse.state.forEach((p, i) => {
      if (p.edge < 0) {
        sc.setX(i, 0)
        return
      }
      p.t += d * p.speed
      const [a, b] = net.edges[p.edge]
      if (p.t >= 1) {
        activation.current[b] = 1
        p.edge = -1
        sc.setX(i, 0)
        const outs = net.outgoing[b]
        if (outs.length) {
          const n = Math.random() < 0.35 ? 2 : 1
          for (let k = 0; k < n; k++) spawn(outs[Math.floor(Math.random() * outs.length)])
        }
        return
      }
      const A = net.nodes[a]
      const B = net.nodes[b]
      pos.setXYZ(i, A.x + (B.x - A.x) * p.t, A.y + (B.y - A.y) * p.t, A.z + (B.z - A.z) * p.t)
      sc.setX(i, 0.55)
    })
    pos.needsUpdate = true
    sc.needsUpdate = true

    // nodes
    const hs = halo.attributes.aScale as THREE.BufferAttribute
    const mesh = nodesMesh.current
    net.nodes.forEach((v, i) => {
      activation.current[i] = Math.max(0, activation.current[i] - d * 1.4)
      const act = activation.current[i]
      hs.setX(i, 0.18 + act * 0.75)
      if (mesh) {
        tmp.position.copy(v)
        tmp.scale.setScalar(1 + act * 0.6)
        tmp.updateMatrix()
        mesh.setMatrixAt(i, tmp.matrix)
        tmpColor.set('#3a2d5c').lerp(NODE_COLORS[net.layerOf[i] % NODE_COLORS.length], 0.45 + act * 0.55)
        mesh.setColorAt(i, tmpColor)
      }
    })
    hs.needsUpdate = true
    if (mesh) {
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  })

  useEffect(
    () => () => {
      edgeGeo.dispose()
      edgeMat.dispose()
      pulse.g.dispose()
      pulseMat.dispose()
      halo.dispose()
      haloMat.dispose()
    },
    [edgeGeo, edgeMat, pulse, pulseMat, halo, haloMat],
  )

  return (
    <group ref={group}>
      <lineSegments geometry={edgeGeo} material={edgeMat} />
      <instancedMesh ref={nodesMesh} args={[undefined, undefined, net.nodes.length]}>
        <sphereGeometry args={[0.09, 20, 20]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <points geometry={halo} material={haloMat} />
      <points geometry={pulse.g} material={pulseMat} />
    </group>
  )
}

export default function NeuralNet({ burst, reduced, mobile }: { burst: number; reduced: boolean; mobile: boolean }) {
  const wrap = useRef<HTMLDivElement>(null)
  const visible = useOnScreen(wrap)
  const dragRot = useRef(0)
  const drag = useRef<{ x: number; base: number } | null>(null)

  return (
    <div
      ref={wrap}
      className="absolute inset-0 touch-pan-y"
      data-cursor="drag"
      onPointerDown={(e) => (drag.current = { x: e.clientX, base: dragRot.current })}
      onPointerMove={(e) => {
        if (drag.current) dragRot.current = drag.current.base + (e.clientX - drag.current.x) * 0.006
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerLeave={() => (drag.current = null)}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.6, mobile ? 16 : 9.2], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        frameloop={visible && !reduced ? 'always' : 'demand'}
      >
        <Network burst={burst} dragRot={dragRot} />
      </Canvas>
    </div>
  )
}
