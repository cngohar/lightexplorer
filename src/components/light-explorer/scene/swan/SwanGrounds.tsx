import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useLoader } from '@react-three/fiber'
import { BackSide, Color, InstancedMesh, Object3D, RepeatWrapping, SRGBColorSpace, TextureLoader } from 'three'
import { block, Blocks, type Block } from '../delarue/LondonStreet'
import type { Point } from '../delarue/delarue-layout'
import { plasterTexture } from '../tungsten/period-textures'
import { LIT_PHIL, UNDERHILL } from '@/data/swan-survey'
import { GARDEN_TREES } from './swan-layout'

function GardenTrees() {
  const crowns = useRef<InstancedMesh>(null)
  const trunks = useMemo(() => GARDEN_TREES.map(([x, z, h]) => block([x, h * 0.3, z], [0.36, h * 0.6, 0.4], '#67594a')), [])
  useLayoutEffect(() => {
    const mesh = crowns.current!, pose = new Object3D(), color = new Color()
    GARDEN_TREES.forEach(([x, z, h], i) => {
      for (let j = 0; j < 4; j++) {
        const angle = (i + j * 2) * 1.35, radius = j === 0 ? 0 : h * 0.12
        pose.position.set(x + radius * Math.cos(angle), h * (j === 0 ? 0.79 : 0.66), z + radius * Math.sin(angle))
        pose.rotation.set(0.1 * i, angle, 0.14 * j)
        pose.scale.set(h * 0.28, h * (j === 0 ? 0.32 : 0.25), h * 0.27)
        pose.updateMatrix()
        mesh.setMatrixAt(i * 4 + j, pose.matrix)
        mesh.setColorAt(i * 4 + j, color.set(['#626e48', '#82906a', '#707d54', '#53684c'][(i + j) % 4]))
      }
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [])
  return <><Blocks blocks={trunks} /><instancedMesh ref={crowns} args={[undefined, undefined, GARDEN_TREES.length * 4]}>
    <icosahedronGeometry args={[1, 1]} /><meshStandardMaterial roughness={0.94} /></instancedMesh></>
}
function WestgateFrontages() {
  const blocks = useMemo(() => {
    const p: Block[] = []
    function wing(x: number, width: number, height: number, z: number, color: string) {
      p.push(block([x, height / 2, z - 5], [width, height, 10], color),
        block([x, height - 0.10, z], [width + 0.28, 0.35, 0.55], '#bfad8f'),
        block([x, 3.55, z + 0.10], [width + 0.1, 0.16, 0.34], '#b7a07f'))
      const bays = Math.floor(width / 2.45)
      for (let i = 0; i < bays; i++) for (const y of [1.7, 5.45, height - 1.5]) {
        const bx = x + (i - (bays - 1) / 2) * width / bays
        p.push(block([bx, y, z + 0.08], [1.2, 1.7, 0.08], '#525e5d'),
          block([bx, y, z + 0.14], [0.055, 1.7, 0.06], '#b9aa92'),
          block([bx, y + 0.06, z + 0.14], [1.2, 0.075, 0.06], '#b9aa92'),
          block([bx, y - 0.89, z + 0.11], [1.44, 0.13, 0.20], '#cab89c'))
      }
    }
    const half = LIT_PHIL.width / 2
    wing(half + 10.85, 21, 11.6, -0.50, '#a99985')
    wing(-half - 4, 7.8, 9.1, -0.75, '#bda58c')
    wing(-half - 12.3, 8.6, 10.3, -1.30, '#aa9780')
    // Buildings across the street frame the return walk.
    for (let i = 0; i < 5; i++) {
      const x = -22 + 10.7 * i
      p.push(block([x, 4.55, 38.5], [10.6, 9.1, 8.0], '#a9957b'))
      for (const dx of [-3.6, -1.25, 1.25, 3.6]) for (const y of [2.05, 6.0]) {
        p.push(block([x + dx, y, 34.46], [1.3, 1.9, 0.07], '#5f6965'))
      }
    }
    return p
  }, [])
  return <Blocks blocks={blocks} map={plasterTexture()} />
}
export function SwanGrounds({ home, walk }: { home: boolean; walk: (p: Point) => void }) {
  const [sky, paving, flags] = useLoader(TextureLoader, ['/davy/street/sky.webp', '/davy/street/setts.webp', '/davy/street/flags.webp'])
  const [overcast, road, footway] = useMemo(() => {
    const textures = [sky, paving, flags].map(t => { const copy = t.clone(); copy.colorSpace = SRGBColorSpace; copy.needsUpdate = true; return copy })
    for (const tex of textures.slice(1)) tex.wrapS = tex.wrapT = RepeatWrapping
    textures[1].repeat.set(home ? 5 : 44, home ? 53 : 18)
    textures[2].repeat.set(33, 1.7)
    return textures
  }, [sky, paving, flags, home])
  useEffect(() => () => { overcast.dispose(); road.dispose(); footway.dispose() }, [overcast, road, footway])
  const lane = UNDERHILL.project([260, 303])
  return <group name={home ? 'Kells Lane gardens' : 'Westgate Road'}>
    <mesh raycast={() => null}><sphereGeometry args={[88, 40, 20]} /><meshBasicMaterial map={overcast} side={BackSide} color="#f3f0e7" toneMapped={false} /></mesh>
    <group onClick={e => { if (e.delta <= 5) { e.stopPropagation(); walk(e.point) } }}>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.05}><planeGeometry args={[154, 135]} /><meshStandardMaterial color={home ? '#889174' : '#aca799'} roughness={0.99} /></mesh>
      <group position={home ? [lane.x, -0.034, lane.z] : [0, -0.034, 18]} rotation-y={home ? -0.43 : 0}>
        <mesh rotation-x={-Math.PI / 2}><planeGeometry args={home ? [7.0, 124] : [95, 33]} /><meshStandardMaterial map={road} color="#d6cbb7" roughness={0.95} /></mesh>
      </group>
      {home ? <mesh position={[0, -0.026, 8]} rotation-x={-Math.PI / 2}><planeGeometry args={[2.35, 16]} /><meshStandardMaterial color="#bead91" roughness={0.95} /></mesh>
        : <mesh position={[0, -0.012, 1.65]} rotation-x={-Math.PI / 2}><planeGeometry args={[95, 3.4]} /><meshStandardMaterial map={footway} color="#d6cab4" /></mesh>}
    </group>
    {home ? <GardenTrees /> : <WestgateFrontages />}
  </group>
}
