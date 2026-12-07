'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, InstancedMesh, MathUtils, Matrix4, Path, type Group } from 'three'
import { motionPref } from '@/lib/motion-preference'
import { useQualityRank } from '@/lib/explorer-quality'
import {
  getSparkShardGeometry,
  stepBallisticBody,
  triggerAirStir,
  type BallisticBody,
} from '@/lib/particle-physics'
import { makeBrushedMetalTexture, makePlankGrainTexture } from '@/lib/scene-textures'
import { FactorySign } from '../edison/FactoryProps'
import { Block } from '../WorkshopAvatar'
import { GENERATOR } from './menlo-layout'

const AXLE_Y = 0.94
const BELT_Z = 0.83
const RADIUS = 0.27
const DRIVE_X = 1.04
const IRON = '#41463d'
const LEATHER = '#5c3c2b'
const SPARK_CAP = 14
const beltPath = new Path().moveTo(0, RADIUS).lineTo(DRIVE_X, RADIUS)
  .absarc(DRIVE_X, 0, RADIUS, Math.PI / 2, -Math.PI / 2, true).lineTo(0, -RADIUS)
  .absarc(0, 0, RADIUS, -Math.PI / 2, Math.PI / 2, true)
const BELT_LENGTH = beltPath.getLength()
const dynamoDummy = new Matrix4()
const brushSparks: BallisticBody[] = Array.from({ length: SPARK_CAP }, (_, i) => ({
  x: (i % 2 === 0 ? -0.15 : 0.15),
  y: AXLE_Y,
  z: BELT_Z - 0.247,
  vx: 0,
  vy: 0,
  vz: 0,
  bounces: 0,
}))

function Pulley({ segs = 32 }: { segs?: number }) {
  return <>
    <mesh><torusGeometry args={[0.237, 0.026, 8, segs]} /><meshStandardMaterial color={IRON} metalness={0.46} /></mesh>
    <mesh position-z={-0.049}><torusGeometry args={[0.237, 0.02, 8, segs]} /><meshStandardMaterial color="#363a33" metalness={0.46} /></mesh>
    {[0, Math.PI / 3, Math.PI * 2 / 3].map((angle) => <group key={angle} rotation-z={angle}>
      <Block at={[0, 0, 0]} size={[0.46, 0.034, 0.042]} color="#5f6153" />
    </group>)}
    <mesh rotation-x={Math.PI / 2}>
      <cylinderGeometry args={[0.081, 0.081, 0.16, Math.max(12, Math.floor(segs / 2))]} /><meshStandardMaterial color="#8e7650" roughness={0.44} metalness={0.55} />
    </mesh>
    <Block at={[0.04, 0.017, 0.085]} size={[0.044, 0.024, 0.014]} color="#b5965d" />
  </>
}

