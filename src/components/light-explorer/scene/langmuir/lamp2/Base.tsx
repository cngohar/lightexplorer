'use client'

/**
 * Base + contacts of the 1913 lamp: a standard medium Edison screw
 * base — the commodity form factor the gas-filled lamp rode into every
 * home. Thread rings, collar, ceramic-dome insulator, solder tip.
 */

import { useBrassMaterial, useMetalMaterial } from '../../tungsten/lamp/shared'

export function LmBase() {
  const shell = useBrassMaterial('#b08d57', 0.62, 0.36)
  const collar = useBrassMaterial('#9a7a48', 0.6, 0.42)
  const ceramic = useMetalMaterial('#e8e2d2', 0.05, 0.7)
  const solder = useMetalMaterial('#b9b3a4', 0.55, 0.5)
  return (
    <group>
      {/* brass collar between glass and thread */}
      <mesh position={[0, -0.03, 0]} material={collar} castShadow>
        <cylinderGeometry args={[0.056, 0.05, 0.05, 22]} />
      </mesh>
      {/* screw shell with true helical thread reads as three rings */}
      <mesh position={[0, -0.115, 0]} material={shell} castShadow>
        <cylinderGeometry args={[0.054, 0.054, 0.14, 22]} />
      </mesh>
      {[-0.07, -0.095, -0.12, -0.145, -0.168].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} material={shell}>
          <torusGeometry args={[0.0545, 0.0042, 8, 30]} />
        </mesh>
      ))}
      {/* ceramic dome insulator */}
      <mesh position={[0, -0.202, 0]} material={ceramic}>
        <sphereGeometry args={[0.036, 18, 12, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45]} />
      </mesh>
      {/* solder tip contact */}
      <mesh position={[0, -0.222, 0]} material={solder}>
        <cylinderGeometry args={[0.012, 0.016, 0.014, 14]} />
      </mesh>
      <mesh position={[0, -0.23, 0]} material={solder}>
        <sphereGeometry args={[0.012, 12, 8]} />
      </mesh>
    </group>
  )
}

/** Contact ring + bottom tip completing the circuit. */
export function LmContacts() {
  const brass = useBrassMaterial('#a5824a', 0.6, 0.4)
  return (
    <group>
      <mesh position={[0, -0.185, 0]} material={brass}>
        <torusGeometry args={[0.05, 0.006, 8, 28]} />
      </mesh>
      <mesh position={[0, -0.238, 0]} material={brass}>
        <cylinderGeometry args={[0.009, 0.011, 0.008, 12]} />
      </mesh>
    </group>
  )
}
