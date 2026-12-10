import { useMemo } from 'react'
import { CatmullRomCurve3, Vector3 } from 'three'
import { Piece, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { Glow } from '../voltaic/VoltaicParts'
import { block, Blocks, Brass, type Block } from './LondonStreet'
import { LECTURE, LECTURE_BATTERY, type LectureStage } from './delarue-simulation'

export function LectureBattery() {
  const blocks = useMemo(() => {
    const all: Block[] = []
    // Five rows of 20 Cruickshank pairs and six rows of 22 Wollaston pairs.
    for (const [bank, rows, count] of [
      [-1, 5, LECTURE_BATTERY.cruickshank],
      [1, 6, LECTURE_BATTERY.wollaston],
    ]) {
      const cols = count / rows
      for (let row = 0; row < rows; row++) {
        const z = (row - (rows - 1) / 2) * 0.176,
          cx = bank * 1.1
        all.push(
          block([cx, 0.066, z], [1.89, 0.132, 0.155], '#816346'),
          block([cx, 0.134, z], [1.85, 0.014, 0.139], '#597d77'),
        )
        for (let col = 0; col < cols; col++) {
          const x = cx + ((col + 0.5 - cols / 2) * 1.82) / cols
          all.push(
            block([x, 0.143, z], [0.011, 0.054, 0.102], '#b8b4a5'),
            block([x + 0.017, 0.146, z], [0.009, 0.048, 0.112], '#b4805a'),
          )
        }
      }
    }
    return all
  }, [])
  return (
    <group name="Hemming’s 100 Cruickshank and 132 Wollaston pairs">
      <Blocks blocks={blocks} />
      {['100 · CRUICKSHANK', '132 · WOLLASTON'].map((s, i) => (
        <Plaque key={s} text={s} at={[i ? 1.1 : -1.1, 0.036, 0.62]} width={0.78} tilt={-1.12} />
      ))}
    </group>
  )
}
export function ArcBench({ stage }: { stage: LectureStage }) {
  const { arc, soda } = LECTURE[stage],
    gap = LECTURE_BATTERY.arcInches * 0.0254
  const curve = useMemo(
    () => new CatmullRomCurve3([new Vector3(-gap / 2, 0, 0), new Vector3(0, 0.006, 0), new Vector3(gap / 2, 0, 0)]),
    [gap],
  )
  return (
    <group name="Lecture charcoal points" position-z={0.13}>
      <Piece at={[0, 0.04, 0]} size={[0.94, 0.08, 0.34]} color="#68503a" />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Brass at={[s * 0.165, 0.21, 0]} radius={0.026} height={0.26} />
          <group position={[s * (gap / 2 + 0.084), 0.333, 0]} rotation-z={Math.PI / 2}>
            <Pin at={[0, 0, 0]} radius={0.009} height={0.168} color="#3b352e" />
          </group>
        </group>
      ))}
      {arc && (
        <group position-y={0.333}>
          <mesh>
            <tubeGeometry args={[curve, 12, 0.0019, 6, false]} />
            <meshBasicMaterial color="#fffee5" toneMapped={false} />
          </mesh>
          <Glow at={[0, 0.007, 0]} width={0.107} height={0.095} color="#faf3cf" opacity={0.93} />
          <pointLight position-y={0.17} intensity={12} distance={37} decay={1.5} color="#f1eeff" />
        </group>
      )}
      <Brass at={[0.72, 0.038, 0]} radius={0.071} height={0.076} />
      {soda && <Glow at={[0.72, 0.12, 0]} width={0.065} height={0.12} color="#ffd45f" opacity={0.9} />}
      <Plaque text="CHARCOAL POINTS  ·  ¾ INCH" width={0.51} at={[0, 0.012, 0.31]} tilt={-1.2} />
    </group>
  )
}
