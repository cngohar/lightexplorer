import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, Group, MathUtils, SRGBColorSpace } from 'three'
import { useFrame } from '@react-three/fiber'
import { Piece, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { PRESSURE, fahrenheit } from '@/data/delarue-era'
import { Brass } from './LondonStreet'
import type { Trial } from './delarue-simulation'

export function Pump({ run }: { run: Pick<Trial, 'strokes' | 'mmHg'> }) {
  const piston = 0.28 + (run.strokes % 2) * 0.13
  const lever = useRef<Group>(null)
  useFrame((_, dt) => {
    if (lever.current) lever.current.position.y = MathUtils.damp(lever.current.position.y, piston, 9, dt)
  })
  const mercury = (0.13 * run.mmHg) / PRESSURE.air
  return (
    <group name="Piston air-pump and closed-end mercury manometer">
      <Piece at={[0, 0.028, 0]} size={[0.65, 0.056, 0.32]} color="#76593e" />
      <Brass at={[-0.15, 0.177, 0]} radius={0.068} height={0.24} />
      <group ref={lever} position-y={0.28} name="Pump handle">
        <Brass at={[-0.15, 0, 0]} radius={0.015} height={0.24} />
        <Piece at={[-0.15, 0.12, 0]} size={[0.234, 0.029, 0.035]} color="#564332" />
      </group>
      <Piece at={[0.115, 0.23, -0.01]} size={[0.18, 0.35, 0.036]} color="#d8cab0" />
      {[-1, 1].map((s) => (
        <group key={s} position={[0.115 + s * 0.04, 0, 0.027]}>
          <mesh position-y={0.229}>
            <cylinderGeometry args={[0.009, 0.009, 0.32, 12]} />
            <meshStandardMaterial color="#b2dee1" transparent opacity={0.36} depthWrite={false} />
          </mesh>
          <Pin
            at={[0, 0.069 + (0.16 + s * mercury) / 2, 0]}
            radius={0.0057}
            height={0.16 + s * mercury}
            color="#8a9495"
          />
        </group>
      ))}
      <Piece at={[0.115, 0.07, 0.027]} size={[0.092, 0.012, 0.014]} color="#aab4b5" />
      <Plaque text="mm Hg" width={0.13} at={[0.12, 0.376, 0.045]} />
    </group>
  )
}

const sweep = (f: number) => -Math.PI * 0.78 + (1.56 * Math.PI * f) / 3400
export function FahrenheitDial({ kelvin }: { kelvin: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 384
    const c = canvas.getContext('2d')!
    c.fillStyle = '#f0e4c4'
    c.fillRect(0, 0, 384, 384)
    c.fillStyle = '#322c26'
    c.strokeStyle = '#55412c'
    c.lineWidth = 3
    c.font = '23px Georgia'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (let i = 0; i <= 3400; i += 100) {
      const a = sweep(i),
        major = i % 500 === 0
      c.beginPath()
      c.moveTo(192 + 166 * Math.sin(a), 192 - 166 * Math.cos(a))
      c.lineTo(192 + (major ? 143 : 154) * Math.sin(a), 192 - (major ? 143 : 154) * Math.cos(a))
      c.stroke()
      if (major) c.fillText(String(i), 192 + 118 * Math.sin(a), 192 - 118 * Math.cos(a))
    }
    c.font = 'bold 38px Georgia'
    c.fillText('°F', 192, 247)
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    return tex
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <group name="Fahrenheit dial" rotation-x={-0.2}>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.134, 0.134, 0.035, 32]} />
        <meshStandardMaterial color="#a18950" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position-z={0.02}>
        <circleGeometry args={[0.123, 40]} />
        <meshStandardMaterial map={texture} />
      </mesh>
      <group position-z={0.024} rotation-z={-sweep(fahrenheit(kelvin))}>
        <Piece at={[0, 0.052, 0]} size={[0.0035, 0.105, 0.004]} color="#793b2b" />
      </group>
    </group>
  )
}
