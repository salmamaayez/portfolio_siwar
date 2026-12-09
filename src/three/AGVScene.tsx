import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useOnScreen } from '../hooks/useMedia'

/** Rounded-rectangle track (a closed loop the vehicle follows). */
function makeTrack() {
  const pts: THREE.Vector3[] = []
  const w = 3.2
  const h = 1.8
  const r = 1
  const corner = (cx: number, cz: number, a0: number) => {
    for (let i = 0; i <= 12; i++) {
      const a = a0 + (i / 12) * (Math.PI / 2)
      pts.push(new THREE.Vector3(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r))
    }
  }
  corner(w - r, h - r, 0)
  corner(-w + r, h - r, Math.PI / 2)
  corner(-w + r, -h + r, Math.PI)
  corner(w - r, -h + r, (3 * Math.PI) / 2)
  return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.1)
}

function Vehicle({ curve }: { curve: THREE.CatmullRomCurve3 }) {
  const body = useRef<THREE.Group>(null)
  const lidar = useRef<THREE.Mesh>(null)
  const beam = useRef<THREE.Mesh>(null)
  const wheels = useRef<THREE.Mesh[]>([])
  const u = useRef(0)
  const look = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05)
    u.current = (u.current + d * 0.045) % 1
    const p = curve.getPointAt(u.current)
    const q = curve.getPointAt((u.current + 0.01) % 1)
    if (body.current) {
      body.current.position.set(p.x, 0, p.z)
      look.set(q.x, 0, q.z)
      body.current.lookAt(look)
    }
    if (lidar.current) lidar.current.rotation.y += d * 6
    if (beam.current) beam.current.rotation.y += d * 6
    wheels.current.forEach((w) => w && (w.rotation.x += d * 8))
  })

  const shell = { color: '#2a2140', metalness: 0.6, roughness: 0.35 }
  return (
    <group ref={body}>
      {/* chassis */}
      <mesh position={[0, 0.28, 0]} castShadow>
        <boxGeometry args={[0.9, 0.26, 1.3]} />
        <meshStandardMaterial {...shell} />
      </mesh>
      {/* glowing deck stripe */}
      <mesh position={[0, 0.415, 0]}>
        <boxGeometry args={[0.7, 0.012, 1.1]} />
        <meshBasicMaterial color="#F5B8D0" toneMapped={false} />
      </mesh>
      {/* front light bar */}
      <mesh position={[0, 0.3, 0.655]}>
        <boxGeometry args={[0.6, 0.05, 0.01]} />
        <meshBasicMaterial color="#C7B6F2" toneMapped={false} />
      </mesh>
      {/* compute board */}
      <mesh position={[0, 0.45, -0.25]}>
        <boxGeometry args={[0.45, 0.06, 0.4]} />
        <meshStandardMaterial color="#3d6b4f" roughness={0.6} />
      </mesh>
      {/* lidar mast + head */}
      <mesh position={[0, 0.52, 0.2]}>
        <cylinderGeometry args={[0.05, 0.05, 0.16, 16]} />
        <meshStandardMaterial {...shell} />
      </mesh>
      <mesh ref={lidar} position={[0, 0.64, 0.2]}>
        <cylinderGeometry args={[0.13, 0.13, 0.09, 24]} />
        <meshStandardMaterial color="#A78BFA" emissive="#7553B8" emissiveIntensity={0.8} metalness={0.4} roughness={0.3} />
      </mesh>
      {/* scanning beam */}
      <mesh ref={beam} position={[0, 0.64, 0.2]}>
        <group>
          <mesh position={[0, 0, 0.9]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.35, 1.6, 24, 1, true]} />
            <meshBasicMaterial color="#F5B8D0" transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      </mesh>
      {/* wheels */}
      {[
        [-0.5, 0.15, 0.42],
        [0.5, 0.15, 0.42],
        [-0.5, 0.15, -0.42],
        [0.5, 0.15, -0.42],
      ].map((p, i) => (
        <mesh
          key={i}
          ref={(el) => void (el && (wheels.current[i] = el))}
          position={p as [number, number, number]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.15, 0.15, 0.1, 20]} />
          <meshStandardMaterial color="#120e1e" roughness={0.8} />
        </mesh>
      ))}
    </group>
  )
}

/** Keep the whole track in frame whatever the canvas aspect ratio. */
function CameraFit() {
  const { camera, size } = useThree()
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    const k = aspect < 1.5 ? Math.min(1.5 / aspect, 2.6) : 1
    camera.position.set(0, 4.2 * k, 6.4 * k)
    camera.lookAt(0, 0, 0)
  }, [camera, size.width, size.height])
  return null
}

function Scene() {
  const curve = useMemo(makeTrack, [])
  const trackGeo = useMemo(() => new THREE.TubeGeometry(curve, 200, 0.025, 8, true), [curve])
  const group = useRef<THREE.Group>(null)
  // station markers along the loop
  const stations = useMemo(() => [0.08, 0.36, 0.58, 0.86].map((u) => curve.getPointAt(u)), [curve])
  useFrame((s) => {
    if (group.current) group.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.15) * 0.25 - 0.35
  })
  useEffect(() => () => trackGeo.dispose(), [trackGeo])

  return (
    <group ref={group}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 6, 4]} intensity={1.6} color="#FFF9FC" />
      <pointLight position={[-3, 2, -2]} intensity={6} color="#D98EAF" />
      <pointLight position={[3, 1.5, 2]} intensity={5} color="#A78BFA" />
      <gridHelper args={[12, 24, '#4b3a78', '#2a2140']} position={[0, 0, 0]} />
      <mesh geometry={trackGeo}>
        <meshBasicMaterial color="#F5B8D0" toneMapped={false} />
      </mesh>
      {stations.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.22, 0.3, 32]} />
            <meshBasicMaterial color="#C7B6F2" transparent opacity={0.7} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[0.04, 0.7, 0.04]} />
            <meshBasicMaterial color="#7553B8" />
          </mesh>
        </group>
      ))}
      <Vehicle curve={curve} />
    </group>
  )
}

export default function AGVScene({ reduced }: { reduced: boolean }) {
  const wrap = useRef<HTMLDivElement>(null)
  const visible = useOnScreen(wrap)
  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 4.2, 6.4], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
        frameloop={visible && !reduced ? 'always' : 'demand'}
      >
        <CameraFit />
        <Scene />
      </Canvas>
    </div>
  )
}
