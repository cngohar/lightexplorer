import { RISE } from './davy-layout'
import { Piece, Pick } from './DavyParts'

export function DavyFolio({ open }: { open: () => void }) {
  return <group position={[-3.7, -RISE + 1.0, -16.6]}>
      <Piece at={[0, 0, 0]} size={[0.59, 0.055, 0.41]} color="#664732" />
      {[-1, 1].map((s) => <group key={s} position={[s * 0.138, 0.052, 0]} rotation={[0, 0, s * -0.08]}>
        <Piece at={[0, 0, 0]} size={[0.275, 0.027, 0.38]} color="#edddb5" />
        {Array.from({ length: 8 }, (_, i) => <Piece key={i} at={[0, 0.015, -0.12 + 0.031 * i]} size={[0.195, 0.002, 0.004]} color="#806c56" />)}
      </group>)}
      <Pick name="Lecture folio" at={[0, 0.06, 0]} size={[0.62, 0.12, 0.44]} operate={open} />
    </group>
}