export default function MenloDynamo({ running, rackAmps }: { running: boolean; rackAmps: number[] }) {
  const quality = useQualityRank()
  const armature = useRef<Group>(null)
  const drive = useRef<Group>(null)
  const seam = useRef<Group>(null)
  const sparksRef = useRef<InstancedMesh>(null)
  const sparkBurst = useRef(0)
  const sparkTimer = useRef(0)
  const speed = useRef(0)
  const travel = useRef(0)
  const grain = useMemo(() => makePlankGrainTexture(), [])
  const metalBump = useMemo(() => (quality > 0 ? makeBrushedMetalTexture(quality === 2 ? 256 : 128) : undefined), [quality])
  const sparkGeo = useMemo(() => getSparkShardGeometry(), [])
  const segs = quality === 2 ? 40 : quality === 1 ? 28 : 18
  const coilCount = quality === 2 ? 14 : 10
  const armatureSlots = quality === 2 ? 12 : 8
  const activeSparks = quality === 2 ? SPARK_CAP : quality === 1 ? 6 : 0
  const totalAmps = rackAmps.reduce((sum, v) => sum + v, 0)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    if (motionPref.reduced || !armature.current || !drive.current || !seam.current) {
      speed.current = 0
      if (sparksRef.current) sparksRef.current.count = 0
      return
    }
    sparkBurst.current = Math.max(0, sparkBurst.current - dt * 1.4)
    speed.current = MathUtils.damp(speed.current, running ? 6.7 : 0, running ? 2.7 : 1.6, dt)
    if (speed.current >= 0.01) {
      const advance = speed.current * dt * (1 + sparkBurst.current * 0.25)
      armature.current.rotation.z -= advance
      drive.current.rotation.z = armature.current.rotation.z
      travel.current = (travel.current + advance * RADIUS / BELT_LENGTH) % 1
      const stitch = beltPath.getPointAt(travel.current)
      seam.current.position.set(stitch.x, AXLE_Y + stitch.y, BELT_Z)
    }

    // Copper-gauze commutator brush sparks under DC load (interpretive visualization).
    if (sparksRef.current && activeSparks > 0) {
      const sparking = running && (totalAmps > 0.05 || sparkBurst.current > 0.05) && speed.current > 1.2
      if (!sparking) {
        sparksRef.current.count = 0
      } else {
        sparkTimer.current += dt
        const loadRatio = Math.min(1.5, totalAmps / 2.2 + sparkBurst.current)
        sparksRef.current.count = activeSparks
        for (let i = 0; i < activeSparks; i++) {
          const b = brushSparks[i]
          const cycle = ((sparkTimer.current * (2.6 + (i % 4) * 0.5) + i / activeSparks) % 1)
          if (cycle < dt * 3.5 || b.y < 0.49) {
            const side = i % 2 === 0 ? -1 : 1
            b.x = side * 0.165
            b.y = AXLE_Y + (Math.sin(i * 4.3 + sparkTimer.current * 7) * 0.015)
            b.z = BELT_Z - 0.247
            b.vx = side * (0.25 + ((i * 7) % 5) * 0.07) * loadRatio
            b.vy = 0.25 + ((i * 5) % 4) * 0.12
            b.vz = (Math.cos(i * 3.1) * 0.18)
            b.bounces = 0
          } else {
            stepBallisticBody(b, dt, { gravity: 4.5, drag: 2.4, floorY: 0.49, restitution: 0.25, maxBounces: 1 })
          }
          const scale = (1 - cycle * 0.75) * (0.0055 + 0.003 * loadRatio)
          dynamoDummy.makeScale(scale, scale * 1.4, scale)
          dynamoDummy.setPosition(b.x, b.y, b.z)
          sparksRef.current.setMatrixAt(i, dynamoDummy)
        }
        sparksRef.current.instanceMatrix.needsUpdate = true
      }
    }
  })

  return <group
    name="Menlo demonstration dynamo"
    position={[GENERATOR.x, 0, GENERATOR.z]}
    onPointerDown={() => {
      if (quality > 0 && !motionPref.reduced) {
        sparkBurst.current = 1
        triggerAirStir(GENERATOR.x, AXLE_Y, GENERATOR.z + BELT_Z, 0.75)
      }
    }}
  >
    <mesh position={[0, 0.24, 0.13]} rotation-y={Math.PI / 2}>
      <boxGeometry args={[1.71, 0.48, 2.8]} /><meshStandardMaterial map={grain} color="#715339" roughness={0.87} />
    </mesh>
    <Block at={[0, 2.34, 0]} size={[1.8, 0.19, 0.65]} color={IRON} />
    <Block at={[0, 0.61, 0]} size={[1.93, 0.29, 0.83]} color={IRON} />
    {[-0.62, 0.62].map((x) => <group key={x} position-x={x}>
      <mesh position-y={1.52}><cylinderGeometry args={[0.21, 0.21, 1.57, segs]} /><meshStandardMaterial color={IRON} metalness={0.45} bumpMap={metalBump} bumpScale={0.003} /></mesh>
      <mesh position-y={1.55}><cylinderGeometry args={[0.31, 0.31, 1.15, segs]} /><meshStandardMaterial color="#9b5133" metalness={0.45} bumpMap={metalBump} bumpScale={0.0025} /></mesh>
      {Array.from({ length: coilCount }, (_, i) => <mesh key={i} position-y={1.06 + (i / (coilCount - 1)) * 0.98} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.311, 0.013, 5, segs]} /><meshStandardMaterial color="#ae6b44" metalness={0.55} />
      </mesh>)}
      {[0.963, 2.137].map((y) => <mesh key={y} position-y={y}>
        <cylinderGeometry args={[0.332, 0.332, 0.052, segs]} /><meshStandardMaterial color={IRON} metalness={0.45} bumpMap={metalBump} bumpScale={0.003} />
      </mesh>)}
    </group>)}
    {[0, DRIVE_X].map((x) => <group key={x} position-x={x}>
      <Block at={[0, 0.54, 0.69]} size={[0.36, 0.12, 0.27]} color={IRON} />
      <Block at={[0, 0.73, 0.68]} size={[0.18, 0.34, 0.17]} color={IRON} />
      <Block at={[0, AXLE_Y, 0.69]} size={[0.24, 0.18, 0.16]} color="#6c6552" />
      {[-0.13, 0.13].map((bolt) => <mesh key={bolt} position={[bolt, 0.612, 0.71]}>
        <cylinderGeometry args={[0.028, 0.028, 0.023, 6]} /><meshStandardMaterial color="#8f7953" metalness={0.65} />
      </mesh>)}
    </group>)}
    {/* Copper-gauze brush-rocker assemblies flanking the commutator */}
    {[-1, 1].map((side) => <group key={side} name="Copper commutator brush" position={[side * 0.185, AXLE_Y, BELT_Z - 0.247]}>
      <Block at={[0, 0, 0]} size={[0.058, 0.024, 0.075]} color="#b48148" />
      <Block at={[side * 0.028, -0.024, 0]} size={[0.018, 0.06, 0.044]} color="#6f6a5c" />
    </group>)}
    <instancedMesh ref={sparksRef} args={[sparkGeo, undefined, SPARK_CAP]} count={0} frustumCulled={false}>
      <meshBasicMaterial color="#9ad4ff" toneMapped={false} />
    </instancedMesh>
    <group ref={armature} name="Dynamo armature" position={[0, AXLE_Y, BELT_Z]}>
      <mesh position-z={-0.57} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.36, 0.36, 0.56, segs]} /><meshStandardMaterial color="#524839" metalness={0.53} roughness={0.46} bumpMap={metalBump} bumpScale={0.003} />
      </mesh>
      <mesh position-z={-0.247} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.155, 0.155, 0.14, segs]} /><meshStandardMaterial color="#a86742" metalness={0.56} roughness={0.43} bumpMap={metalBump} bumpScale={0.0025} />
      </mesh>
      {Array.from({ length: armatureSlots }, (_, i) => <group key={i} rotation-z={i * (Math.PI * 2 / armatureSlots)}>
        <Block at={[0, 0.154, -0.247]} size={[0.014, 0.006, 0.137]} color="#514131" />
      </group>)}
      <Pulley segs={segs} />
    </group>
    <group ref={drive} name="Dynamo drive pulley" position={[DRIVE_X, AXLE_Y, BELT_Z]}><Pulley segs={segs} /></group>
    <Block at={[0.21, AXLE_Y, 0.58]} size={[0.15, 0.056, 0.105]} color="#776248" />
    {[-1, 1].map((side) => <group key={side}>
      <Block at={[DRIVE_X / 2, AXLE_Y + side * RADIUS, BELT_Z]} size={[DRIVE_X, 0.012, 0.107]} color={LEATHER} />
      <mesh position={[side > 0 ? DRIVE_X : 0, AXLE_Y, BELT_Z]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[RADIUS, RADIUS, 0.107, segs, 1, true, side > 0 ? 0 : Math.PI, Math.PI]} />
        <meshStandardMaterial color={LEATHER} side={DoubleSide} roughness={0.91} />
      </mesh>
    </group>)}
    <group ref={seam} name="Leather belt seam" position={[0, AXLE_Y + RADIUS, BELT_Z]}>
      <Block at={[0, 0, 0]} size={[0.027, 0.019, 0.108]} color="#906344" />
      {[-0.036, 0, 0.036].map((z) => <mesh key={z} position-z={z}>
        <sphereGeometry args={[0.011, 6, 4]} /><meshStandardMaterial color="#b58855" roughness={0.63} />
      </mesh>)}
    </group>
    <FactorySign name="Dynamo" at={[0, 2.34, 0.342]} size={[1.1, 0.2]} color="#e8bd79" />
    <group name="Subdivision of Light rack" position={[0.24, 0.92, 1.34]}>
      <Block at={[0, -0.18, 0]} size={[1.48, 0.43, 0.43]} color="#684b31" />
      <Block at={[0, 0.076, 0]} size={[1.55, 0.08, 0.47]} color="#896140" />
      {rackAmps.map((amps, i) => <group key={i} name={`Demonstration lamp ${i + 1}`} position={[(i - 1) * 0.42, 0.125, 0.023]}>
        <mesh><cylinderGeometry args={[0.091, 0.116, 0.09, 12]} /><meshStandardMaterial color="#513a2b" /></mesh>
        <mesh position-y={0.17} scale={[0.121, 0.177, 0.121]}>
          <sphereGeometry args={[1, segs, Math.max(8, Math.floor(segs / 2))]} /><meshStandardMaterial color="#ccddd4" transparent opacity={0.25} depthWrite={false} />
        </mesh>
        <mesh position-y={0.13}>
          <torusGeometry args={[0.066, 0.007, 7, 18, Math.PI]} />
          <meshStandardMaterial color="#3c2d20" emissive="#ffac55" emissiveIntensity={Math.sqrt(amps) * 4.8} />
        </mesh>
        <mesh position={[0, -0.09, 0.22]}>
          <sphereGeometry args={[0.023, 8, 6]} /><meshStandardMaterial color={amps > 0 ? '#cc8a4c' : '#514438'} />
        </mesh>
        {amps > 0 && <pointLight position-y={0.22} color="#ffb04f" intensity={amps * 1.3} distance={1.2} />}
      </group>)}
      <FactorySign name="Subdivision of Light" at={[0, -0.22, 0.24]} size={[1.37, 0.16]} color="#ecd3a6" />
    </group>
  </group>
}
