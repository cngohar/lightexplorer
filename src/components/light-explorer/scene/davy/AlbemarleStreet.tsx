import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import {
  AdditiveBlending, CanvasTexture, CubeCamera, DoubleSide, EquirectangularReflectionMapping, Group,
  InstancedMesh, Mesh, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, TextureLoader, WebGLCubeRenderTarget,
} from 'three'
import { buildAlbemarleStreet } from './albemarle-street'
import type { WalkInput } from './DavyNavigation'
import { RISE, STREET_FRONT, STREET_LAMPS, STREET_PLAN } from './davy-layout'

// The sashes are rectified from the chapter's street plate. The CC0 masonry, paving and sky
// are Poly Haven's brick_wall_04, cobblestone_floor_02, concrete_pavement and overcast_soil_puresky.
const urls = ['brick', 'brick-normal', 'setts', 'setts-normal', 'setts-roughness', 'flags', 'sashes', 'candle-windows', 'sky', 'lantern-glass']
  .map(name => '/davy/street/' + name + '.webp')

function lampHalos() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  glow.addColorStop(0, 'rgba(255,222,150,0.68)')
  glow.addColorStop(0.24, 'rgba(255,199,111,0.24)')
  glow.addColorStop(0.62, 'rgba(255,174,91,0.07)')
  glow.addColorStop(1, 'rgba(255,174,91,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 64, 64)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function AlbemarleStreet({ input, night }: { input: RefObject<WalkInput>; night: boolean }) {
  const textures = useLoader(TextureLoader, urls)
  const { gl, scene } = useThree()
  const sky = textures[8]
  const street = useRef<Group>(null)
  const materials = useMemo(() => {
    const [brick, brickNormal, setts, settNormal, roughness, flags, sashes, candles, panorama, lens] = textures
    for (const map of [brick, setts, flags, sashes, candles, panorama, lens]) map.colorSpace = SRGBColorSpace
    for (const map of [brick, brickNormal, setts, settNormal, roughness, flags]) {
      map.wrapS = map.wrapT = RepeatWrapping
      map.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
    }
    panorama.mapping = EquirectangularReflectionMapping
    lens.wrapS = RepeatWrapping
    lens.repeat.x = 4
    const brickwork = new MeshStandardMaterial({ map: brick, normalMap: brickNormal, vertexColors: true, roughness: 0.96 })
    brickwork.normalScale.setScalar(0.55)
    const road = new MeshStandardMaterial({
      map: setts, normalMap: settNormal, roughnessMap: roughness,
      vertexColors: true, roughness: 0.89, metalness: 0.02, envMapIntensity: 0.78
    })
    road.normalScale.setScalar(0.63)
    return {
      brick: brickwork, setts: road,
      flags: new MeshStandardMaterial({ map: flags, bumpMap: flags, bumpScale: 0.047, vertexColors: true, roughness: 0.38, metalness: 0.07 }),
      paint: new MeshStandardMaterial({ roughness: 0.84 }),
      iron: new MeshStandardMaterial({ roughness: 0.46, metalness: 0.45 }),
      sash: new MeshStandardMaterial({ map: sashes, emissiveMap: candles, emissive: '#ffe4b8', roughness: 0.43 }),
      light: new MeshStandardMaterial({ map: lens, emissiveMap: lens, emissive: '#ffcf90', roughness: 0.32 }),
      fanlight: new MeshStandardMaterial({ side: DoubleSide, emissive: '#ae7942', emissiveIntensity: 0.36, roughness: 0.58 }),
    }
  }, [textures, gl])
  const architecture = useMemo(() => buildAlbemarleStreet(materials), [materials])
  const halos = useMemo(() => lampHalos(), [])
  const lampPositions = useMemo(() => new Float32Array(STREET_LAMPS.flatMap(p => [p.x, 3.51 - RISE, p.z])), [])
  useLayoutEffect(() => {
    const original = scene.background, intensity = scene.backgroundIntensity
    scene.background = sky
    scene.backgroundIntensity = night ? 0.16 : 0.87
    materials.sash.emissiveIntensity = night ? 1.55 : 0.76
    materials.light.emissiveIntensity = night ? 2.5 : 1.35
    // A single low-resolution street reflection includes the terraces and the lamps in the wet stone.
    const target = new WebGLCubeRenderTarget(128)
    const camera = new CubeCamera(0.12, 112, target)
    camera.position.set(-4, 1.75 - RISE, (STREET_FRONT + STREET_PLAN.opposite) / 2)
    const streetGroup = street.current!
    const visible = streetGroup.visible
    streetGroup.visible = true
    scene.updateMatrixWorld(true)
    camera.update(gl, scene)
    streetGroup.visible = visible
    const reflective = [materials.setts, materials.flags, materials.iron]
    for (const material of reflective) { material.envMap = target.texture; material.needsUpdate = true }
    return () => {
      for (const material of reflective) material.envMap = null
      target.dispose()
      scene.background = original
      scene.backgroundIntensity = intensity
    }
  }, [gl, scene, sky, materials, night])
  useEffect(() => () => {
    const geometries = new Set(architecture.children.filter(o => o instanceof Mesh).map(o => o.geometry))
    geometries.forEach(g => g.dispose())
    architecture.children.forEach(o => { if (o instanceof InstancedMesh) o.dispose() })
    Object.values(materials).forEach(m => m.dispose())
    halos.dispose()
  }, [architecture, materials, halos])
  useFrame(() => {
    if (street.current) street.current.visible = input.current.position.z < STREET_FRONT + 6.5
  })
  return <group ref={street}>
    <primitive object={architecture} />
    <points>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[lampPositions, 3]} /></bufferGeometry>
      <pointsMaterial map={halos} size={1.55} transparent depthWrite={false} blending={AdditiveBlending} />
    </points>
    {STREET_LAMPS.filter(p => Math.abs(p.x + 2) < 8 && p.z > STREET_PLAN.opposite + 4).map(p =>
      <pointLight key={p.x} position={[p.x, 3.35 - RISE, p.z]} color="#ffbf75" intensity={night ? 28 : 14} distance={8.5} />)}
  </group>
}
